import {publicationLanguage} from './language.js';
import {natureJournalScope,natureJournalMatch,natureJournalByTerm} from './nature-journals.js';
import {createHash} from 'node:crypto';
import {litRank,litReconcile} from './dedupe.js';
import {setTimeout as pause} from 'node:timers/promises';
import {json,cross,openalex,scholar,normDoi,metadataText} from './literature.js';
import {directStages,publisherPage} from './publisher-direct.js';
import {publisherGroups} from './publishers.js';
import {planFor,substrateRole} from './intent.js';

export {publisherGroups};
const scholarKey=()=>String(process.env.SERPAPI_API_KEY||'').trim();
const cr='https://api.crossref.org', oa='https://api.openalex.org', epmc='https://www.ebi.ac.uk/europepmc/webservices/rest/search';
const words=s=>metadataText(s).normalize('NFKC').toLowerCase()
  .replace(/[\u2212\u2010-\u2015]/g,'-').replace(/α/g,' alpha ').replace(/β/g,' beta ')
  .replace(/[^\p{L}\p{N}]+/gu,' ').trim().replace(/\s+/g,' ');
const issnKey=s=>/^\d{7}[\dX]$/i.test(String(s||'').replace(/[ -]/g,''))?String(s).replace(/[ -]/g,'').toUpperCase():'';
const hash=x=>createHash('sha256').update(x).digest('base64url').slice(0,24);
const asArray=v=>Array.isArray(v)?v:[];
const reviewTitle=/^(?:a |an |the )?(?:critical |systematic |scoping |comprehensive )?review\b|\b(?:a (?:critical |systematic |scoping |comprehensive )?review|meta[- ]analysis|review article)\b/i;
const stopped=/^(?:publisher['’]s note|editorial|(?:author |publisher )?correction|corrigendum|retraction(?: note)?|erratum)(?:\s*[:–—-]|\b)/i;

const synonymSets=[
  [/\b(?:ti\s*o\s*2|titanium(?: iv)? dioxide|titanium iv oxide|titania)\b/i,['tio2','titanium dioxide','titanium iv dioxide','titanium iv oxide','titania']],
  [/\b(?:znin2s4|zinc indium sul(?:f|ph)ide)\b/i,['znin2s4','zinc indium sulfide','zinc indium sulphide']],
  [/\b(?:(?:sulfur|sulphur|s) vacanc(?:y|ies)|(?:sulfur|sulphur) deficient)\b/i,['sulfur vacancy','sulfur vacancies','sulphur vacancy','sulphur vacancies','s vacancy','s vacancies','sulfur deficient','sulphur deficient','s-deficient']],
  [/\b(?:hydrogen peroxide|h2o2)\b/i,['hydrogen peroxide','h2o2']],
  [/\b(?:hydrogen (?:production|generation|evolution)|h2 (?:production|generation|evolution))\b/i,['hydrogen production','hydrogen evolution','hydrogen generation','h2 evolution','h2 production']],
  [/\b(?:photo\s*catal\w*|photoreform\w*|photo reform\w*|photoredox)\b/i,['photocatal*','photo catal*','photoreform*','photo reform*','photoredox']]
];
const formulas=Object.freeze({
  co2:/(?:^| )co\s*2(?: |$)/i,
  h2:/(?:^| )h\s*2(?: |$)/i,
  tio2:/(?:^| )ti\s*o\s*2(?: |$)/i,
  znin2s4:/(?:^| )zn\s*in\s*2\s*s\s*4(?: |$)/i,
  h2o2:/(?:^| )h\s*2\s*o\s*2(?: |$)/i
});
const common=/^(?:and|or|of|the|for|with|in|a|an|by|to|from|via|study|research|on|synthesis|efficient|enhanced)$/;
export function deriveGroups(q) {
  let text=words(q);
  const groups=[];
  const explicit=[...String(q).matchAll(/"([^"]{2,100})"/g)].map(x=>x[1]);
  for(const raw of explicit){const w=words(raw);if(w){groups.push([raw]);text=text.replace(w,' ');}}
  for(const [re,aliases] of synonymSets){
    if(!re.test(text))continue;
    groups.push(aliases);
    text=text.replace(new RegExp(re.source,'gi'),' ');
  }
  if(!groups.length || groups.length<2){
    const remaining=text.split(/\s+/).filter(w=>w.length>1&&!common.test(w));
    for(const w of [...new Set(remaining)].slice(0,6))groups.push([w]);
  } else {
    const remaining=text.split(/\s+/).filter(w=>w.length>1&&!common.test(w));
    for(const w of [...new Set(remaining)].slice(0,6-groups.length)) groups.push([w]);
  }
  if(groups.some(g=>g.includes('tio2'))){
    const light=groups.find(g=>g.includes('photocatal*'));
    return groups.slice(0,8).map(g=>g===light?[...g,'photoreduc*','photo reduc*','photodegrad*','photo degrad*','photooxid*','photo oxid*']:g);
  }
  return groups.slice(0,8);
}
export function manualGroups(value) {
  return String(value||'').slice(0,1800).split(/[;；\n]+/).slice(0,8).map(g=>g.split(/[|｜]/).map(s=>s.trim()).filter(Boolean).slice(0,12)).filter(a=>a.length);
}
function matches(s,raw) {
  const x=words(raw), padded=' '+s+' ';
  if(!x)return false;
  if(raw.trim().endsWith('*'))return padded.includes(' '+x);
  if(padded.includes(' '+x+' '))return true;
  if(/^(?:ti o ?2|tio 2)$/.test(x))return formulas.tio2.test(s);
  // Database titles can contain Unicode subscripts separated by spaces.
  return Object.hasOwn(formulas,x)&&formulas[x].test(s);
}
export function classify(row,groups,exclude='') {
  const t=words(row.title), a=words(row.match_abstract||row.abstract);
  const phraseEvidence=groups.length>=2&&groups.every(g=>g.some(x=>matches(t,x)))?100:0;
  const near=groups.length>=2&&a.split(' ').length>3?String(row.match_abstract||row.abstract||'').slice(0,12000).split(/[.!?;。；]/).some(z=>{const s=words(z);return s&&groups.every(g=>g.some(x=>matches(s,x)));}):false;
  const denied=String(exclude||'').split(/[;；\n]/).map(x=>x.trim()).filter(Boolean).slice(0,12);
  if(denied.some(x=>matches(t,x)))return null;
  const title=groups.map(g=>g.some(x=>matches(t,x))), abs=groups.map(g=>g.some(x=>matches(a,x)));
  const count=groups.filter((_,i)=>title[i]||abs[i]).length;
  let confidence=groups.length&&groups.length===count?'high':count>=Math.max(1,Math.ceil(groups.length/2))?'related':'unverified';
  if(stopped.test(row.title)&& confidence==='high')confidence='related';
  return {confidence, score:(confidence==='high'?10000:confidence==='related'?5000:0)+count*30+title.filter(Boolean).length*25+phraseEvidence+(near?35:0),
    matched_title_terms:groups.filter((_,i)=>title[i]).map(g=>g[0]),matched_abstract_terms:groups.filter((_,i)=>abs[i]).map(g=>g[0]),
    match_count:count,match_total:groups.length,matched_terms:groups.filter((_,i)=>title[i]||abs[i]).map(g=>g[0]),
    missing_terms:groups.filter((_,i)=>!title[i]&&!abs[i]).map(g=>g[0])};
}
const pageCache=new Map();
async function cached(cacheKey,fetcher){
  const p=pageCache.get(cacheKey);
  if(p&&p.until>Date.now())return p.value;
  const value=await fetcher();
  if(pageCache.size>=80)pageCache.delete(pageCache.keys().next().value);
  pageCache.set(cacheKey,{value,until:Date.now()+300_000});return value;
}
const reason=e=>/^HTTP \d+$/.test(e?.message)||['scholar_key_rejected','scholar_quota','duplicate_page','invalid_payload','network_error','network_timeout'].includes(e?.message)?e.message:'request_failed';
const pp='publisher-';
export function titaniumVariants(q){
  // Use semantic equivalents only for a broad title/metadata query, not a quoted phrase.
  if(/"/.test(q))return [];
  const w=words(q);
  if(!synonymSets[0][0].test(w)||!synonymSets.at(-1)[0].test(w))return [];
  // Keep additional query words (e.g., hydrogen production, pollutant names).
  const rest=w.replace(new RegExp(synonymSets[0][0].source,'gi'),' ').replace(new RegExp(synonymSets.at(-1)[0].source,'gi'),' ').trim();
  return [
    {query:('titanium dioxide photocatalytic '+rest).trim(),field:'query.bibliographic'},
    {query:('titania TiO2 photocatalytic '+rest).trim(),field:'query.title'}
  ];
}
function stages(scope,args,groups) {
  const google={id:'scholar',name:'Google Scholar · SerpApi',type:'scholar'};
  if(scope==='scholar')return [google];
  const variants=[];
  for(const item of args.variants||[]){
    const query=String(item.query||'').trim().slice(0,220),field=item.field==='query.title'?'query.title':'query.bibliographic';
    if(query&&(field==='query.title'||words(query)!==words(args.query))&&!variants.some(v=>v.field===field&&words(v.query)===words(query)))variants.push({query,field});
    if(variants.length>=2)break;
  }
  const allowed=scope==='priority'&&args.selected_sources.length?args.selected_sources:Object.keys(publisherGroups);
  const direct=directStages(scope).filter(st=>scope!=='priority'||allowed.includes(st.publisherId));
  const nature=natureJournalScope(args.journals);
  const supplement=(scope==='springer'||scope==='priority'&&allowed.includes('springer'))&&nature.ids.length&&args.mode!=='title'
    ?[{id:'springer-nature-epmc',name:'Europe PMC · Nature Portfolio 期刊补检',type:'epmc',groups,nature,publisherId:'springer'}]:[];
  const decorate=rows=>[...rows,...supplement,...direct,...(scope==='priority'?[{id:'priority-extra',name:'重点出版社合并 · Crossref',type:'crossref',members:[...new Set(allowed.flatMap(id=>publisherGroups[id]?.members||[]))]}]:rows.filter(st=>st.type==='crossref')).flatMap(
    st=>variants.map(({query,field},i)=>({...st,id:st.id+'-q'+(i+2),name:st.name+' · '+(field==='query.title'?'题名补检':'同义补检')+' '+(i+1),query,field})))];
  const ids=scope==='priority'?allowed:[scope];
  if(scope==='all'){
    const result=[{id:'crossref',name:'Crossref · 全库',type:'crossref',members:[]}];
    if(args.mode!=='title')result.push({id:'europepmc',name:'Europe PMC',type:'epmc',groups});
    if(process.env.OPENALEX_API_KEY)result.push({id:'openalex',name:'OpenAlex',type:'openalex'});
    if(scholarKey())result.push(google);
    return decorate(result);
  }
  return decorate(ids.flatMap(id=>id==='scholar'?[google]:publisherGroups[id]?[{id:pp+id,name:publisherGroups[id].name+' · Crossref',type:'crossref',members:publisherGroups[id].members,publisherId:id}]:[]));
}
function viaDOIGroup(p) {
  for(const [g,c] of Object.entries(publisherGroups))if(c.members.includes(Number(p.member)))return g;
  return null;
}
function oneCross(p,s,args) {
  const row=cross(p);
  if(args&&row.year&&(row.year<args.start_year||row.year>args.end_year)){
    const years=['published-online','published-print','published','issued'].map(k=>p[k]?.['date-parts']?.[0]?.[0]);
    const inRange=years.find(y=>Number.isInteger(y)&&y>=args.start_year&&y<=args.end_year);
    if(inRange){row.year=inRange;row.date_note='在线发表与卷期年份不同，显示落在检索范围内的已登记年份。';}
  }
  return {...row,match_abstract:metadataText(p.abstract).slice(0,18000),publisher_group:s.publisherId||viaDOIGroup(p)||'',sources:['Crossref'+(s.publisherId?' · '+(publisherGroups[s.publisherId]?.name||s.publisherId):'')]};
}
export function matchMode(row,args,groups,q) {
  if(!row.title)return null;
  if(args.exclude_review&&reviewTitle.test(row.title))return null;
  const lang=publicationLanguage(row);
  if(args.language==='en'&&!['english','inferred_english'].includes(lang))return null;
  if(row.year&&(row.year<args.start_year||row.year>args.end_year))return null;
  if(args.mode==='strict'&&!row.year)return null;
  if(args.mode==='strict'&&stopped.test(row.title))return null;
  if(args.mode==='strict'&&(/^(?:front|back|inside) cover\b|\bcover (?:picture|image|caption)\b/i.test(row.title)||/\([^()]{2,65}\s+[0-9]{1,3}\/(?:19|20)\d{2}\)\s*$/.test(row.title)))return null;
  if(args.journals.length&&!args.journals.some(j=>{
    const entry=natureJournalByTerm(j);
    return words(j)===words(row.journal)||!!issnKey(j)&&asArray(row.issn).some(v=>issnKey(v)===issnKey(j))||
      !!entry&&natureJournalMatch(row,[entry.name],entry.ids);
  }))return null;
  let c=classify(row,groups,args.exclude);
  if(!c)return null;
  if(args.mode==='title'){
    if(words(row.title)!==words(q))return null;
    const {match_abstract,...safe}=row;
    return {...safe,...c,publication_language:lang,confidence:'high',score:19000};
  }
  if(args.intent==='biomass-substrate'&&args.mode!=='title'){
    const ev=substrateRole(row.title,row.match_abstract||row.abstract);
    if(ev.kind!=='direct'&&args.mode==='strict')return null;
    if(ev.kind==='off')c.confidence='unverified';
    else if(ev.kind!=='direct'&&c.confidence==='high')c.confidence='related';
    const review=/\breview\b|综述/i.test(row.title), lookingForReview=/\breviews?\b|综述/i.test(q);
    c={...c,score:c.score+ev.delta-(review&&!lookingForReview?1800:0),role_evidence:ev.detail};
  }
  if(args.mode==='strict'&&c.confidence!=='high')return null;
  if(args.minimum_relevance&&c.confidence==='unverified')return null;
  const {match_abstract,...safe}=row;return {...safe,...c,publication_language:lang};
}
export function scholarNext(pagination,from){
  let n=null;
  const target=pagination?.next;
  if(typeof target==='string'){
    try {
      const u=new URL(target,'https://serpapi.com');
      if(u.protocol==='https:'&&['serpapi.com','www.serpapi.com'].includes(u.hostname)){
        const raw=u.searchParams.get('start');
        if(raw!==null&&/^\d{1,5}$/.test(raw))n=Number(raw);
      }
    }catch{}
  }
  return n!==null&&n>from?n:null;
}
function normState(v,st) {
  const numeric=['scholar','springer','elsevier'].includes(st.type),start=st.type==='springer'?1:numeric?0:'*';
  if(!v||typeof v!=='object')return {cursor:start,read:0};
  let cursor=v.cursor;
  if(cursor===null)return {cursor:null,read:Number(v.read)||0,total:v.total??null,end_reason:['platform_limit','scholar_page_limit','count_mismatch','estimate_unverified','page_overlap'].includes(v.end_reason)?v.end_reason:null,accepted:Number(v.accepted)||0,first_total:Number.isSafeInteger(v.first_total)?v.first_total:null,history:asArray(v.history).filter(x=>typeof x==='string'&&/^[\w-]{24}$/.test(x)).slice(-12),recent:asArray(v.recent).filter(x=>typeof x==='string'&&/^[\w-]{24}$/.test(x)).slice(-100),overlap:Number.isSafeInteger(v.overlap)?v.overlap:0,actual_query:typeof v.actual_query==='string'?v.actual_query.slice(0,2500):null};
  if(numeric)cursor=Number.isInteger(cursor)&&cursor>=start&&cursor<=(st.type==='scholar'?1000:st.type==='elsevier'?6000:50_000_000)?cursor:start;
  else cursor=typeof cursor==='string'&&cursor.length>0&&cursor.length<=18000?cursor:'*';
  return {cursor,read:Number.isInteger(v.read)&&v.read>=0?v.read:0,total:Number.isInteger(v.total)?v.total:null,accepted:Number(v.accepted)||0,first_total:Number.isSafeInteger(v.first_total)?v.first_total:null,history:asArray(v.history).filter(x=>typeof x==='string'&&/^[\w-]{24}$/.test(x)).slice(-12),recent:asArray(v.recent).filter(x=>typeof x==='string'&&/^[\w-]{24}$/.test(x)).slice(-100),overlap:Number.isSafeInteger(v.overlap)?v.overlap:0,actual_query:typeof v.actual_query==='string'?v.actual_query.slice(0,2500):null};
}
async function onePage(st,state,args,signal,get=json) {
  const q=st.query||args.query,k=JSON.stringify([st.id,st.members,state.cursor,q,args.start_year,args.end_year,args.journals,args.mode,st.groups,st.field,st.nature,args.language]);
  const opts=st.field||(args.mode==='title'?'query.title':'query.bibliographic');
  let batch,docs,total,next,page_end=null,rawCount=null,rawSignature='',actualQuery=q;
  if(st.type==='crossref'){
    const rows=50, f=['from-pub-date:'+args.start_year+'-01-01','until-pub-date:'+args.end_year+'-12-31','type:journal-article'];
    if(st.members.length===1)f.push('member:'+st.members[0]);
    // Crossref ORs repeated values of the same filter type.
    if(st.members.length>1)for(const id of st.members)f.push('member:'+id);
    // When journal names and ISSNs are mixed they form an OR. Filtering by just the
    // ISSN subset upstream would silently discard all the journals named in text.
    const resolved=args.journals.map(j=>issnKey(j)?[issnKey(j)]:natureJournalByTerm(j)?.ids.map(issnKey)||[]);
    if(resolved.every(x=>x.length))for(const id of new Set(resolved.flat()))f.push('issn:'+id.slice(0,4)+'-'+id.slice(4));
    batch=await cached(k,()=>pacedCross(cr+'/works',{[opts]:q,rows,cursor:state.cursor,filter:f.join(','),
      sort:'score',order:'desc',select:'DOI,title,container-title,published,published-online,published-print,issued,publisher,member,ISSN,author,abstract,URL'},signal,get));
    const m=batch?.message;if(!Array.isArray(m?.items))throw Error('invalid_payload');
    docs=m.items.map(p=>oneCross(p,st,args));total=m['total-results']??null;
    const candidate=m['next-cursor'],expected=Math.max(total??0,state.first_total??0);
    const needsMore=docs.length>=rows||state.read+docs.length<expected;
    next=docs.length&&typeof candidate==='string'&&candidate&&needsMore?candidate:null;
  }else if(st.type==='epmc'){
    const safe=v=>words(v).slice(0,90), field=v=>{const term=safe(v);return term?'TITLE_ABS:"'+term+'"':'';};
    const clauses=(st.groups||[]).slice(0,5).map(g=>{const alt=g.slice(0,7).map(v=>String(v).trim().endsWith('*')&&safe(v).indexOf(' ')<0?'TITLE_ABS:'+safe(v)+'*':field(v)).filter(Boolean);return alt.length?'('+alt.join(' OR ')+')':'';}).filter(Boolean);
    const phrase=clauses.length?clauses.join(' AND '):field(q);
    const lookup=phrase+' AND PUB_YEAR:['+args.start_year+' TO '+args.end_year+']'+
      (st.nature?' AND ('+st.nature.ids.map(id=>'ISSN:'+id).join(' OR ')+')':'')+(args.language==='en'?' AND LANG:eng':'');
    actualQuery=lookup;
    batch=await cached(k,()=>get(epmc,{query:lookup,format:'json',resultType:'core',pageSize:50,cursorMark:state.cursor},signal));
    const raw=batch?.resultList?.result;
    if(!Array.isArray(raw)&&batch?.hitCount!==0)throw Error('invalid_payload');
    const received=Array.isArray(raw)?raw:[];
    rawCount=received.length;rawSignature=received.map(x=>[x.source,x.id,x.doi,x.title]).map(x=>JSON.stringify(x)).join('\n');
    docs=received.map(x=>{
      const d=normDoi(x.doi), name=x.journalInfo?.journal?.title||x.journalTitle||'', id=String(x.id||'');
      const match_abstract=String(x.abstractText||'').replace(/<[^>]*>/g,' ').slice(0,18000);
      return {doi:d,title:String(x.title||'').replace(/<[^>]*>/g,' ').trim(),year:Number(x.pubYear)||null,
        journal:name,publisher:'',language:asArray(x.languageList?.language).join(';')||x.language||(args.language==='en'?'eng':''),record_id:id&&x.source?'epmc:'+x.source+':'+id:'',authors:String(x.authorString||'').split(/,\s+/).filter(Boolean).slice(0,30),
        issn:[x.journalInfo?.journal?.issn,x.journalInfo?.journal?.essn].filter(Boolean),
        abstract:match_abstract.slice(0,900),match_abstract,sources:[st.nature?'Europe PMC · Nature Portfolio':'Europe PMC'],
        article_url:d?'https://doi.org/'+d.split('/').map(encodeURIComponent).join('/'):/^[A-Z]+\d+$/.test(x.pmcid||'')?'https://europepmc.org/articles/'+x.pmcid:/^\d+$/.test(id)&&x.source==='MED'?'https://europepmc.org/article/MED/'+id:''};
    }).filter(x=>x.title&&(x.journal||x.doi)&&(!st.nature||natureJournalMatch(x,st.nature.names,st.nature.ids))).map(x=>st.nature?{...x,publisher_group:'springer',publisher:'Springer Nature · Nature Portfolio'}:x);
    total=batch.hitCount??null;next=received.length&&state.read+received.length!==(total??-1)?batch.nextCursorMark||null:null;
  }else if(st.type==='openalex'){
    const rows=50;
    batch=await cached(k,()=>get(oa+'/works',{search:q,filter:'from_publication_date:'+args.start_year+'-01-01,to_publication_date:'+args.end_year+'-12-31,type:article'+(args.language==='en'?',language:en':''),per_page:rows,cursor:state.cursor,api_key:process.env.OPENALEX_API_KEY},signal));
    if(!Array.isArray(batch?.results))throw Error('invalid_payload');
    docs=batch.results.map((p)=>({...openalex(p),record_id:/^https:\/\/openalex\.org\/W\d+$/.test(p.id)?p.id:''}));total=batch.meta?.count??null;next=!docs.length?null:batch.meta?.next_cursor||null;
  }else if(st.type==='springer'||st.type==='elsevier'){
    const raw=await cached(k,()=>publisherPage(st,state.cursor,args,signal));
    ({docs,total,next,end_reason:page_end,raw_count:rawCount,signature:rawSignature}=raw);
  }else{
    const sk=scholarKey();
    if(!sk)throw Error('scholar_not_configured');
    batch=await cached(k,async()=>{
      const data=await get('https://serpapi.com/search.json',{engine:'google_scholar',q,as_ylo:args.start_year,as_yhi:args.end_year,
        start:state.cursor,num:20,hl:'en',...(args.language==='en'?{lr:'lang_en'}:{}),as_vis:1,api_key:sk},signal);
      if(data.error){
        if(/hasn.t returned any results|no results found|did not match any articles/i.test(String(data.error)))return {organic_results:[],search_information:{total_results:0}};
        if(/invalid.*api key|api key.*(invalid|missing|incorrect)|unauthorized/i.test(String(data.error)))throw Error('scholar_key_rejected');
        if(/quota|rate limit|run out of searches/i.test(String(data.error)))throw Error('scholar_quota');
        throw Error('scholar_failed');
      }
      if(!Array.isArray(data.organic_results)&&data.search_information?.total_results!==0)throw Error('scholar_invalid_response');
      // Generated next URLs can contain credentials; do not retain them in cache.
      return {organic_results:data.organic_results||[],search_information:{total_results:data.search_information?.total_results??null},
        offset:scholarNext(data.serpapi_pagination,state.cursor)};
    });
    docs=(batch.organic_results||[]).map(x=>({...scholar(x),record_id:typeof x.result_id==='string'&&/^[\w-]{1,80}$/.test(x.result_id)?'scholar:'+x.result_id:''}));
    total=Number.isInteger(batch.search_information?.total_results)?batch.search_information.total_results:null;
    const more=batch.offset;
    next=docs.length&&more!==null&&more<1000?more:null;
    if(docs.length&&next===null&&(more>=1000||state.cursor+docs.length>=1000))page_end='scholar_page_limit';

  }
  const rawId=rawSignature||docs.map(x=>x.doi||x.record_id||x.title).join('\n');
  const signature=rawId?hash(rawId):'', read=state.read+(rawCount??docs.length);
  const history=state.history||[];
  if(signature&&history.includes(signature)){pageCache.delete(k);throw Error('duplicate_page');}
  const current=[...new Set(docs.map(p=>p.doi||p.record_id||'').filter(Boolean).map(hash))], previous=state.recent||[];
  const past=new Set(previous),overlap=(state.overlap||0)+current.filter(id=>past.has(id)).length;
  const recent=[...new Set([...previous,...current])].slice(-100);
  const first_total=state.first_total??(Number.isSafeInteger(total)?total:null);
  if(next===null&&!page_end){
    if(st.type==='scholar'&&Number.isSafeInteger(total)&&read<total)page_end='estimate_unverified';
    else if(st.type!=='scholar'&&((first_total!==null&&read!==first_total)||(Number.isSafeInteger(total)&&read!==total)))page_end='count_mismatch';
    else if(overlap)page_end='page_overlap';
  }
  return {docs,actualQuery,state:{cursor:next,read,total,first_total,end_reason:page_end,actual_query:actualQuery,overlap,recent,history:signature?[...history,signature].slice(-12):history}};
}
// Crossref public pool allows 1 in-flight request; the polite pool allows up to 5.
const crossSlots=[];
let crossStart=0,crossCooldown=0;
export async function pacedCross(url,opts,signal,get){
  const polite=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(process.env.CROSSREF_MAILTO||'').trim());
  const ranges=polite?3:1;
  let slot=0;
  for(let i=1;i<ranges;i++)if((crossSlots[i]?.size||0)<(crossSlots[slot]?.size||0))slot=i;
  const prev=crossSlots[slot]||{tail:Promise.resolve(),size:0};
  const job=prev.tail.then(async()=>{
    signal?.throwIfAborted();
    const cooldown=crossCooldown-Date.now();
    if(cooldown>2600)throw Error('HTTP 429');
    const delay=Math.max(0,crossStart-Date.now(),cooldown);
    crossStart=Date.now()+delay+(polite?120:220);
    if(delay)await pause(delay,undefined,{signal:signal??undefined});
    try{return await get(url,opts,signal);}
    catch(e){
      if(e?.message==='HTTP 429')crossCooldown=Date.now()+Math.max(1500,Math.min(180000,e.retryAfter??4200));
      throw e;
    }
  });
  crossSlots[slot]={tail:job.catch(()=>{}),size:prev.size+1};
  return job.finally(()=>{crossSlots[slot].size--;});
}
export async function searchPage(input,signal,get=json){
  const plan=planFor(input), q=plan.query, year=new Date().getFullYear();
  const args={query:q,start_year:input.start_year??2022,end_year:input.end_year??year,scope:input.scope||'all',mode:input.mode||'strict',intent:plan.intent,language:input.language==='en'?'en':'all',minimum_relevance:input.minimum_relevance===true,exclude_review:input.exclude_review===true,
    selected_sources:[...new Set(asArray(input.selected_sources).filter(x=>Object.hasOwn(publisherGroups,x)||x==='scholar'))].slice(0,7),
    journals:asArray(input.journals).slice(0,15).map(x=>String(x).slice(0,200)),exclude:plan.exclude.slice(0,1000)};
  if(!q||q.length>650||![args.start_year,args.end_year].every(Number.isInteger)||args.start_year<1665||args.end_year>2100||args.end_year<args.start_year||!['ranked','strict','title'].includes(args.mode))throw Error('请输入检索词、完整题名或 DOI，并检查年份。');
  const baseline=manualGroups(plan.groups).length?manualGroups(plan.groups):deriveGroups(q);
  const anchors=manualGroups(asArray(input.anchors).filter(x=>typeof x==='string').slice(0,8).join(';'));
  // An explicit concept survives a model rephrase. Merge overlapping alias sets
  // without dropping additional distinct constraints or widening them.
  const groups=[...anchors];
  for(const g of baseline){
    const broad=g.some(x=>groups.some(base=>base.some(y=>words(x)===words(y))));
    if(!broad&&groups.length<10)groups.push(g);
  }
  const doi=normDoi(q);
  const scholarUrl='https://scholar.google.com/scholar?'+new URLSearchParams({q,as_ylo:args.start_year,as_yhi:args.end_year}).toString();
  if(args.scope==='scholar'&&!scholarKey())return {papers:[],next_state:{},search_done:true,coverage_partial:true,scholar_setup_required:true,scholar_url:scholarUrl,
    group_status:[{id:'scholar',source:'Google Scholar · SerpApi',status:'not_configured',read:0,total:null}],
    note:'配置 SERPAPI_API_KEY 后才会从 Google Scholar 读取数据；目前只能打开网页补查。'};
  if(doi&&args.scope!=='scholar'){
    try{
      const x=await cached('doi:'+doi,()=>pacedCross(cr+'/works/'+doi.split('/').map(encodeURIComponent).join('/'),{},signal,get));
      const {match_abstract,...row}=oneCross(x.message,{});
      if(row.doi!==doi||!row.title)throw Error('invalid_payload');
      if(input.enforce_doi_scope===true){
        const limits=Array.isArray(input.exact_limits)?input.exact_limits:[];
        const group=row.publisher_group;
        const requested=args.scope==='priority'?(args.selected_sources.length?args.selected_sources:Object.keys(publisherGroups)):[args.scope];
        const byScope=args.scope==='all'||!!group&&requested.includes(group);
        const matching=matchMode(row,{...args,mode:'ranked',intent:'generic',minimum_relevance:false,
          start_year:limits.includes('start_year')?args.start_year:1665,end_year:limits.includes('end_year')?args.end_year:2100},[],q);
        if(!byScope||!matching||!row.year&&limits.some(k=>k==='start_year'||k==='end_year'))return {
          papers:[],search_done:true,next_state:{},group_status:[{source:'Crossref DOI · 与指定出版商、期刊、年份或语言不符',status:'done',read:1,total:1,accepted:0}],scholar_url:scholarUrl};
      }
      const language=publicationLanguage(row);
      if(args.language==='en'&&!['english','inferred_english'].includes(language))return {papers:[],search_done:true,next_state:{},group_status:[{source:'Crossref DOI · 不符合英文筛选',status:'done',read:1,total:1,accepted:0}],scholar_url:scholarUrl};
      row.publication_language=language;
      return {papers:[{...row,confidence:'exact_doi',score:20000}],search_done:true,next_state:{},group_status:[{source:'Crossref DOI',status:'done',read:1,total:1}],scholar_url:scholarUrl};
    }catch(e){signal?.throwIfAborted();return {papers:[],search_done:false,next_state:{},group_status:[{source:'Crossref DOI',status:'error',reason:reason(e),read:0}],scholar_url:scholarUrl};}
  }
  const custom=asArray(input.variants).slice(0,2).filter(v=>typeof v==='string');
  const useTitle=groups.length>=2&&!q.includes('"')?[{query:q,field:'query.title'}]:[];
  const standard=args.intent==='biomass-substrate'?[{query:'photoreforming lignocellulose lignocellulosic biomass'},...useTitle]:titaniumVariants(q);
  const semantic=custom.map(query=>({query}));
  // With a selected model, reserve a genuinely distinct variant slot for it
  // instead of letting two built-in variants silently consume both slots.
  args.variants=args.mode==='title'?[]:semantic.length?[...semantic,...standard,...useTitle]:[...standard,...useTitle];
  const sources=stages(args.scope,args,groups);
  if(!sources.length)throw Error('该出版社范围不可用。');
  const next_state={}, group_status=[], lists=[];
  const emptyStatus=st=>({id:st.id,source:st.name,kind:['springer','elsevier'].includes(st.type)?'direct':st.type==='scholar'?'intermediary':'index'});
  const paused=new Set(asArray(input.paused_sources).slice(0,20));
  const phase=input.phase==='first'?'first':input.phase==='deferred'?'deferred':'all';
  await Promise.all(sources.map((st,i)=>{
    async function run(){
      signal?.throwIfAborted();
      const incoming=input.page_state?.[st.id], state=normState(incoming,st);
  
      if(st.type==='scholar'&&!scholarKey()){next_state[st.id]=state;group_status[i]={...emptyStatus(st),status:'not_configured',read:0,total:null,query:q};return;}
      if(paused.has(st.id)&&state.cursor!==null){next_state[st.id]=state;group_status[i]={...emptyStatus(st),status:'paused',read:state.read,total:state.total,accepted:state.accepted,first_total:state.first_total,overlap:state.overlap,actual_query:state.actual_query,query:st.query||q};return;}
      if(state.cursor===null){next_state[st.id]=state;group_status[i]={...emptyStatus(st),status:'done',read:state.read,total:state.total,accepted:state.accepted,first_total:state.first_total,overlap:state.overlap,actual_query:state.actual_query,query:st.query||q,end_reason:state.end_reason};return;}
      if((phase==='first'&&i!==0)||(phase==='deferred'&&i===0)){
        next_state[st.id]=state;
        group_status[i]={...emptyStatus(st),status:phase==='first'?'queued':'more',read:state.read,total:state.total,accepted:state.accepted,first_total:state.first_total,overlap:state.overlap,actual_query:state.actual_query,query:st.query||q};
        return;
      }
      try{
        const out=await onePage(st,state,args,signal,get);
        next_state[st.id]=out.state;
        lists[i]=out.docs.map(p=>st.type==='scholar'&&doi&&args.scope==='scholar'?p.doi===doi&&(args.language!=='en'||['english','inferred_english'].includes(publicationLanguage(p)))?{...p,confidence:'exact_doi',score:20000,publication_language:publicationLanguage(p)}:null:matchMode(p,args,groups,q)).filter(Boolean);
        out.state.accepted=(state.accepted||0)+lists[i].length;
        group_status[i]={...emptyStatus(st),status:out.state.cursor===null?'done':'more',read:out.state.read,total:out.state.total,matched:lists[i].length,accepted:out.state.accepted,first_total:out.state.first_total,overlap:out.state.overlap,actual_query:out.actualQuery,query:st.query||q,end_reason:out.state.end_reason};
      }catch(e){signal?.throwIfAborted();next_state[st.id]=state;group_status[i]={...emptyStatus(st),status:'error',reason:reason(e),read:state.read,total:state.total,accepted:state.accepted,first_total:state.first_total,overlap:state.overlap,actual_query:state.actual_query,query:st.query||q};}
    }
    return run();
  }));
  const papers=litReconcile([],lists.filter(Boolean).flat().sort(litRank)).sort(litRank);
  return {papers,next_state,group_status,search_done:group_status.every(g=>g.status==='done'),coverage_partial:group_status.some(g=>g.status!=='done'||!!g.end_reason),scholar_url:scholarUrl,concepts:groups.map(g=>g[0]),interpreted_query:q,intent_label:plan.label,
    note:'上游候选数是估计值，同义检索式之间可重叠。各来源命中数为去重前；严格模式只依据现有题录和摘要。'};
}
