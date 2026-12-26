import {mkdir,readFile,writeFile,rename,rm} from 'node:fs/promises';
import {homedir} from 'node:os';
import {join,resolve} from 'node:path';
import {setTimeout as pause} from 'node:timers/promises';
import {randomUUID} from 'node:crypto';
const base='https://api.clarivate.com/apis/wos-journals/v1/journals';
const titleKey=x=>String(x??'').normalize('NFKC').toLowerCase().replace(/&/g,' and ').replace(/[^\p{L}\p{N}]/gu,'');
const issnKey=x=>String(x??'').toUpperCase().replace(/[^0-9X]/g,'');
const out=()=>resolve(process.env.RESEARCH_OUTPUT_DIR||join(homedir(),'ResearchHarness'));
const nowYear=()=>new Date().getFullYear();
const num=x=>typeof x==='number'&&Number.isFinite(x)?x:/^\d+(?:[.,]\d+)?$/.test(String(x??'').trim())?Number(String(x).replace(',','.')):null;
function csvRows(csv,separator){
  const lines=[];let row=[],value='',quoted=false;
  for(let i=0;i<csv.length;i++){
    const c=csv[i];
    if(quoted){if(c==='"'&&csv[i+1]==='"'){value+='"';i++;}else if(c==='"')quoted=false;else value+=c;}
    else if(c==='"'&&!value)quoted=true;
    else if(c===separator){row.push(value);value='';}
    else if(c==='\n'){row.push(value.replace(/\r$/,''));if(row.some(Boolean))lines.push(row);row=[];value='';}
    else value+=c;
  }
  if(quoted)throw Error('CSV 引号没有闭合。');
  if(row.length||value)lines.push([...row,value.replace(/\r$/,'')]);
  return lines;
}
export function parseJifCsv(text,edition){
  if(typeof text!=='string'||text.length>3_000_000)throw Error('CSV 太大，请只保留期刊名、ISSN、影响因子和年份四列。');
  const names=['journal','journaltitle','journalname','fullname','fulljournaltitle','jcrtitle','journalabbreviation','journalabbr','abbreviatedjournaltitle','期刊','期刊名','期刊名称','期刊缩写'];
  const issns=['issn','eissn','pissn','issneissn','printissn','electronicissn','issnprint','issnonline','onlineissn','issn电子版','issn印刷版'];
  const metric=/^(?:(?:19|20)\d{2})?(?:jif|journalimpactfactor|impactfactor|影响因子)(?:(?:19|20)\d{2})?$/;
  const clean=text.replace(/^\uFEFF/,'');
  const sep=[',',';','\t'].find(c=>clean.split(/\r?\n/).slice(0,30).some(line=>{
    if(!line.includes(c))return false;
    if(c==='\t'&&!line.includes('\t'))return false;
    return line.split(c).map(titleKey).some(k=>metric.test(k));
  }))||',';
  const all=csvRows(clean,sep);
  const hi=all.slice(0,30).findIndex(row=>{
    const keys=row.map(titleKey);
    return keys.some(k=>metric.test(k))&&keys.some(k=>names.includes(k)||issns.includes(k));
  });
  if(hi<0)throw Error('找不到 JCR 表头：需要期刊名或 ISSN，以及 Journal Impact Factor。');
  const h=all[hi].map(titleKey),rows=all.slice(hi+1);
  const nameCols=h.map((k,i)=>names.includes(k)?i:-1).filter(i=>i>=0);
  const issnCol=h.map((k,i)=>issns.includes(k)?i:-1).filter(i=>i>=0);
  const jif=h.findIndex(k=>metric.test(k));
  const y=h.findIndex(k=>['year','jcryear','jifyear','impactfactoryear','年份','指标年份'].includes(k));
  const headingYear=/(?:19|20)\d{2}/.exec(h[jif])?.[0];
  const fixed=Number(edition||headingYear||0);
  if(y<0&&!fixed)throw Error('请填写 CSV 对应的 JCR 指标年份，再重新选文件。');
  const index=new Map(); let latest=0;
  for(const r of rows.slice(0,45000)){
    const value=num(r[jif]),year=Number(r[y]||fixed), titles=nameCols.map(i=>titleKey(String(r[i]||'').slice(0,250))).filter(Boolean);
    if(value===null||value<0||!Number.isInteger(year)||year<1997||year>nowYear())continue;
    const ids=issnCol.flatMap(i=>String(r[i]||'').split(/[,;| /]+/)).map(issnKey).filter(k=>/^\d{7}[\dX]$/.test(k));
    if(!titles.length&&!ids.length)continue;
    const keys=[...ids.map(k=>'i:'+k),...titles.map(k=>'t:'+k)];
    for(const k of keys){const old=index.get(k);if(!old||year>old.year)index.set(k,{value,year,source:'JCR CSV'});}
    latest=Math.max(latest,year);
  }
  if(!index.size)throw Error('未读到有效的 JIF 数值。请检查表头、年份和数值。');
  return {edition:latest,entries:[...index].filter(([,v])=>v.year===latest)};
}
let localCache, localRead;
export async function importJifCsv({csv,edition}){
  const parsed=parseJifCsv(csv,edition),dir=out(),f=join(dir,'JCR-JIF-import.json'),tmp=f+'.'+randomUUID()+'.tmp';
  await mkdir(dir,{recursive:true});
  try{await writeFile(tmp,JSON.stringify(parsed),{flag:'wx'});await rename(tmp,f);}finally{await rm(tmp,{force:true}).catch(()=>{});}
  localCache={edition:parsed.edition,entries:new Map(parsed.entries)};
  return {edition:parsed.edition,indexed:localCache.entries.size,source:'JCR CSV'};
}
async function imported(){
  if(localCache)return localCache;
  if(localRead)return localRead;
  localRead=(async()=>{try{
    const raw=JSON.parse(await readFile(join(out(),'JCR-JIF-import.json'),'utf8'));
    if(!Number.isInteger(raw.edition)||!Array.isArray(raw.entries))return null;
    return (localCache={edition:raw.edition,entries:new Map(raw.entries)});
  }catch{return null;}})();
  try{return await localRead;}finally{localRead=null;}
}
let nextJcr=0;
async function jcr(query,edition,key,signal){
  const u=new URL(base);u.searchParams.set('q',query);u.searchParams.set('jcrYear',edition);u.searchParams.set('jif','gte:0');u.searchParams.set('limit','8');
  signal?.throwIfAborted();
  const ms=Math.max(0,nextJcr-Date.now());nextJcr=Date.now()+ms+240;
  if(ms)await pause(ms,undefined,{signal});
  const stop=AbortSignal.timeout(5500);
  const r=await fetch(u,{redirect:'error',signal:signal?AbortSignal.any([signal,stop]):stop,headers:{Accept:'application/json','X-ApiKey':key}});
  if(!r.ok){await r.body?.cancel();throw Object.assign(Error('jcr_http'),{status:r.status});}
  return (await r.json()).hits||[];
}
export function fromJcr(rows,context,edition){
  const ids=new Set((context.issn||[]).map(issnKey));
  const t=titleKey(context.title);
  const plain=x=>String(x??'').replace(/<[^>]*>/g,'').replace(/&amp;/gi,'&');
  const m=(h,pattern)=>(Array.isArray(h.matches)?h.matches:[]).filter(i=>pattern.test(i.field||'')).flatMap(i=>i.value||[]).map(plain);
  const hasId=h=>[h.issn,h.eIssn,...m(h,/issn/i)].map(issnKey).some(v=>ids.has(v));
  const hasTitle=h=>!!t&&[h.name,h.jcrTitle,h.isoTitle,...m(h,/^(?:name|jcrTitle|isoTitle)$/i)].some(x=>titleKey(plain(x))===t);
  // Prioritize a matching ISSN, never transfer a number from approximate search hits.
  const verified=(Array.isArray(rows)?rows:[]).filter(h=>h.journalCitationReports?.some(x=>Number(x.year)===edition));
  const hit=verified.find(hasId)||verified.find(hasTitle);
  const value=num(hit?.metrics?.impactMetrics?.jif);
  if(value===null||value<0)return null;
  return {value,year:edition,source:'Clarivate JCR API'};
}
const remoteCache=new Map();
let editionCache={year:null,checkAfter:0};
let pendingEdition=null;
async function latest(key,signal){
  if(editionCache.checkAfter>Date.now()&&editionCache.year)return editionCache.year;
  if(pendingEdition)return pendingEdition;
  pendingEdition=(async()=>{
    for(const year of [nowYear()-1,nowYear()-2,nowYear()-3]){
      let rows;
      try {rows=await jcr('0028-0836',year,key,signal);}
      catch(e){if(![400,404,422].includes(e.status))throw e;continue;}
      if(fromJcr(rows,{title:'Nature',issn:['0028-0836']},year)){
        editionCache={year,checkAfter:Date.now()+24*3600*1000};return year;
      }
    }
    throw Error('edition_unconfirmed');
  })();
  try{return await pendingEdition;}finally{pendingEdition=null;}
}
const accessError=e=>e.status===401?'API Key 无效或 Harness 未读取新配置':e.status===403?'API Key 没有 Journals API 授权':e.status===429?'Clarivate 已限流，请稍后刷新':e.status?'Clarivate HTTP '+e.status:'Clarivate 连接失败或未能确认最新指标年份';
const expiry=24*3600*1000;
export async function impacts({journals=[],refresh=false,local_only=false},signal){
  const local=await imported();
  const list=Array.isArray(journals)?journals.slice(0,12):[];
  const key=local_only?'':String(process.env.CLARIVATE_JOURNALS_API_KEY||'').trim();
  if(refresh){editionCache.checkAfter=0;remoteCache.clear();}
  let edition=null,mode=key?'api':local?'csv':'not_configured',error=null;
  if(key){
    try{edition=await latest(key,signal);}
    catch(e){signal?.throwIfAborted();mode='api_unavailable';error=accessError(e);}
  }
  const editionToUse=Math.max(edition||0,local?.edition||0)||null;
  const values=Array(list.length).fill(null);
  const statuses=Array(list.length).fill(mode==='not_configured'?'unconfigured':'missing');
  let blocked=false,next=0;
  async function worker(){
    while(next<list.length){
      const i=next++,item=list[i];
      signal?.throwIfAborted();
      const title=String(item?.title||'').slice(0,250);
      const ids=[...new Set((Array.isArray(item?.issn)?item.issn:[]).map(issnKey).filter(k=>/^\d{7}[\dX]$/.test(k)))].sort();
      const fromLocal=local?.edition===editionToUse&&(ids.map(k=>local.entries.get('i:'+k)).find(Boolean)||local.entries.get('t:'+titleKey(title)));
      if(fromLocal){values[i]=fromLocal;statuses[i]='matched';continue;}
      if(blocked||mode==='api_unavailable'){statuses[i]='error';continue;}
      if(!edition||edition!==editionToUse||!title&&!ids.length)continue;
      const k=edition+'|'+(ids.join(',')||titleKey(title))+'|'+titleKey(title);
      const old=remoteCache.get(k);
      if(old?.until>Date.now()){values[i]=old.value;statuses[i]=old.value?'matched':'missing';continue;}
      try{
        let hit=null;
        for(const q of [...ids.slice(0,2).map(x=>x.slice(0,4)+'-'+x.slice(4)),...(title?[title]:[])]){
          if(blocked)break;
          hit=fromJcr(await jcr(q,edition,key,signal),{title,issn:ids},edition);
          if(hit)break;
        }
        if(blocked&&!hit){statuses[i]='error';continue;}
        if(remoteCache.size>=45000)remoteCache.delete(remoteCache.keys().next().value);
        remoteCache.set(k,{value:hit,until:Date.now()+expiry});values[i]=hit;statuses[i]=hit?'matched':'missing';
      }catch(e){
        signal?.throwIfAborted();error=accessError(e);statuses[i]='error';
        if([401,403,429].includes(e.status))blocked=true;
      }
    }
  }
  await Promise.all(Array.from({length:Math.min(list.length,3)},worker));
  return {values,statuses,edition:editionToUse,mode,error,has_csv:!!local,
    checked_at:editionCache.year?new Date(editionCache.checkAfter-expiry).toISOString():null};
}
