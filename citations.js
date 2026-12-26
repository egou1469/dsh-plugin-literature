import {json,normDoi,cross,metadataText,openalex} from './literature.js';
import {pacedCross,deriveGroups,manualGroups,matchMode,classify} from './search-plus.js';
import {planFor} from './intent.js';
import {litRank,litReconcile} from './dedupe.js';
const CROSS='https://api.crossref.org/works', OA='https://api.openalex.org/works';
const enc=d=>d.split('/').map(encodeURIComponent).join('/');
const link=d=>'https://doi.org/'+enc(d);
const cache=new Map(),TTL=8*60_000;
async function memo(k,load){
  const prev=cache.get(k);if(prev?.until>Date.now())return prev.value;
  const value=await load();
  if(cache.size>=110)cache.delete(cache.keys().next().value);
  cache.set(k,{value,until:Date.now()+TTL});return value;
}
const safeStatus=e=>/^HTTP \d{3}$/.test(e?.message)?e.message:'请求失败或响应无法识别';
function workId(x){return /^(?:https:\/\/openalex\.org\/)?(W\d{1,15})$/.exec(String(x||''))?.[1]||'';}
function fallback(ref,d){
  const y=Number(/^\d{4}/.exec(String(ref.year||''))?.[0])||null;
  return {doi:d,title:metadataText(ref['article-title']).slice(0,700)||'题录待核实 · '+d,year:y,journal:metadataText(ref['journal-title']).slice(0,220),
    authors:[],issn:[],abstract:'',article_url:link(d),publisher:'',sources:['Crossref · 出版商登记参考文献'],citation_unverified:true};
}
const fields='DOI,title,container-title,published,issued,author,abstract,publisher,ISSN,URL,type';
const numeric=(x)=>Number.isSafeInteger(x)&&x>=0?x:null;
function normalizeRows(provided,query){
  const plan=planFor({query:query?.query,description:query?.description,intent:query?.intent,groups:query?.groups,exclude:query?.exclude});
  const groups=manualGroups(plan.groups).length?manualGroups(plan.groups):deriveGroups(plan.query);
  const y0=Math.max(1000,Number(query?.start_year)||1665),y1=Math.min(2200,Number(query?.end_year)||2100);
  return provided.flatMap(row=>{
    if(!row.title||row.year&&(row.year<y0||row.year>y1))return [];
    if(row.record_type&& !['article','journal-article','review','preprint','posted-content'].includes(row.record_type))return [];
    const options={start_year:y0,end_year:y1,intent:plan.intent,journals:[],exclude:plan.exclude,mode:'ranked',language:query?.language==='en'?'en':'all'};
    const ranked=groups.length?matchMode(row,options,groups,plan.query):null;
    if(groups.length&&!ranked)return [];
    const z=ranked||{...row,score:0,confidence:'unverified'};
    const {match_abstract,...rest}=z;
    return [{...rest,...(!row.year||row.citation_unverified?{confidence:'unverified',score:0}:{} )}];
  });
}
export async function expandCitations(input={},signal,get=json){
  const seeds=[...new Set((Array.isArray(input.dois)?input.dois:[]).slice(0,8).map(normDoi).filter(Boolean))].slice(0,2);
  if(!seeds.length)throw Error('至少需要一个已核实格式的 DOI。');
  const offset=Number.isSafeInteger(input.offset)&&input.offset>=0&&input.offset<=3000?input.offset:0;
  const opts=input.criteria&&typeof input.criteria==='object'?input.criteria:{};
  const oaKey=String(process.env.OPENALEX_API_KEY||'').trim();
  const status=[],papers=[];
  const tasks=seeds.map(async doi=>{
    const outgoing=(async()=>{
      let seed;
      try{
        seed=await memo('cr:seed:'+doi,()=>pacedCross(CROSS+'/'+enc(doi),{},signal,get));
        if(normDoi(seed?.message?.DOI)!==doi)throw Error('no match');
      }catch(e){signal?.throwIfAborted();status.push({seed:doi,source:'Crossref 参考文献',kind:'outgoing',status:'error',error:safeStatus(e)});return;}
      const refs=Array.isArray(seed.message.reference)?seed.message.reference:[];
      const ids=new Map();
      for(const ref of refs){
        const d=normDoi(ref?.DOI);
        // Filters delimit individual DOI values using commas and accept ':' in suffixes.
        if(d&&d!==doi&&!ids.has(d))ids.set(d,ref);
      }
      const tuning=planFor({query:opts.query,description:opts.description,intent:opts.intent,groups:opts.groups,exclude:opts.exclude});
      const concepts=manualGroups(tuning.groups).length?manualGroups(tuning.groups):deriveGroups(tuning.query);
      const start=Number(opts.start_year)||null,end=Number(opts.end_year)||null;
      // Rank locally using fields already in the reference list. Keep entries with
      // unknown metadata reachable for later batches; never filter on a guess.
      const candidate=[...ids].map(([d,ref],i)=>{
        const y=Number(/^\d{4}/.exec(String(ref?.year||''))?.[0])||null;
        const rank=ref?.['article-title']&&concepts.length?classify({title:ref['article-title']},concepts)?.match_count||0:0;
        const outside=y&&(start&&y<start||end&&y>end)?1:0;
        return {d,ref,i,rank,outside};
      }).sort((a,b)=>a.outside-b.outside||b.rank-a.rank||a.i-b.i);
      const page=candidate.slice(offset,offset+18).map(({d,ref})=>[d,ref]);
      let fetched=[];
      let metadataError=null;
      if(page.length){
        // Avoid using the list filter for a DOI containing its comma separator.
        const plain=page.map(([d])=>d).filter(d=>!d.includes(','));
        if(plain.length){
          try{
            const data=await memo('cr:batch:'+JSON.stringify(plain),()=>pacedCross(CROSS,{filter:plain.map(x=>'doi:'+x).join(','),rows:plain.length,select:fields},signal,get));
            if(!Array.isArray(data?.message?.items))throw Error('bad response');
            fetched=data.message.items;
          }catch(e){signal?.throwIfAborted();metadataError=safeStatus(e);}
        }
      }
      const byId=new Map(fetched.map(r=>[normDoi(r.DOI),r]));
      const rows=page.map(([d,ref])=>{
        const item=byId.get(d), p=item?.title?.[0]?{...cross(item),match_abstract:metadataText(item.abstract).slice(0,16000),record_type:item.type,sources:['Crossref · 出版商登记参考文献']}:fallback(ref,d);
        return {...p,citation_links:[{seed:doi,direction:'outgoing',provider:'Crossref'}]};
      });
      const ranked=normalizeRows(rows,opts);papers.push(...ranked);
      status.push({seed:doi,source:'Crossref 参考文献',kind:'outgoing',status:refs.length?'ok':'no_metadata',
        offset,read:page.length,usable:ranked.length,unique_doi:ids.size,registered:refs.length,
        next:offset+page.length<ids.size?offset+page.length:null,metadata_error:metadataError,unverified:rows.filter(p=>p.citation_unverified).length});
    })();
    const incoming=(async()=>{
      if(!oaKey){status.push({seed:doi,kind:'incoming',source:'OpenAlex 被引',status:'not_configured'});return;}
      if(offset>0)return;
      try{
        const s=await memo('oa:seed:'+doi,()=>get(OA+'/https://doi.org/'+enc(doi),{api_key:oaKey,select:'id,doi,cited_by_count'},signal));
        const id=workId(s?.id);
        if(!id||normDoi(s.doi)!==doi)throw Error('no match');
        const dates=Number.isInteger(opts.start_year)&&Number.isInteger(opts.end_year)&&opts.start_year>=1665&&opts.end_year<=2100&&opts.end_year>=opts.start_year
          ?',from_publication_date:'+opts.start_year+'-01-01,to_publication_date:'+opts.end_year+'-12-31':'';
        const data=await memo('oa:incoming:'+id+dates,()=>get(OA,{filter:'cites:'+id+dates,per_page:18,sort:'cited_by_count:desc',api_key:oaKey,select:'id,doi,title,publication_year,primary_location,authorships,abstract_inverted_index,type,language'},signal));
        if(!Array.isArray(data?.results))throw Error('bad response');
        const rows=data.results.map(x=>({...openalex(x),record_id:x.id||'',record_type:x.type,sources:['OpenAlex · 引用种子论文'],citation_links:[{seed:doi,direction:'incoming',provider:'OpenAlex'}]}));
        const ranked=normalizeRows(rows,opts);papers.push(...ranked);
        status.push({seed:doi,source:'OpenAlex 被引',kind:'incoming',status:'ok',read:rows.length,usable:ranked.length,total:numeric(data.meta?.count)});
      }catch(e){signal?.throwIfAborted();status.push({seed:doi,source:'OpenAlex 被引',kind:'incoming',status:'error',error:safeStatus(e)});}
    })();
    return Promise.all([outgoing,incoming]);
  });
  await Promise.all(tasks);
  return {papers:litReconcile([],papers.filter(p=>!seeds.includes(p.doi))).sort(litRank),seeds,status:status.sort((a,b)=>seeds.indexOf(a.seed)-seeds.indexOf(b.seed)||b.kind.localeCompare(a.kind))};
}
