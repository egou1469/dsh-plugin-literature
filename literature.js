import { mkdir, writeFile, rename, rm } from 'node:fs/promises';
import { homedir } from 'node:os';
import { resolve, join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { lookup } from 'node:dns/promises';
import { BlockList } from 'node:net';
import { request } from 'node:https';
import { makeXlsx } from './xlsx.js';

const limitBytes = 30 * 1024 * 1024;
const root = () => resolve(process.env.RESEARCH_OUTPUT_DIR || join(homedir(), 'ResearchHarness'));
export function metadataText(input) {
  const dec = {amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' ',minus:'−',ndash:'–',mdash:'—',thinsp:' ',alpha:'α',beta:'β'};
  const decode = value => value.replace(/&(?:#(x[0-9a-f]{1,6}|[0-9]{1,7})|([a-z]{1,12}));/gi,(m,n,name)=>{
    if(!n)return Object.hasOwn(dec,name.toLowerCase())?dec[name.toLowerCase()]:m;
    const x=n[0].toLowerCase()==='x'?Number.parseInt(n.slice(1),16):Number(n);
    return x>0&&x<=0x10ffff&&!(x>=0xd800&&x<=0xdfff)?String.fromCodePoint(x):' ';
  });
  return decode(String(input??''))
    .replace(/<\/?(?:(?:[a-z0-9_-]+):)?(?:sub|sup|italic|bold|i|b|mrow|msub|msup|msubsup|mi|mn|mo|mtext|math)\b[^>]*>/gi,'')
    .replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
}
const txt=metadataText;
const key = (s) => txt(s).normalize('NFKC').toLowerCase();
export function normDoi(s) {
  let d = String(s || '').trim();
  try { d = decodeURIComponent(d); } catch {}
  d = d.replace(/^(?:https?:\/\/(?:dx\.)?doi\.org\/|doi:\s*)/i,'').toLowerCase();
  return d.length <= 350 && /^10\.\d{4,9}\/[^\s<>"\x00-\x1f]+$/.test(d) ? d : '';
}
const encDoi = d => d.split('/').map(encodeURIComponent).join('/');
const doiUrl = d => 'https://doi.org/' + encDoi(d);
const linked = s => { try { const u = new URL(s); return ['http:', 'https:'].includes(u.protocol) && !u.username && !u.password ? u.href : ''; } catch { return ''; } };
const withTimeout = (signal, ms) => signal ? AbortSignal.any([signal,AbortSignal.timeout(ms)]) : AbortSignal.timeout(ms);

export async function json(endpoint, params, signal) {
  const u = new URL(endpoint);
  for (const [k,v] of Object.entries(params)) u.searchParams.set(k,v);
  const mail=String(process.env.CROSSREF_MAILTO||'').trim();
  if(u.hostname==='api.crossref.org'&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail))u.searchParams.set('mailto',mail);
  let res;
  try { res = await fetch(u, { signal:withTimeout(signal,14000), redirect:'error', headers:{Accept:'application/json','User-Agent':'DSH-Literature/1.2'} }); }
  catch(e) { signal?.throwIfAborted(); throw new Error(e?.name==='TimeoutError'?'network_timeout':'network_error'); }
  if (!res.ok) {
    const value=res.headers.get('Retry-After');
    const ms=value&&/^\d+$/.test(value)?Number(value)*1000:value?Date.parse(value)-Date.now():null;
    await res.body?.cancel();
    throw Object.assign(new Error('HTTP '+res.status),{retryAfter:Number.isFinite(ms)&&ms>=0?ms:null});
  }
  try{return await res.json();}catch(e){signal?.throwIfAborted();throw new Error(e?.name==='TimeoutError'?'network_timeout':'invalid_payload');}
}
export function cross(p) {
  const d = normDoi(p.DOI);
  const y = ['published','issued','published-online','published-print'].map(k=>p[k]?.['date-parts']?.[0]?.[0]).find(Number.isInteger);
  return {doi:d,title:txt(p.title?.[0]),year:y??null,journal:txt(p['container-title']?.[0]),publisher:txt(p.publisher),language:typeof p.language==='string'?p.language:'',
    authors:(p.author??[]).map(a=>txt(a.name || [a.given,a.family].filter(Boolean).join(' '))).slice(0,30),issn:p.ISSN??[],
    abstract:txt(p.abstract).slice(0,650),sources:['Crossref'],article_url:d?doiUrl(d):linked(p.URL)};
}
export function openalex(p) {
  const d = normDoi(p.doi), src = p.primary_location?.source || {};
  const words = Object.entries(p.abstract_inverted_index??{}).flatMap(([w, ps])=>ps.map(i=>[i,w])).sort((a,b)=>a[0]-b[0]);
  return {doi:d,title:txt(p.display_name||p.title),year:p.publication_year??null,journal:txt(src.display_name),publisher:txt(src.host_organization_name),language:typeof p.language==='string'?p.language:'',
    authors:(p.authorships??[]).map(x=>txt(x.author?.display_name)).slice(0,30),issn:src.issn??[],
    abstract:words.map(x=>x[1]).join(' ').slice(0,650),sources:['OpenAlex'],article_url:d?doiUrl(d):linked(p.primary_location?.landing_page_url)};
}
export function scholar(p) {
  const u = linked(p.link);
  let d = normDoi(u);
  try{
    const parsed=new URL(u);
    if (!d&&/^(?:pubs\.acs\.org|(?:onlinelibrary|advanced\.onlinelibrary)\.wiley\.com|link\.springer\.com|(?:www\.)?science\.org|(?:www\.)?tandfonline\.com)$/.test(parsed.hostname)){
      const hit=/^\/(?:article\/|doi\/(?:abs\/|full\/|epdf\/)?)(10\.\d{4,9}\/.+)$/.exec(parsed.pathname);
      if(hit)d=normDoi(hit[1]);
    }
  }catch{}
  const pub = p.publication_info || {};
  const year = /\b(?:19|20)\d{2}\b/.exec(pub.summary || '')?.[0];
  const parts=String(pub.summary||'').split(/\s+[-–]\s+/);
  const candidate=parts.length>=3&&year?parts[1].replace(/,\s*(?:19|20)\d{2}.*$/,'').trim():'';
  const journal=candidate&&candidate!==year&&!/https?:|www\.|\.{3}|…|scholar|thesis|dissertation|preprint|proceedings|arxiv|researchgate|repository/i.test(candidate)?candidate:'';
  return {doi:d,title:txt(p.title),year:year?Number(year):null,journal,publisher:'',authors:(pub.authors||[]).map(a=>txt(a.name)),
    issn:[],search_snippet:txt(p.snippet).slice(0,500),sources:['Google Scholar via SerpApi'],article_url:d?doiUrl(d):u};
}
export function combine(groups) {
  const out=[], ids=new Map();
  for (let i=0; i<Math.max(0,...groups.map(g=>g.length)); i++) for(const g of groups) {
    const p=g[i]; if(!p?.title) continue;
    const k=p.doi || (p.year && p.authors?.[0] ? [key(p.title),p.year,key(p.authors[0])].join('|') : '');
    const existing=k && ids.get(k);
    if(!existing) { const q={...p}; out.push(q); if(k) ids.set(k,q); continue; }
    for (const [f,v] of Object.entries(p)) {
      if (['sources','issn'].includes(f)) existing[f]=[...new Set([...(existing[f]||[]),...v])];
      else if (!existing[f] || (Array.isArray(existing[f]) && !existing[f].length)) existing[f]=v;
    }
  }
  // Merge a DOI-free record only if exact title and year map to a single known DOI.
  const byTitle = new Map();
  for(const p of out) if(p.doi && p.year) {
    const k=key(p.title)+'|'+p.year;
    if(!byTitle.has(k)) byTitle.set(k,p);
    else if(byTitle.get(k)?.doi!==p.doi) byTitle.set(k,null);
  }
  return out.filter(p=>{
    const match=!p.doi && p.year && byTitle.get(key(p.title)+'|'+p.year);
    if (!match) return true;
    match.sources=[...new Set([...match.sources,...p.sources])];
    return false;
  });
}
export async function searchPapers(args, signal) {
  const {query,start_year=2022,end_year=new Date().getFullYear(),limit=15,journals=[],publisher=''}=args;
  if(typeof query!=='string'||!query.trim()||query.length>500||![start_year,end_year,limit].every(Number.isInteger)||start_year<1665||end_year>2100||end_year<start_year||limit<1||limit>40) throw new Error('请提供检索词、有效的年份和 1–40 的条数。');
  const n=Math.min(100,Math.max(30,limit*4)), q=query.trim(), oa=process.env.OPENALEX_API_KEY, sk=process.env.SERPAPI_API_KEY;
  const status={}, jobs=[];
  function add(name, job) {
    jobs.push(job().then(list=>{status[name]={status:'ok',candidates:list.length};return list;})
      .catch(e=>{signal?.throwIfAborted();status[name]={status:'error',reason:/^HTTP \d+$/.test(e.message)?e.message:'request_failed'};return [];}));
  }
  add('Crossref', async()=> (await json('https://api.crossref.org/works',{'query.bibliographic':q,filter:'from-pub-date:'+start_year+'-01-01,until-pub-date:'+end_year+'-12-31,type:journal-article',rows:n},signal)).message.items.map(cross));
  if(oa) add('OpenAlex', async()=> (await json('https://api.openalex.org/works',{search:q,filter:'from_publication_date:'+start_year+'-01-01,to_publication_date:'+end_year+'-12-31,type:article',per_page:n,api_key:oa},signal)).results.map(openalex));
  else status.OpenAlex={status:'not_configured'};
  if(sk) add('Google Scholar',async()=>{const p=await json('https://serpapi.com/search.json',{engine:'google_scholar',q,as_ylo:start_year,as_yhi:end_year,api_key:sk},signal);if(p.error)throw new Error('provider_error');return (p.organic_results||[]).map(scholar);});
  else status['Google Scholar']={status:'manual_link_only'};
  const manual = new URL('https://scholar.google.com/scholar');
  for(const [k,v] of Object.entries({q,as_ylo:start_year,as_yhi:end_year})) manual.searchParams.set(k,v);
  const js=(Array.isArray(journals)?journals:[]).map(key).filter(Boolean);
  const papers=combine(await Promise.all(jobs)).filter(p=>(!js.length || js.some(j=>key(p.journal)===j || p.issn.some(x=>key(x)===j))) && (!key(publisher)||key(p.publisher).includes(key(publisher)))).slice(0,limit);
  return {papers,source_status:status,google_scholar_manual_url:manual.href,
    note:'有限候选，并非穷尽；按精确期刊名、ISSN 或出版方筛选。索引来源不是出版商直连，未填写的字段不得猜测。'};
}
async function locate(doi,signal) {
  const refs=[],status={},jobs=[];
  function add(name,job) {
    jobs.push(job().then(rows=>{status[name]='ok';return rows;}).catch(()=>{signal?.throwIfAborted();status[name]='error';return [];}));
  }
  if(process.env.OPENALEX_API_KEY) add('OpenAlex',async()=>{
    const p=await json('https://api.openalex.org/works/'+doiUrl(doi),{api_key:process.env.OPENALEX_API_KEY},signal);
    return [p.best_oa_location,...(p.locations??[])].filter(l=>l?.is_oa).map(l=>({pdf:l.pdf_url,page:l.landing_page_url,source:'OpenAlex',version:l.version,license:l.license}));
  });
  if(process.env.UNPAYWALL_EMAIL) add('Unpaywall',async()=>{
    const p=await json('https://api.unpaywall.org/v2/'+encDoi(doi),{email:process.env.UNPAYWALL_EMAIL},signal);
    return [p.best_oa_location,...(p.oa_locations??[])].filter(Boolean).map(l=>({pdf:l.url_for_pdf,page:l.url_for_landing_page||l.url,source:'Unpaywall',version:l.version,license:l.license}));
  });
  add('Europe PMC',async()=>{
    const p=await json('https://www.ebi.ac.uk/europepmc/webservices/rest/search',{query:'DOI:"'+doi+'"',resultType:'core',format:'json',pageSize:5},signal);
    return (p.resultList?.result??[]).filter(x=>normDoi(x.doi)===doi&&x.isOpenAccess==='Y').flatMap(x=>{
      const source='Europe PMC', rows=[];
      for(const u of x.fullTextUrlList?.fullTextUrl??[]) if(/open access/i.test(u.availability||''))
        rows.push(String(u.documentStyle).toLowerCase()==='pdf'?{pdf:u.url,source}:{page:u.url,source});
      if(/^PMC\d+$/.test(x.pmcid||'')) rows.push({page:'https://europepmc.org/articles/'+x.pmcid,source});
      return rows;
    });
  });
  refs.push(...(await Promise.all(jobs)).flat());
  return {refs,status};
}
const deny = new BlockList();
for(const [ip,bits] of [['0.0.0.0',8],['10.0.0.0',8],['100.64.0.0',10],['127.0.0.0',8],['169.254.0.0',16],['172.16.0.0',12],['192.0.0.0',24],['192.0.2.0',24],['192.168.0.0',16],['198.18.0.0',15],['198.51.100.0',24],['203.0.113.0',24],['224.0.0.0',4],['240.0.0.0',4]]) deny.addSubnet(ip,bits,'ipv4');
async function openPdf(url, signal) {
  const u=new URL(url);
  if(u.protocol!=='https:'||u.port||u.username||u.password) throw new Error('unsafe_url');
  const ips=await lookup(u.hostname,{family:4,all:true});
  if(!ips.length||ips.some(x=>deny.check(x.address,'ipv4'))) throw new Error('unsafe_address');
  return new Promise((ok,fail)=>{
    const req=request(u,{signal,agent:false,family:4,autoSelectFamily:false,lookup:(_host,opts,cb)=>opts.all?cb(null,[ips[0]]):cb(null,ips[0].address,4),
      headers:{Accept:'application/pdf,*/*;q=0.2','User-Agent':'DSH-Literature/1.2'}},ok);
    req.once('error',fail);
    req.end();
  });
}
export async function receivePdf(url, signal, opener=openPdf) {
  const timed=withTimeout(signal,16000);
  for(let i=0;i<4;i++){
    timed.throwIfAborted();
    const res=await opener(url,timed);
    const code=res.statusCode;
    if([301,302,303,307,308].includes(code)&&res.headers.location){res.destroy();url=new URL(res.headers.location,url).href;continue;}
    if(code!==200||/text\/html/i.test(res.headers['content-type']||'')){
      res.destroy();throw new Error(code!==200?'HTTP '+code:'not_pdf');
    }
    if(Number(res.headers['content-length']||0)>limitBytes){res.destroy();throw new Error('pdf_too_large');}
    let size=0; const parts=[];
    for await(const chunk of res){
      timed.throwIfAborted();
      size+=chunk.length;
      if(size>limitBytes){res.destroy();throw new Error('pdf_too_large');}
      parts.push(chunk);
    }
    const body=Buffer.concat(parts,size);
    if(body.subarray(0,5).toString()!=='%PDF-'||!body.subarray(-2048).includes('%%EOF'))throw new Error('invalid_pdf');
    return {body,url};
  }
  throw new Error('too_many_redirects');
}
export async function downloadPdf({doi},signal) {
  const d=normDoi(doi); if(!d) throw new Error('请输入有效 DOI。');
  const {refs,status}=await locate(d,signal);
  const pages=[...new Set(refs.map(x=>linked(x.page)).filter(Boolean))].slice(0,8);
  const result={doi:d,article_url:doiUrl(d),oa_landing_pages:pages,lookups:status};
  const options=[...new Map(refs.filter(r=>String(r.pdf||'').startsWith('https://')).map(r=>[r.pdf,r])).values()].slice(0,2);
  const attempts=[];
  for(const opt of options) {
    let file;
    try {
      const {body,url}=await receivePdf(opt.pdf,signal);
      const dir=join(root(),'PDF');await mkdir(dir,{recursive:true});
      const stem=d.replace(/[^a-z0-9._-]/gi,'_').slice(0,90)+'_'+randomUUID().slice(0,8);
      const target=join(dir,stem+'.pdf');file=target+'.tmp';
      await writeFile(file,body,{flag:'wx',signal}); await rename(file,target);
      return {...result,status:'downloaded',local_path:target,pdf_url:url,source:opt.source,version:opt.version||'',license:opt.license||''};
    } catch(e) {
      if(file) await rm(file,{force:true}).catch(()=>{});
      signal?.throwIfAborted();
      attempts.push({source:opt.source,status:/^(HTTP \d+|invalid_pdf|not_pdf|pdf_too_large|too_many_redirects)$/.test(e.message)?e.message:'request_or_save_failed'});
    }
  }
  return {...result,attempts,status:attempts.length?'pdf_download_failed':pages.length?'oa_landing_page_only':Object.values(status).includes('ok')?'no_open_pdf_found':'oa_lookup_failed'};
}
export async function exportPapers({papers,name='Literature'},signal) {
  if(!Array.isArray(papers)||!papers.length||papers.length>250)throw new Error('每次导出 1–250 条记录。');
  const fields=['title','doi','year','journal','publisher','authors','sources','article_url','download_status','local_path','version','license','notes','jif','jif_year','jif_source'];
  const rows=[fields,...papers.map(p=>fields.map(k=>Array.isArray(p?.[k])?p[k].map(String).join('; '):p?.[k]??''))];
  const safe=String(name).replace(/[^\p{L}\p{N}_-]/gu,'_').slice(0,45)||'Literature', out=root();
  await mkdir(out,{recursive:true});
  const path=join(out,safe+'_'+randomUUID().slice(0,8)+'.xlsx');
  await writeFile(path,makeXlsx(rows),{flag:'wx',signal});
  return {local_path:path,rows:papers.length};
}
