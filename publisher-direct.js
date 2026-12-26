import {metadataText,normDoi} from './literature.js';
const c={springer:{key:'SPRINGER_NATURE_API_KEY',name:'Springer Nature · Meta API'},elsevier:{key:'ELSEVIER_API_KEY',name:'Elsevier · ScienceDirect API'}};
const official={springer:'https://link.springer.com/search',acs:'https://pubs.acs.org/',rsc:'https://pubs.rsc.org/en/search/advancedsearch',elsevier:'https://www.sciencedirect.com/search',aaas:'https://www.science.org/',wiley:'https://onlinelibrary.wiley.com/'};
const env=k=>String(process.env[k]||'').trim();
export function publisherDirectory(){
  return Object.entries(official).map(([id,web])=>({id,web,direct:c[id]?.name||null,configured:!!(c[id]&&env(c[id].key)),key_name:c[id]?.key||null}));
}
export function directStages(scope){
  return Object.entries(c).filter(([id,v])=>['all','priority',id].includes(scope)&&env(v.key))
    .map(([publisherId,v])=>({id:'direct-'+publisherId,name:v.name,type:publisherId,publisherId}));
}
const txt=(x,n=900)=>metadataText(typeof x==='string'?x:'').slice(0,n);
const arr=x=>Array.isArray(x)?x:[];
const year=x=>Number(/^\s*(\d{4})/.exec(String(x||''))?.[1])||null;
const doiHref=d=>d?'https://doi.org/'+d.split('/').map(encodeURIComponent).join('/'):'';
const readInt=v=>((typeof v==='number'||(typeof v==='string'&&/^\d+$/.test(v)))&&Number.isSafeInteger(Number(v))&&Number(v)>=0)?Number(v):null;
async function data(url,init,signal,fetcher){
  const stop=AbortSignal.timeout(12000);
  const r=await fetcher(url,{...init,redirect:'error',signal:signal?AbortSignal.any([signal,stop]):stop});
  if(!r.ok){await r.body?.cancel();throw Error('HTTP '+r.status);}
  return r.json();
}
export async function publisherPage(st,cursor,args,signal,fetcher=fetch){
  const scope=st.type, q=String(st.query||args.query).slice(0,250);
  const endpoint=scope==='springer'?'https://api.springernature.com/meta/v2/json':'https://api.elsevier.com/content/search/sciencedirect';
  const u=new URL(endpoint), key=env(c[scope].key);
  const offset=Number(cursor), size=25, init={headers:{Accept:'application/json'}};
  if(scope==='springer'){
    const raw=q.replace(/[:<>\x00-\x1F]/g,' ').trim();
    const query=(args.mode==='title'?'title:"'+raw.replace(/"/g,'')+'"':raw)+' type:Journal datefrom:'+args.start_year+'-01-01 dateto:'+args.end_year+'-12-31';
    for(const [k,v] of Object.entries({q:query,s:offset,p:size,api_key:key}))u.searchParams.set(k,v);
  }else{
    Object.assign(init,{method:'PUT',body:JSON.stringify({[args.mode==='title'?'title':'qs']:q,date:args.start_year===args.end_year?String(args.start_year):args.start_year+'-'+args.end_year,display:{offset,show:size,sortBy:'relevance'}})});
    Object.assign(init.headers,{'Content-Type':'application/json','X-ELS-APIKey':key});
    const token=env('ELSEVIER_INSTTOKEN');if(token)init.headers['X-ELS-Insttoken']=token;
  }
  const payload=await data(u,init,signal,fetcher), sn=scope==='springer';
  const total=readInt(sn?payload.result?.[0]?.total:payload.resultsFound);
  const rows=(sn?payload.records:payload.results)??(total===0?[]:null);
  if(!Array.isArray(rows)||total===null)throw Error('invalid_payload');
  const cap=sn?null:6000;
  const final=offset+rows.length;
  let next=(sn?final<=total:final<total)&&rows.length?final:null;
  let end_reason=null;
  if(next!==null&&cap!==null&&next>cap){next=null;end_reason='platform_limit';}
  if(!rows.length&&(sn?offset<=total:offset<total))end_reason='count_mismatch';
  // A missing advertised next page is not silently interpreted as complete.
  if(sn&&next!==null&&typeof payload.nextPage!=='string'){next=null;end_reason='platform_limit';}
  const docs=rows.map(x=>{
    const title=txt(x.title,1200), journal=txt(sn?x.publicationName:x.sourceTitle,400);
    const abstract=txt(x.abstract,18000), y=year(x.publicationDate), doi=normDoi(x.doi||x.identifier);
    const raw=sn?arr(x.url).find(x=>x.format==='html')?.value:x.uri;
    let url=doiHref(doi);
    try{if(!url){const u=new URL(raw);if(u.protocol==='https:'&&!u.username&&!u.password&&/(^|\.)(nature\.com|springer\.com|biomedcentral\.com|sciencedirect\.com)$/.test(u.hostname))url=u.href;}}catch{}
    return {doi,title,year:y,journal,language:typeof x.language==='string'?x.language:'',publisher:sn?txt(x.publisherName,300)||'Springer Nature':'Elsevier',
      authors:(sn?arr(x.creators).map(a=>a.creator):arr(x.authors).map(a=>a.name)).map(a=>txt(a,150)).filter(Boolean).slice(0,30),
      issn:[x.issn,x.eIssn,x.eissn,x.printIssn,x.onlineIssn].filter(v=>typeof v==='string'),abstract:abstract.slice(0,900),match_abstract:abstract,
      article_url:url,sources:[st.name],publisher_group:scope,_eligible:!!title&&!!journal&&(!sn?(!x.isbn&&(!x.pii||String(x.pii).startsWith('S'))):(!x.publicationType||String(x.publicationType).toLowerCase()==='journal'))};
  }).filter(x=>x._eligible&&x.year>=args.start_year&&x.year<=args.end_year).map(({_eligible,...p})=>p);
  return {docs,total,next,end_reason,raw_count:rows.length,signature:rows.map(x=>x.doi||x.identifier||x.pii||x.title).join('\n').slice(0,5000)};
}
