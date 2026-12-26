// Local task interpretation and role-based checks. Nothing here calls a model.
const ligno=/\blignocellulos(?:e|ic)\b|木质纤维素|秸秆|木质生物质/i;
const photo=/\bphoto[\s-]?cataly\w*\b|\bphoto[\s-]?reform\w*\b|光[催驱]|光转化/i;
const catalystIntent=/催化剂前驱体|催化剂来源|制备.{0,12}催化剂|生物炭.{0,10}催化剂|(?:as|for) (?:a )?(?:photo)?catalyst (?:support|precursor)|biomass[- ]derived (?:photo)?catalyst/i;
const feeds=['lignocellulose','lignocellulosic','lignocellulosic biomass','lignocellulosic feedstocks','plant cell wall'];
const light=['photocatal*','photoreform*','photo reform*','light-driven','light driven','photoenzymatic'];
export function planFor({query='',description='',groups='',exclude='',intent='auto'}={}){
  query=String(query).normalize('NFKC').trim().slice(0,650);
  description=String(description).normalize('NFKC').trim().slice(0,1800);
  const all=(description+' '+query).replace(/\bphotocatalysi\b/gi,'photocatalysis');
  let route=intent;
  if(!['auto','generic','biomass-substrate'].includes(route))route='auto';
  if(route==='auto')route=ligno.test(all)&&photo.test(all)&&(!catalystIntent.test(all)||/作为底物|当作底物|转化|重整|convert|valor|reform|substrate/i.test(description))?'biomass-substrate':'generic';
  let q=query.replace(/\bphotocatalysi\b/gi,'photocatalysis'), g=String(groups||''), x=String(exclude||'');
  if(route==='biomass-substrate'){
    const first=light.join('|')+'; '+feeds.join('|');
    if(!g)g=first;
    const shortPair=/^(?:photocatalysis|photocatalytic|lignocellulose|lignocellulosic|biomass|reforming|conversion|valorization|valorisation|[ ,;|]){2,}$/i.test(q);
    if(!q||shortPair||/[\u3400-\u9fff]/.test(q))q='photocatalytic conversion lignocellulosic biomass lignocellulose photoreforming';
  } else if(!q){
    q=description.replace(/(?:帮我|请|检索|查找|查一下|想找|文献|相关论文|的论文|论文)/g,' ').trim().slice(0,300);
    const terms=[[/金属有机框架|金属有机骨架/,'metal organic frameworks'],[/甲酸盐?/,'formic acid'],[/二氧化钛/,'TiO2'],[/(?:光催化|光驱动)/,'photocatalysis'],[/硫空位/,'sulfur vacancy'],[/过氧化氢/,'hydrogen peroxide'],[/生物质/,'biomass'],[/糠醛/,'furfural'],[/木质素/,'lignin'],[/半纤维素/,'hemicellulose'],[/纤维素/,'cellulose'],[/二氧化碳/,'carbon dioxide'],[/甲烷/,'methane'],[/制氢|产氢|析氢/,'hydrogen production'],[/光重整|光催化重整/,'photoreforming']];
    const hits=terms.filter(([re])=>re.test(description)).map(([,term])=>term);
    const formulas=description.match(/\b[A-Z][a-z]?(?:[A-Z][a-z]?|\d)+\b/g)||[];
    if(/[\p{Script=Han}]/u.test(description)&&(hits.length||formulas.length))q=[...new Set([...formulas,...hits])].join(' ');
  }
  return {query:q, groups:g, exclude:x, intent:route, label:route==='biomass-substrate'?'木质纤维素作为光催化转化对象':'一般文献检索'};
}
export function yearRangeFrom(text){
  const s=String(text);
  const m=/((?:19|20)\d{2})\s*(?:年\s*)?(?:[-–—~～至到]|through|to)\s*((?:19|20)\d{2})/i.exec(s);
  if(m&&+m[1]<=+m[2])return {start_year:+m[1],end_year:+m[2]};
  const one=/((?:19|20)\d{2})\s*(?:年)?(?:以来|之后|起|以后|至今|后)|(?:since|from)\s+((?:19|20)\d{2})/i.exec(s);
  if(one)return {start_year:+(one[1]||one[2])};
  const until=/((?:19|20)\d{2})\s*年?\s*(?:及以前|以前|之前|为止)|(?:through|up to|until)\s+((?:19|20)\d{2})/i.exec(s);
  if(until)return {end_year:+(until[1]||until[2])};
  const exact=/((?:19|20)\d{2})\s*年(?!代)|(?:published (?:in|during)|only in)\s+((?:19|20)\d{2})/i.exec(s);
  if(!exact||new Set(s.match(/(?<!\d)(?:19|20)\d{2}(?!\d)/g)||[]).size!==1)return {};
  const y=+(exact[1]||exact[2]);return {start_year:y,end_year:y};
}
const roles={
  feed:/\blignocellulos(?:e|ic)\b|\bcellulosic biomass\b|木质纤维素/i,
  process:/\b(?:photo[- ]?reform\w*|photocatal\w*|photoenzym\w*|light[- ]driven|solar[- ]driven)\b/i,
  change:/\b(?:convert\w*|conversion\w*|transform\w*|upgrad\w*|valoris\w*|valoriz\w*|reform\w*|deconstruct\w*|hydrolys\w*|depolymeri\w*|biorefiner\w*|refiner\w*|cleavage|photoreform\w*)\b/i,
  material:/\b(?:lignocellulos(?:e|ic)(?: biomass)?|(?:plant|wood|biomass|lignin|cellulose|hemicellulose))[-\s]+derived[-\s]+(?:porous[-\s]+)?(?:carbon|biochar|(?:photo)?catalyst|support|semiconductor)|\b(?:carbon|biochar)[-\s]+modified\b/i,
  offTarget:/\b(?:Cr\s*\(?VI\)?|chromium|tetracycline|rhodamine|methylene blue|pollutant|dye degradation|wastewater)\b/i
};
export function substrateRole(title,abstract){
  const t=String(title||''), a=String(abstract||'').slice(0,13000);
  const span=(s)=>roles.feed.test(s)&&roles.process.test(s)&&roles.change.test(s)&&!roles.material.test(s)&&!roles.offTarget.test(s);
  const titleDirect=span(t);
  const tOff=roles.offTarget.test(t), tMaterial=roles.material.test(t);
  const abstractDirect=a.split(/[.!?;。；]/).some(span);
  if(titleDirect&&!tOff)return {kind:'direct',delta:4500,detail:'题名明确指向木质纤维素的光催化转化'};
  if((tMaterial||tOff)&&!abstractDirect)return {kind:'off',delta:-9000,detail:'木质纤维素作为材料来源，或反应对象为其他污染物'};
  if(tOff)return {kind:'off',delta:-9000,detail:'题名的主要反应对象不是木质纤维素'};
  if(abstractDirect&&!tMaterial)return {kind:'direct',delta:3000,detail:'摘要明确描述木质纤维素作为光催化转化对象'};
  if(tMaterial||roles.offTarget.test(a)&&!abstractDirect)return {kind:'off',delta:-9000,detail:'证据主要指向制催化剂或处理其他底物'};
  return {kind:'unconfirmed',delta:-2500,detail:'未能确认木质纤维素在反应中是被转化的底物'};
}

export function explicitAnchors(input){
  const s=String(input||'').normalize('NFKC').replace(/(?:不要|排除|不考虑)[^,，。；;]+/g,'');
  const pairs=[
    [/金属有机框架|金属有机骨架|\bMOFs?\b|metal[- ]organic frameworks?/i,'metal organic framework|metal organic frameworks|mof|mofs'],
    [/甲酸|formic acid|\bformates?\b/i,'formic acid|formate|formates'],
    [/\bti\s*o\s*2\b|二氧化钛|\btitanium dioxide\b|\btitania\b/i,'tio2|titanium dioxide|titanium iv dioxide|titania'],
    [/\bzn\s*in\s*2\s*s\s*4\b|zinc indium sul(?:f|ph)ide/i,'znin2s4|zinc indium sulfide|zinc indium sulphide'],
    [/\bh\s*2\s*o\s*2\b|过氧化氢|hydrogen peroxide/i,'h2o2|hydrogen peroxide'],
    [/\bco\s*2\b|二氧化碳|carbon dioxide/i,'co2|carbon dioxide'],
    [/硫空位|sul(?:f|ph)ur vacanc/i,'sulfur vacancy|sulfur vacancies|sulphur vacancy|sulphur vacancies|s vacancy|s vacancies|sulfur deficient'],
    [/木质纤维素|lignocellulos/i,'lignocellulose|lignocellulosic|lignocellulosic biomass|plant cell wall'],
    [/光催化|光驱动|photo[ -]?catal|photo[ -]?reform/i,'photocatal*|photo catal*|photoreform*|photo reform*|light driven|light-driven|solar driven|photoenzymatic'],
    [/纤维素.{0,4}(?:降解|解聚|增溶)|cellulose (?:degrad|depolymer|solubili)|(?:degradation|depolymerization|solubilization) of cellulose/i,'cellulose degradation|degradation of cellulose|cellulose depolymerization|depolymerization of cellulose|cellulose solubilization|solubilization of cellulose|cellulose solubilisation|solubilisation of cellulose|cellulose decomposition|decomposition of cellulose'],
    [/(?:产[生制]|制备|合成|生成).{0,8}(?:过氧化氢|h2o2)|(?:过氧化氢|h2o2).{0,8}(?:生成|合成|制备|生产)|(?:hydrogen peroxide|h2o2) (?:production|synthesis|generation)|(?:production|synthesis|generation) of (?:hydrogen peroxide|h2o2)/i,'hydrogen peroxide production|hydrogen peroxide generation|hydrogen peroxide synthesis|h2o2 production|h2o2 generation|h2o2 synthesis|production of hydrogen peroxide|generation of hydrogen peroxide|synthesis of hydrogen peroxide|production of h2o2|generation of h2o2|synthesis of h2o2'],
    [/制氢|产氢|析氢|hydrogen (?:production|evolution|generation)|\bh2 (?:production|evolution)/i,'hydrogen production|hydrogen evolution|hydrogen generation|h2 evolution|h2 production|h2 generation|to h2|into h2|to hydrogen|into hydrogen|hydrogen yield']
  ];
  // Match requested substances without treating year or ISO-like strings as formulas.
  return pairs.filter(([re])=>re.test(s)).map(([,g])=>g).slice(0,8);
}
