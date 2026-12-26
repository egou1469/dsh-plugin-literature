import {languageIntent} from './language.js';
import {natureJournalIntent} from './nature-journals.js';
import {planFor,yearRangeFrom,explicitAnchors} from './intent.js';
import {normDoi} from './literature.js';

const named=[
 ['wiley',/\bwiley\b|威立/i],['elsevier',/\belsevier\b|爱思唯尔/i],
 ['springer',/\bspringer(?:\s+nature)?\b|施普林格|斯普林格|自然出版集团/i],
 ['acs',/\bacs\b|美国化学会/i],['rsc',/\brsc\b|英国皇家化学会/i],
 ['aaas',/\baaas\b|美国科学促进会/i],['scholar',/\bgoogle\s+scholar\b|谷歌学术/i]
];
export function publicationYears(text) {
  const value=String(text||'');
  const range=yearRangeFrom(value);
  if(Object.keys(range).length)return range;
  if(new Set(value.match(/(?<!\d)(?:19|20)\d{2}(?!\d)/g)||[]).size!==1)return {};
  const exact=/(?<![0-9./])((?:19|20)\d{2})\s*年(?:\s*(?:发表|出版|的|，|,|。|$))?|\b(?:published\s+in|during|in)\s+((?:19|20)\d{2})\b/i.exec(value);
  return exact ? {start_year:Number(exact[1]||exact[2]),end_year:Number(exact[1]||exact[2])} : {};
}
function selectedSources(text){return named.filter(([,re])=>re.test(String(text))).map(([id])=>id);}
export function requestedScope(text) {
  if(/\bnature\s*(?:portfolio|旗下|系列|主刊\s*(?:及|和|与|及其)\s*子刊|(?:及|和|与|及其)\s*子刊)|自然系列期刊/i.test(String(text||'')))return 'springer';
  if(/\bnature\s*(?:主刊|期刊)(?!\s*(?:及|和|与))|只(?:查|看)\s*《?Nature》?(?![\sA-Za-z]*[A-Za-z])/i.test(String(text||'')))return 'springer';
  if(/所有出版社|全部出版方|不限出版社|\ball publishers\b/i.test(text))return 'all';
  const matched=selectedSources(text);
  return matched.length===1?matched[0]:matched.length>1?'priority':null;
}
function formulaList(text){
  const simple=String(text||'').normalize('NFKC').replace(/([A-Z][a-z]?)\s+(?=\d)/g,'$1');
  return [...new Set((simple.match(/\b(?:[A-Z][a-z]?\d*){2,8}\b/g)||[]).filter(x=>/\d/.test(x)))].slice(0,8);
}
export function stabilizePlan(ask,plan){
  const known=natureJournalIntent(ask), fromModel=natureJournalIntent(languageIntent(plan.query).clean), queryText=fromModel.cleaned;
  const formulas=formulaList(ask),has=(x,f)=>String(x||'').normalize('NFKC').toLowerCase().split(/[^\p{L}\p{N}]+/u).includes(f.toLowerCase());
  const missing=formulas.filter(f=>!has(queryText,f));
  const merged={...plan,query:[...missing,queryText].join(' ').slice(0,600),
    variants:(plan.variants||[]).map(v=>[...formulas.filter(f=>!has(v,f)),v].join(' ').slice(0,210)).filter(Boolean)};
  // Years and publisher restrictions came from the user, not the model's guesses.
  delete merged.start_year;delete merged.end_year;delete merged.scope;
  delete merged.selected_sources;delete merged.language;delete merged.exclude;
  const language=languageIntent(ask).language;
  const userScope=requestedScope(ask)||(known.names.length?'springer':null);
  return {...merged,...publicationYears(ask),...(language?{language}:{}),...(known.names.length?{journals:known.names}:{}),...(userScope?{scope:userScope,selected_sources:userScope==='priority'?selectedSources(ask):[]}:{}),guarded:missing.length>0};
}
export function combineAiPlans(rule,model){
  const q=String(rule?.query||'').trim(),m=String(model?.query||'').trim();
  const clean=s=>String(s||'').trim().normalize('NFKC').toLowerCase().replace(/\s+/g,' ');
  const englishInput=rule.topic_latin===true;
  const anchored=Array.isArray(rule.anchors)&&rule.anchors.length>=2;
  const rulePrimary=(englishInput||anchored)&&q&&!/\p{Script=Han}/u.test(q);
  const primary=rulePrimary?q:m||q;
  const offers=[...(rulePrimary?[m]:[]),...(model.variants||[]),...(!rulePrimary&&q?[q]:[])];
  const seen=new Set([clean(primary)]),variants=[];
  for(const v of offers){
    const key=clean(v);
    if(!key||seen.has(key)||/\p{Script=Han}/u.test(v))continue;
    seen.add(key);variants.push(v);
    if(variants.length>=2)break;
  }
  // Model-suggested concepts are used to translate otherwise unresolved topics.
  // A working deterministic topic stays the primary search and hard evidence.
  return {...model,...rule,query:primary,variants,
    groups:rulePrimary?rule.groups||'':rule.groups||model.groups||'',
    model_strategy:rulePrimary?'supplement':'translate'};
}
export function readChatIntent(text, prior) {
  const ask=String(text||'').trim().slice(0,1400), lang=languageIntent(ask), journalHint=natureJournalIntent(lang.clean);
  const scope=requestedScope(ask)||(journalHint.names.length?'springer':null), years=publicationYears(ask);
  const journalInfo=journalHint.names.length?{journals:journalHint.names}:{};
  const language=lang.language?{language:lang.language}:{};
  const scopeInfo=scope?{scope,selected_sources:scope==='priority'?selectedSources(ask):[]}:{};
  const requested={...years,...scopeInfo,...journalInfo,...language};
  let topical=journalHint.cleaned||lang.clean;
  for(const [,re] of named)topical=topical.replace(new RegExp(re.source,'gi'),' ');
  topical=topical.replace(/\bnature\s*(?:portfolio|旗下|系列|主刊\s*(?:及其|及|和|与)\s*子刊|子刊)|(?:及其|和|与)子刊/gi,' ');
  topical=topical.replace(/(?<!\d)(?:1[6-9]|20)\d{2}(?!\d)\s*(?:年)?\s*(?:以来|以前|以后|之后|之前|后|至今|起)?/g,' ');
  const excludeTerms=[];
  const excludeReview=/(?:不要|排除|不看|不含)\s*(?:文献)?综述|\b(?:no|exclude|without)\s+(?:review articles|reviews)\b/i.test(topical);
  topical=topical.replace(/(?:不要|排除|不看|不考虑|不含)\s*(?:文献)?综述|\b(?:no|exclude|without)\s+(?:review articles|reviews)\b/gi,' ');
  topical=topical.replace(/(?:题名|标题)(?:中)?\s*(?:排除|不要|不含)\s*([^。；\n]+)/g,(_,x)=>{
    excludeTerms.push(...x.split(/[、;；，,]/).map(z=>z.trim()).filter(Boolean).slice(0,8));return ' ';
  });
  const anchors=explicitAnchors(topical);
  const direct=normDoi(ask)||normDoi((/\b10\.\d{4,9}\/[^\s<>"，。；；]+/i.exec(ask)?.[0]||'').replace(/[.,;]+$/,''));
  if(direct)return {plan:{query:direct,intent:'generic',exact_limits:Object.keys(years),...requested},requested,follow:false,continueOnly:false,all:false,skipModel:true};
  const all=/(?:全部|所有|完整|尽量查全|查到末页|查完)(?:[^\n]{0,12}(?:结果|论文|文献))?|(?:all|remaining)\s+(?:results|papers|matches)/i.test(ask);
  const rest=topical.replace(/对应(?:的)?数据库|数据库|原条件|原来的|这些|同一个|这一轮|上一轮|刚才|里面|里边|内部/g,' ').replace(/\b(?:only|published|during|from|since|between|until|through|search|show|continue|remaining|papers?|articles?|of|in|and|to|find|give|results|next page|same query)\b/gi,' ')
    .replace(/(?:在|从|和|的|到|之|至|前|只|仅|看|要|查|找|出版|发表|文献|论文|结果|帮我|相关|搜索|检索|继续|接着|换成|改成|改|限定|原来|前面|上一轮|再查|请|显示|给出|全部|所有|剩余|尽量|查全|末页|下一页|补齐|来源|出版商|出版社|期刊|全部出版方|所有出版方|不限制)/g,' ')
    .replace(/[^\p{L}\p{N}]+/gu,'').trim();
  const onlyMeta=lang.only||(!rest&&(Object.keys(requested).length>0||excludeReview||excludeTerms.length>0));
  const pointer=/对应(?:的)?数据库|上一轮|前面|刚才|继续|接着|这些|同一个|原条件|原来的|补齐|下一页|不用换条件|相同条件|same (?:query|criteria|database)|continue|next page/i;
  const pureContinue=!rest&&pointer.test(ask)||/^(?:请)?(?:给出|展示|加载|显示|列出)?\s*(?:全部|所有|剩余)(?:相关|对应|已检索到的)?(?:结果|候选|文献|论文)?[。！.\s]*$/.test(ask);
  if((onlyMeta||pureContinue)&&!prior?.query)return {plan:{query:'',...requested},requested,follow:false,continueOnly:false,all,skipModel:true};
  if(prior?.query&&(onlyMeta||pureContinue)){
    const journalReset=!!(scope&&scope!==prior.scope&&prior.journals?.length&&!journalHint.names.length&&scope!=='springer');
    const plan={...prior,...(journalReset?{journals:[]}:{}),...requested,...(excludeReview?{exclude_review:true}:{}),...(excludeTerms.length?{exclude:excludeTerms.join(';')}:{}),exact_limits:[...new Set([...(prior.exact_limits||[]),...Object.keys(years)])]};
    const changed=['scope','start_year','end_year','language','exclude_review','exclude'].some(k=>plan[k]!==prior[k])||['journals','selected_sources'].some(k=>JSON.stringify(plan[k]||[])!==JSON.stringify(prior[k]||[]));
    return {plan,requested,follow:true,continueOnly:!changed,all,journalReset};
  }
  const ordinary=topical.replace(/^\s*(?:(?:继续|接着|再查|只查|只找|帮我查|我想查|请查|查一下|查|找)\s*)+/,'')
    .replace(/^\s*(?:please\s+)?(?:search(?: for)?|find|look for)\s+/i,' ')
    .replace(/^\s*(?:papers?|articles?)(?:\s+(?:about|on))?\s+/i,'')
    .replace(/\b(?:published|during|since|until|through|only|from)\s*$/gi,' ').trim();
  const inferred=planFor({description:ordinary||topical});
  const q=String(inferred.query||'').replace(/(?:^|\s)(?:wiley|elsevier|springer|nature|acs|rsc|aaas)(?=\s|$)/gi,' ').trim().replace(/\s+/g,' ');
  const guarded=stabilizePlan(ask,{query:q||inferred.query});
  return {plan:{...inferred,query:guarded.query,anchors,topic_latin:!/[\p{Script=Han}]/u.test(ordinary)&&/[a-z]/i.test(ordinary),...requested,
    exclude:excludeTerms.join(';'),exclude_review:excludeReview,exact_limits:Object.keys(years)},requested,follow:false,continueOnly:false,all};
}
export function boundedCall(invoke,signal,ms,label='请求') {
  const t=new AbortController();
  const deny=new Promise((_,reject)=>{
    if(signal?.aborted){t.abort();reject(new DOMException('已停止。','AbortError'));}
  });
  if(t.signal.aborted)return deny;
  let listener,timer;
  const timeout=new Promise((_,reject)=>{
    listener=()=>{t.abort();reject(new DOMException('已停止。','AbortError'));};
    if(signal)signal.addEventListener('abort',listener,{once:true});
    timer=setTimeout(()=>{t.abort();reject(new Error(label+'超时，保留已完成结果。'));},ms);
  });
  return Promise.race([Promise.resolve().then(()=>{t.signal.throwIfAborted();return invoke(t.signal);}),timeout]).finally(()=>{
    clearTimeout(timer);if(signal&&listener)signal.removeEventListener('abort',listener);
  });
}
