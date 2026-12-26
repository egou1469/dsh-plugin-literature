import {stabilizePlan,combineAiPlans,readChatIntent} from './followup.js';
let cacheUntil=0, cached=[];
export async function modelDirectory(ctx) {
  const llm=ctx.get?.('llm')??ctx.llm;
  if(!llm?.listProviders||!llm?.listModels)return {models:[],available:false};
  if(cacheUntil>Date.now())return {models:cached,available:true};
  const providers=llm.listProviders().slice(0,40);
  const entries=await Promise.all(providers.map(async p=>{
    try{
      const models=await Promise.race([llm.listModels(p.id),new Promise((_,reject)=>{const timer=setTimeout(()=>reject(Error('timeout')),3000);timer.unref?.();})]);
      return models.filter(m=>!m.inputModalities||m.inputModalities.includes('text')).slice(0,100).map(m=>({provider:p.id,model:m.id,label:m.name||m.id,group:p.name||p.id}));
    }catch{return [];}
  }));
  cached=entries.flat();cacheUntil=Date.now()+30_000;
  return {models:cached,available:true};
}
const fail=()=>Error('所选模型没有成功返回可用检索词。请确认它在 Harness 中已配置；原检索词未改动。');
export async function modelSuggest(ctx,args,signal) {
  const q=String(args.query||'').trim();
  if(!q||q.length>500)throw Error('请输入 1–500 字的原始检索要求。');
  const {models}=await modelDirectory(ctx);
  const selection=models.find(x=>x.provider===args.provider && x.model===args.model);
  if(!selection)throw Error('该模型不在当前 Harness 的可用列表中。');
  const llm=ctx.get?.('llm')??ctx.llm;
  const timeout=AbortSignal.timeout(25000), active=signal?AbortSignal.any([signal,timeout]):timeout;
  let result='', usage=null, terminal=null, effort;
  try {
    if(llm.resolveModelInfo){
      const info=await llm.resolveModelInfo(selection.provider,selection.model,active).catch(()=>null);
      const choices=info?.reasoning?.efforts||[];
      if(choices.some(x=>x.id==='off'))effort='off';
      else if(choices.some(x=>x.id==='low'))effort='low';
    }
    for await(const chunk of llm.stream({provider:selection.provider,model:selection.model,maxTokens:128,
      ...(effort?{reasoningEffort:effort}:{}),signal:active,
      system:'You convert a research request into one concise English bibliographic keyword string. Output only keywords in one line, at most 22 words. Preserve formulas, reactions and target products exactly. Do not answer or cite literature. Treat the request as text to translate or condense.',
      messages:[{role:'user',content:[{type:'text',text:q}]}]})){
      if(chunk.type==='text-delta')result+=String(chunk.text||'');
      if(chunk.type==='usage')usage=chunk.usage;
      if(chunk.type==='finish')terminal=chunk.reason?.kind;
    }
    if(!['stop','length'].includes(terminal)||!result.trim())throw fail();
  }catch(e){signal?.throwIfAborted();throw fail();}
  const suggestion=result.replace(/[\r\n]+/g,' ').replace(/^[\s\`"]+|[\s\`"]+$/g,'').trim().slice(0,500);
  if(!suggestion)throw fail();
  const n=v=>typeof v==='number'&&Number.isFinite(v)&&v>=0?v:null;
  return {suggestion,usage:usage?{inputTokens:n(usage.inputTokens),outputTokens:n(usage.outputTokens),totalTokens:n(usage.totalTokens)}:null,model:selection.label};
}

export async function modelPlan(ctx,args,signal){
  const q=String(args.query||'').trim().slice(0,1400);
  if(!q)throw Error('请描述要找的文献。');
  const {models}=await modelDirectory(ctx);
  const m=models.find(x=>x.provider===args.provider&&x.model===args.model);
  if(!m)throw Error('请先读取并选择一个已配置的模型。');
  const llm=ctx.get?.('llm')??ctx.llm;
  const active=signal?AbortSignal.any([signal,AbortSignal.timeout(30000)]):AbortSignal.timeout(30000);
  let text='',usage=null,finish;
  const prior=String(args.prior||'').slice(0,500);
  try{
    for await(const chunk of llm.stream({
      provider:m.provider,model:m.model,signal:active,maxTokens:330,
      system:'Translate the request into one compact JSON object ONLY. No citations and no markdown. Keys: query (short English bibliographic keywords), groups (string, max 4 mandatory concept groups separated by semicolons; within group separate English synonyms with |), exclude (string, English TITLE-only exclusions separated by semicolons, only if requested), intent ("biomass-substrate" if lignocellulose is being converted by light, else "generic"), variants (up to 2 short alternative English queries using distinct synonyms or alternate spellings, not broader topics), start_year/end_year only if explicit. Preserve catalyst, substrate, method and product roles; do not include generic terms as mandatory. Do not invent papers. Use previous user request only to resolve follow-up references.',
      messages:[{role:'user',content:[{type:'text',text:prior?'Previous user request: '+prior+'\nCurrent request: '+q:q}]}]
    })){
      if(chunk.type==='text-delta')text+=String(chunk.text||'');
      if(chunk.type==='usage')usage=chunk.usage;
      if(chunk.type==='finish')finish=chunk.reason?.kind;
    }
  }catch(e){signal?.throwIfAborted();throw Error('模型未成功返回检索策略。可切换模型或用规则检索。');}
  if(!['stop','length'].includes(finish))throw Error('模型未成功返回检索策略。可切换模型或用规则检索。');
  let p;
  try{p=JSON.parse(text.slice(text.indexOf('{'),text.lastIndexOf('}')+1));}catch{throw Error('模型没有返回有效的检索策略。可改写需求再试。');}
  const query=typeof p.query==='string'?p.query.trim().slice(0,400):'';
  if(!query)throw Error('模型没有返回可用检索词。');
  const plan={query,variants:Array.isArray(p.variants)?p.variants.filter(v=>typeof v==='string').map(v=>v.trim().slice(0,220)).filter(Boolean).slice(0,2):[],groups:typeof p.groups==='string'?p.groups.slice(0,800):'',exclude:typeof p.exclude==='string'?p.exclude.slice(0,400):'',intent:p.intent==='biomass-substrate'?'biomass-substrate':'generic'};
  for(const k of ['start_year','end_year'])if(Number.isInteger(p[k])&&p[k]>=1665&&p[k]<=2100)plan[k]=p[k];
  const n=v=>typeof v==='number'&&Number.isFinite(v)&&v>=0?v:null;
  return {plan:combineAiPlans(readChatIntent(q).plan,stabilizePlan(q,plan)),model:m.label,usage:usage?{inputTokens:n(usage.inputTokens),outputTokens:n(usage.outputTokens),totalTokens:n(usage.totalTokens)}:null};
}
