import {randomUUID} from 'node:crypto';

const supported=new Set(['web_search','search_papers','search_literature','literature_search','search_articles','search_publications',
  'scholar_search','search_scholar','semantic_scholar_search','crossref_search','openalex_search','pubmed_search','europepmc_search','search_pubmed','search_openalex','search_crossref','search_semantic_scholar','search_europepmc']);
const internal=new Set(['literature_search','literature_download_pdf','literature_export_xlsx']);
const tail=x=>x.startsWith('mcp__')?x.split('__').at(-1):x;
const clean=(x,n)=>String(x??'').replace(/\s+/g,' ').trim().slice(0,n);
function safeLink(x){
  try{const u=new URL(x);return ['https:','http:'].includes(u.protocol)&&!u.username&&!u.password?u.href:'';}catch{return '';}
}
function exposedName(name) {
  if(typeof name!=='string'||!name||name.length>200||internal.has(name)||!supported.has(tail(name)))return false;
  return /^(?:mcp__[A-Za-z0-9_.-]+__[A-Za-z0-9_.-]+|[A-Za-z0-9_.-]+)$/.test(name);
}
function findShape(def){
  const p=def?.parameters;
  if(!p||typeof p!=='object')return null;
  const roots=p.properties||p, required=new Set(Array.isArray(p.required)?p.required:Object.keys(roots).filter(k=>roots[k]?.required===true));
  const q=['query','queries','q','search_query','keywords','query_string'].find(k=>
    roots[k]?.type==='string'||roots[k]?.type==='array'&&roots[k]?.items?.type==='string');
  if(!q||!exposedName(def.name))return null;
  const count=['limit','max_results','count','rows','top_k','page_size','num_results','topn'].find(k=>['number','integer'].includes(roots[k]?.type));
  if([...required].some(k=>k!==q&&k!==count))return null;
  // Agent-specific tools must hold a real live context. Never construct or spoof one.
  return {q,many:roots[q].type==='array',count,number:roots[count]};
}
function registry(ctx){return ctx.tools??ctx.get?.('tools');}
function liveAgents(ctx){try{return (ctx.get?.('agents')??ctx.agents)?.list?.()??[];}catch{return [];}}
function contextAgent(ctx,id){
  if(!id)return undefined;
  const agent=liveAgents(ctx).find(a=>String(a.id)===id);
  if(!agent)throw Error('这个 Harness 会话已关闭。重新打开该会话，再刷新插件工具。');
  return agent;
}
function visible(ctx,agent){
  try{return (registry(ctx)?.getAll?.(agent)||[]).filter(def=>findShape(def)&&(agent||def.name!=='web_search'));}
  catch{return [];}
}
export function pluginDirectory(ctx,{session_id}={}){
  const agents=liveAgents(ctx).slice(0,24), sessions=agents.map((a,i)=>({id:String(a.id),name:'已打开会话 '+(i+1)+' · '+String(a.id).slice(-8)}));
  const a=contextAgent(ctx,clean(session_id,160));
  return {sessions,tools:visible(ctx,a).map(def=>({name:def.name,label:def.name==='web_search'?'Harness 网页检索':def.name})),bridge_available:!!registry(ctx)?.execute};
}
const candidates=(value)=>{
  const a=[];
  function walk(v,depth){
    if(depth>5||a.length>=40||v==null)return;
    if(Array.isArray(v)){for(const x of v.slice(0,40))walk(x,depth+1);return;}
    if(typeof v!=='object')return;
    const url=safeLink(v.url||v.link||v.article_url||v.paper_url||v.openAccessPdf?.url||
      (typeof v.doi==='string'&&/^10\.\d{4,9}\/[^\s]+$/i.test(v.doi)?'https://doi.org/'+v.doi:''));
    const title=clean(v.title||v.name,240);
    if(url&&title)a.push({title,url,snippet:clean(v.snippet||v.summary||v.abstract,350)});
    for(const k of ['papers','items','results','sources','organic_results','structuredContent','data','content','message']){
      const x=v[k];if(k==='content'&&Array.isArray(x)){
        for(const y of x.slice(0,5))if(y?.type==='text'&&typeof y.text==='string'&&y.text.length<125000&&/^[\s]*[{\[]/.test(y.text)){
          try{walk(JSON.parse(y.text),depth+1);}catch{}
        }
      }else walk(x,depth+1);
    }
  }
  walk(value,0);
  const seen=new Set();return a.filter(x=>!seen.has(x.url)&&seen.add(x.url)).slice(0,12);
};
export async function pluginSearch(ctx,{tool,session_id,query},signal){
  const normalized=clean(query,440);
  if(!normalized)throw Error('没有可供补查的检索词。');
  const a=contextAgent(ctx,clean(session_id,160)), toolRegistry=registry(ctx);
  const def=visible(ctx,a).find(x=>x.name===tool);
  if(!def||!toolRegistry?.execute)throw Error('这个检索工具在所选会话不可用，或未在 Harness 中启用。');
  const shape=findShape(def), args={[shape.q]:shape.many?[normalized]:normalized};
  if(shape.count){
    const min=Number.isInteger(shape.number?.minimum)?shape.number.minimum:1,max=Number.isInteger(shape.number?.maximum)?shape.number.maximum:12;
    if(min>30||max<1||min>max)throw Error('该工具的结果条数要求不适合本检索入口。');
    args[shape.count]=Math.max(min,Math.min(12,max));
  }
  const batch=await toolRegistry.execute({calls:[{type:'tool-call',id:'lit_'+randomUUID(),name:def.name,arguments:JSON.stringify(args)}],signal,...a&&{agent:a},maxParallelToolCalls:1});
  const r=batch?.results?.[0]?.result;
  if(!r||r.isError)throw Error('Harness 没有完成这次插件查询。请检查插件连接，或在所选会话查看权限审批。');
  return {tool:def.name,links:candidates(r.value??{content:r.content})};
}
