// Plain-DOM workspace. Search data is inserted as text, never as HTML.
export const WORKSPACE_CSS = [
'.lit-work{--bg:#f4f7f8;--paper:#fff;--ink:#152b34;--muted:#516771;--line:#dbe5e8;--accent:#12685f;--soft:#e7f4f0;box-sizing:border-box;height:100%;overflow:auto;width:100%;background:var(--bg);color:var(--ink);font:14px/1.55 system-ui,"Microsoft YaHei",sans-serif}',
'.lit-work *{box-sizing:border-box}.lit-wrap{max-width:1120px;margin:auto;padding:clamp(18px,4vw,48px)}.lit-hero{display:flex;justify-content:space-between;align-items:flex-end;gap:20px;margin:0 0 22px}.lit-over{font-size:11px;font-weight:750;letter-spacing:.13em;color:var(--accent)}.lit-hero h1{font-size:clamp(26px,4vw,42px);letter-spacing:-.04em;margin:4px 0}.lit-hero p,.lit-note{color:var(--muted);margin:3px 0}.lit-banner{border:1px solid var(--line);border-radius:18px;background:var(--paper);padding:clamp(16px,3vw,26px);box-shadow:0 7px 22px #16323b08}.lit-paneltitle{font-size:14px;font-weight:750;margin:0 0 12px}',
'.lit-fields{display:grid;grid-template-columns:1.1fr 1.1fr .9fr;gap:12px;margin:13px 0}.lit-label{display:grid;gap:5px;font-weight:650}.lit-label input,.lit-label select{width:100%;min-width:0;border:1px solid var(--line);padding:10px 11px;border-radius:8px;background:var(--paper);color:var(--ink);font:inherit;font-weight:400}.lit-label .lit-q{font-size:16px;padding:12px}.lit-dual{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:10px 0}.lit-work details{color:var(--muted);margin:10px 0}.lit-work summary{cursor:pointer}.lit-actions,.lit-toolbar,.lit-source,.lit-meta,.lit-links{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.lit-actions{margin-top:17px}.lit-right{margin-left:auto}',
'.lit-btn,.lit-work .lit-linkbutton{font:inherit;font-weight:650;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;color:var(--ink);background:var(--paper);border:1px solid var(--line);border-radius:8px;padding:8px 12px;text-decoration:none}.lit-primary{background:var(--accent);border-color:var(--accent);color:#fff}.lit-btn:disabled{cursor:not-allowed;opacity:.48}.lit-btn:not(:disabled):hover,.lit-linkbutton:hover{box-shadow:0 0 0 2px var(--soft)}.lit-work :focus-visible{outline:2px solid #1a8b7e;outline-offset:2px}.lit-work a{color:var(--accent)}',
'.lit-results{margin-top:25px}.lit-toolbar{margin-bottom:10px}.lit-toolbar h2{font-size:19px;margin:0 7px 0 0}.lit-chips{padding:4px 9px;border-radius:999px;background:var(--soft);color:var(--accent);font-size:12px}.lit-quiet{font-size:12px;color:var(--muted)}.lit-feedback{min-height:20px;margin:10px 0;color:var(--accent);overflow-wrap:anywhere}.lit-feedback[data-error=true]{color:#a9392b}.lit-empty{border:1px dashed var(--line);border-radius:14px;padding:34px 15px;text-align:center;color:var(--muted);background:var(--paper)}',
'.lit-list{display:grid;gap:9px}.lit-row{display:grid;grid-template-columns:22px minmax(0,1fr) auto;gap:10px;background:var(--paper);border:1px solid var(--line);padding:13px 15px;border-radius:11px}.lit-row input{margin:6px 0 0;align-self:start;accent-color:var(--accent)}.lit-row h3{margin:0 0 5px;font-size:15px;line-height:1.45;overflow-wrap:anywhere}.lit-row h3 a{color:var(--ink);text-decoration:none}.lit-row h3 a:hover{text-decoration:underline}.lit-row .lit-btn{align-self:start;white-space:nowrap}.lit-meta{color:var(--muted);font-size:12px;overflow-wrap:anywhere;margin-bottom:3px}.lit-status{color:var(--muted);font-size:12px;margin-top:5px;overflow-wrap:anywhere}.lit-status[data-done=true]{color:var(--accent)}.lit-list details{margin:5px 0 0}.lit-list details p{margin:4px 0 0;max-width:85ch}.lit-work .lit-none{display:none}',
'@media(max-width:630px){.lit-hero{align-items:flex-start;flex-direction:column}.lit-fields{grid-template-columns:1fr 1fr}.lit-row{grid-template-columns:20px minmax(0,1fr)}.lit-row>.lit-btn{grid-column:2;justify-self:start}.lit-right{margin-left:0}.lit-dual{grid-template-columns:1fr}.lit-feedback{font-size:13px}}',
'@media(prefers-color-scheme:dark){.lit-work{--bg:#142023;--paper:#1e2c30;--ink:#ebf4f4;--muted:#aac0c5;--line:#36494d;--accent:#8cdbcc;--soft:#263e3c}.lit-primary{color:#102522}.lit-feedback[data-error=true]{color:#ffad9f}}',
'.lit-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(280px,335px);gap:18px;align-items:start}.lit-column{min-width:0}.lit-conditions{margin:0 0 12px!important}.lit-conditions>summary{background:var(--paper);border:1px solid var(--line);border-radius:9px;padding:9px 13px;font-weight:750;color:var(--ink)}.lit-conditions[open]>summary{margin-bottom:8px}.lit-work textarea{border:1px solid var(--line);background:var(--paper);border-radius:8px;padding:10px 11px;font:inherit;color:var(--ink);width:100%;resize:vertical}.lit-search-note{overflow-wrap:anywhere}.lit-chat{position:sticky;top:10px;background:var(--paper);border:1px solid var(--line);border-radius:14px;padding:15px;min-width:0}.lit-chat h2{font-size:17px;margin:0 0 3px}.lit-chatlog{height:clamp(190px,35vh,400px);overflow:auto;background:var(--bg);border:1px solid var(--line);padding:8px;border-radius:9px;margin:10px 0;display:flex;flex-direction:column;gap:8px}.lit-bubble{padding:8px 10px;white-space:pre-wrap;overflow-wrap:anywhere;border-radius:9px;background:var(--paper);border:1px solid var(--line);align-self:flex-start;max-width:95%}.lit-bubble[data-who=user]{background:var(--soft);align-self:flex-end}.lit-chat label{font-size:12px}.lit-chat .lit-actions{margin:7px 0}.lit-headtools{background:var(--bg);border:1px solid var(--line);padding:9px 10px;border-radius:10px;margin-bottom:8px}.lit-filters{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:8px}.lit-filters select{max-width:100%;padding:6px 8px!important}.lit-list{max-height:56vh;overflow:auto;align-content:start;padding-right:3px;scrollbar-gutter:stable}.lit-progressbar{margin:5px 0 0!important}.lit-jump{width:65px;padding:6px;border:1px solid var(--line);background:var(--paper);border-radius:7px;font:inherit;color:var(--ink)}.lit-jifcfg{margin:7px 0!important}.lit-jifcfg input[type=number]{width:110px}.lit-jifcfg input{color:var(--ink)}.lit-small{font-size:12px!important;padding:5px 9px!important}.lit-hero{margin-bottom:12px!important}.lit-wrap{max-width:1460px}.lit-hero h1{font-size:30px}.lit-morejif{display:block;margin:5px 0;color:var(--muted);font-size:12px}',
'@media(max-width:940px){.lit-grid{grid-template-columns:1fr}.lit-chat{position:static}.lit-list{max-height:55vh}}',
'.lit-tabs{margin:0 0 11px!important}.lit-tabs button[aria-pressed=true]{background:var(--soft);border-color:var(--accent);color:var(--accent)}',
].join('');

const statusText={
 downloaded:'已下载',pdf_download_failed:'下载失败 · 保留原文链接',oa_landing_page_only:'有开放页面，未找到直链 PDF',
 no_open_pdf_found:'未找到开放 PDF',oa_lookup_failed:'开放来源查询失败'
};
export function mountWorkspace(container, request) {
  const ui = (tag, text, cls) => {const x=document.createElement(tag);if(text)x.textContent=text;if(cls)x.className=cls;return x;};
  const wrap=ui('main','','lit-wrap'), root=ui('section','','lit-work');
  const style=ui('style',WORKSPACE_CSS);
  root.append(style,wrap);container.append(root);
  const hero=ui('header','','lit-hero'), heroCopy=ui('div');heroCopy.append(ui('div','RESEARCH LIBRARY','lit-over'),ui('h1','科研文献检索'),ui('p','条件检索 0 Token · AI 检索和筛选单独运行'));
  hero.append(heroCopy);wrap.append(hero);
  const grid=ui('div','','lit-grid'), col=ui('div','','lit-column');grid.append(col);wrap.append(grid);
  const conditions=ui('details','','lit-conditions');conditions.open=true;
  const conditionTitle=ui('summary','条件检索 · 0 Token');conditions.append(conditionTitle);col.append(conditions);
  const form=ui('form','','lit-banner');conditions.append(form);
  function field(label,el,parent){const l=ui('label','','lit-label');l.append(ui('span',label),el);parent.append(l);}
  const q=ui('input','','lit-q');q.placeholder='例如：ZnIn2S4 sulfur vacancies photocatalytic hydrogen peroxide';q.maxLength=500;
  field('关键词、DOI 或完整题名',q,form);
  const description=ui('textarea');description.rows=2;description.maxLength=1800;description.placeholder='例如：找 2020–2026 年把木质纤维素当作底物进行光催化重整的论文，不要用它制备催化剂的研究。';
  field('用自己的话描述要找什么（可直接用中文）',description,form);
  const years=ui('div','','lit-fields');form.append(years);
  function number(value,min,max){const x=ui('input');x.type='number';x.required=true;x.min=min;x.max=max;x.value=value;return x;}
  const start=number(2022,1665,2100),end=number(new Date().getFullYear(),1665,2100),scope=ui('select');
  function option(el,value,label){const o=ui('option',label);o.value=value;el.append(o);}
  for(const [value,label] of [['all','全部出版方'],['priority','六家重点出版社（逐家查询）'],['springer','Springer Nature'],['acs','ACS'],['rsc','RSC'],['elsevier','Elsevier'],['aaas','AAAS'],['wiley','Wiley'],['scholar','Google Scholar（谷歌学术）']])option(scope,value,label);
  field('起始年份',start,years);field('截止年份',end,years);field('检索范围',scope,years);
  scope.setAttribute('aria-label','条件检索范围');
  const googleInfoText='Google Scholar 由 SerpApi 提供，调用会发送检索词并可能消耗 SerpApi 额度。不消耗模型 Token。';
  const googleNote=ui('p',googleInfoText,'lit-note lit-none');form.append(googleNote);
  scope.addEventListener('change',()=>googleNote.classList.toggle('lit-none',scope.value!=='scholar'));
  const details=ui('details');details.append(ui('summary','期刊和出版方筛选（可选）'));
  const dual=ui('div','','lit-dual'), journals=ui('input'),precision=ui('select'),terms=ui('input'),exclude=ui('input');
  journals.placeholder='例如：Chemical Engineering Journal';
  for(const [value,label] of [['ranked','相关性排序（保留全部候选）'],['strict','严格匹配全部概念'],['title','精确题名（把完整题名填在关键词框）']])option(precision,value,label);
  precision.value='strict';
  terms.placeholder='例如：ZnIn2S4; sulfur vacancy|sulfur vacancies; H2O2|hydrogen peroxide';
  exclude.placeholder='例如：piezoelectric; uranium（只排除题名命中）';
  field('期刊全名或 ISSN（分号分隔）',journals,dual);field('精确度',precision,dual);
  field('必含概念：分号表示并且，竖线表示同义词（留空自动拆分）',terms,dual);
  field('题名排除词（分号分隔）',exclude,dual);details.append(dual);form.append(details);
  const controls=ui('div','','lit-actions');form.append(controls);
  function button(text,cls=''){const b=ui('button',text,'lit-btn '+cls);b.type='button';return b;}
  const go=button('检索','lit-primary');go.type='submit';
  const example=button('填入木质纤维素示例');const tioExample=button('填入 TiO₂ 示例');const stop=button('取消检索');stop.disabled=true;
  controls.append(go,example,tioExample,stop);
  const zeroNote=ui('p','本栏只调用数据库和本地规则，不读取模型目录，也不向模型发送关键词或结果。','lit-note');
  form.append(zeroNote);
  let modelRoutes=[];
  example.addEventListener('click',()=>{q.value='photocatalysi lignocellulose';description.value='';terms.value='';start.value=2020;precision.value='strict';q.focus();});
  tioExample.addEventListener('click',()=>{
    q.value='photocatalysis TiO2';description.value='';terms.value='';exclude.value='';precision.value='strict';q.focus();
  });
  const section=ui('section','','lit-results'), toolbar=ui('div','','lit-toolbar'), head=ui('h2','检索结果'), count=ui('span','0 篇','lit-chips');
  const all=button('全选'), batch=button('下载所选 PDF'), excel=button('导出 Excel'), scholar=ui('a','Google Scholar 补查 ↗','lit-linkbutton lit-none');
  scholar.target='_blank';scholar.rel='noopener noreferrer';
  all.classList.add('lit-right');toolbar.append(head,count,all,batch,excel,scholar);
  const resultTabs=ui('div','','lit-actions lit-tabs');resultTabs.setAttribute('aria-label','结果清单');
  const tabButtons={left:button('条件检索结果'),ai:button('AI 检索结果'),screen:button('AI 筛选结果'),cite:button('引文补查结果')};
  for(const key of Object.keys(tabButtons)){const b=tabButtons[key];b.setAttribute('aria-pressed',key==='left'?'true':'false');b.addEventListener('click',()=>switchView(key));resultTabs.append(b);}
  const citeSelected=button('补查所选 DOI','lit-small');
  toolbar.append(citeSelected);
  const citePanel=ui('div','','lit-banner lit-none');
  const citeHeading=ui('strong','引文补查 · 和关键词结果分开'),citeInput=ui('input'),citeStart=button('按 DOI 补查','lit-small'),citeNext=button('继续读取参考文献','lit-small');
  citeInput.placeholder='可直接粘贴一个 DOI';citeInput.maxLength=380;
  const citeActions=ui('div','','lit-actions'),citeSummary=ui('div','','lit-source');
  const citeInfo=ui('p','Crossref 查种子论文所列参考文献；配置 OpenAlex API Key 后也查引用种子的论文。按检索年份核对候选，补查可跨出版商。','lit-note');
  citeActions.append(citeStart,citeNext);citePanel.append(citeHeading,citeInfo);
  field('引文种子 DOI',citeInput,citePanel);citePanel.append(citeActions,citeSummary);
  const chart=button('3D 相关性星图','lit-small'), chartBox=ui('div','','lit-graph lit-none');
  chart.setAttribute('aria-expanded','false');toolbar.append(chart);
  const coverage=ui('p','尚未查询数据库。','lit-note');
  const checklist=ui('details','','lit-route-row'),checkRows=ui('div','','lit-route-row');
  const checkExport=button('导出覆盖记录 TSV','lit-small');
  checklist.append(ui('summary','检索覆盖核查'),checkRows,checkExport);
  checklist.classList.add('lit-none');
  checklist.addEventListener('toggle',()=>{if(checklist.open)renderVerification();});
  checkExport.addEventListener('click',()=>saveVerification());
  const sources=ui('div','','lit-source'), feedback=ui('div','','lit-feedback'), list=ui('div','','lit-list');feedback.setAttribute('role','status');feedback.setAttribute('aria-live','polite');
  const routes=ui('details','','lit-jifcfg'), routesBody=ui('div','','lit-source');
  const diagnose=button('测试公开索引连通性','lit-small'), diagnoseLine=ui('p','','lit-note');
  routes.append(ui('summary','数据库接入与出版社官网'),routesBody,diagnose,diagnoseLine);
  diagnose.addEventListener('click',async()=>{
    if(diagnose.disabled)return;
    diagnose.disabled=true;diagnoseLine.textContent='正在检查两个公共来源，不消耗模型 Token…';
    try{
      const r=await call('diagnoseSearch',{});
      diagnoseLine.textContent=r.map(x=>x.source+'：'+(x.ok?'已回传 Nature Communications 测试题录':x.code==='HTTP 429'?'限流':x.code==='network_error'?'连接失败':x.code==='network_timeout'?'超时':x.code==='unexpected_response'?'响应异常':x.code)+'（'+x.ms+' ms）').join(' · ');
    }catch(e){diagnoseLine.textContent=e.message||'测试未完成。';}finally{diagnose.disabled=false;}
  });
  const paging=ui('div','','lit-actions'), previous=button('上一显示页'), following=button('下一显示页'), load=button('继续加载来源'), crawl=button('加载至各来源末页'), onlyHigh=ui('input');
  onlyHigh.type='checkbox'; const threshold=ui('label','','lit-quiet');threshold.append(onlyHigh,' 只看高相关');
  const pageLabel=ui('span','','lit-quiet');
  paging.append(previous,following,pageLabel,load,crawl,threshold);
  const resultControls=ui('div','','lit-headtools'), filters=ui('div','','lit-filters'), journalFilter=ui('select'),sort=ui('select');
  option(journalFilter,'','全部已加载期刊');option(sort,'jif','JIF：从高到低（缺失最后）');option(sort,'rel','相关性优先');
  field('结果内筛选期刊',journalFilter,filters);field('结果排序',sort,filters);resultControls.append(filters);
  const metricStatus=ui('div','等待查询 JCR 来源','lit-morejif');metricStatus.setAttribute('role','status');resultControls.append(metricStatus);
  const jcrSettings=ui('details','','lit-jifcfg'), jcrYear=ui('input'), csv=ui('input');
  jcrSettings.append(ui('summary','影响因子数据来源 / 导入 JCR CSV'));
  jcrYear.type='number';jcrYear.placeholder='指标年份';jcrYear.min='1997';jcrYear.max=String(new Date().getFullYear());
  jcrYear.setAttribute('aria-label','JCR 指标年份（若 CSV 未标明）');
  csv.type='file';csv.accept='.csv,text/csv';csv.setAttribute('aria-label','选择授权 JCR CSV');
  const jifRefresh=button('刷新已加载期刊 JIF','lit-small');
  const cfg=ui('div','','lit-actions');cfg.append(jcrYear,csv,jifRefresh);
  jcrSettings.append(ui('p','如有 Clarivate Journals API 授权，在 Windows 用户环境变量填写 CLARIVATE_JOURNALS_API_KEY 后重启 Harness；未配置可导入自己的 JCR CSV。CSV 没有年份列或带年份的 JIF 表头时，先填指标年份。','lit-note'),cfg);
  resultControls.append(jcrSettings,paging);
  const jump=ui('input','','lit-jump');jump.type='number';jump.min='1';jump.value='1';jump.setAttribute('aria-label','跳转结果页');
  const jumpGo=button('跳页','lit-small');paging.append(jump,jumpGo,stop);
  const screenedStatus=ui('select','','lit-none');
  for(const [k,l] of [['kept','符合 + 待复核'],['match','只看符合'],['uncertain','只看待复核'],['exclude','只看排除'],['all','全部审核记录']])option(screenedStatus,k,l);
  screenedStatus.value='kept';screenedStatus.setAttribute('aria-label','AI 审核结果状态筛选');
  screenedStatus.addEventListener('change',()=>navigate(0));paging.append(screenedStatus);
  section.append(resultTabs,toolbar,coverage,sources,checklist,routes,citePanel,feedback,resultControls,chartBox,list);col.append(section);
  const chat=ui('aside','','lit-chat');chat.append(ui('h2','AI 智能检索与筛选'),ui('p','独立检索数据库，或审核左栏已找回的候选；不覆盖左栏原始清单。','lit-note'));
  const chatChoose=ui('select');option(chatChoose,'','规则检索（0 Token）');field('本次对话使用的模型',chatChoose,chat);
  const chatModelLoad=button('读取 Harness 模型','lit-small');chat.append(chatModelLoad);
  const aiScope=ui('select');for(const o of scope.options)option(aiScope,o.value,o.textContent);
  field('AI 独立检索范围',aiScope,chat);
  aiScope.setAttribute('aria-label','AI 独立检索范围');
  const aiEnglish=ui('input');aiEnglish.type='checkbox';aiEnglish.checked=true;
  const aiEnglishLabel=ui('label','','lit-quiet');aiEnglishLabel.append(aiEnglish,' 仅英文文献（默认）');
  chat.append(aiEnglishLabel);
  const aiStrict=ui('input');aiStrict.type='checkbox';aiStrict.checked=true;
  const aiStrictLabel=ui('label','','lit-quiet');aiStrictLabel.append(aiStrict,' 严格匹配全部主题概念（默认）');
  chat.append(aiStrictLabel);
  const aiFilters=ui('details','','lit-jifcfg'),aiJournal=ui('input'),aiFrom=ui('input'),aiTo=ui('input');
  aiFilters.append(ui('summary','AI 年份和期刊（可选）'));
  aiJournal.placeholder='例如 Nature Energy；Nature Communications，或 ISSN';
  aiJournal.maxLength=250;
  aiFrom.type=aiTo.type='number';aiFrom.min=aiTo.min='1665';aiFrom.max=aiTo.max='2100';aiFrom.placeholder='默认 2020；Springer Nature 默认 2015';aiTo.placeholder='默认当前年';
  field('AI 指定期刊／ISSN',aiJournal,aiFilters);field('AI 起始年份',aiFrom,aiFilters);field('AI 截止年份',aiTo,aiFilters);
  const springerHint=ui('p','Springer Nature 不等于《Nature》主刊。只查某本期刊，请填期刊名；要找 2015 年以前的论文，请填起始年份。','lit-note lit-none');aiFilters.append(springerHint);
  chat.append(aiFilters);
  aiScope.addEventListener('change',()=>springerHint.classList.toggle('lit-none',aiScope.value!=='springer'));
  const aiGoogleNote=ui('p','Google Scholar 由 SerpApi 提供，消耗其独立额度；选用模型时另计模型用量。','lit-note lit-none');
  chat.append(aiGoogleNote);aiScope.addEventListener('change',()=>aiGoogleNote.classList.toggle('lit-none',aiScope.value!=='scholar'));
  const reviewMode=ui('select');
  option(reviewMode,'plan','全部候选按相关性排序，不额外复核');option(reviewMode,'review','可选：用模型抽查前 50 篇（不影响展示数量）');
  field('AI 独立检索的复核深度（已选模型时）',reviewMode,chat);
  const citeAuto=ui('input');citeAuto.type='checkbox';
  const citeOpt=ui('label','','lit-quiet');citeOpt.append(citeAuto,' 新检索后补查最多 2 篇高相关种子的引文（不额外耗模型 Token）');chat.append(citeOpt);
  const modelSetting=ui('p','未选模型时使用本地规则。','lit-note');chat.append(modelSetting);
  chatModelLoad.addEventListener('click',async()=>{
    chatModelLoad.disabled=true;modelSetting.textContent='正在读取模型…';
    try{
      const data=await call('models',{});modelRoutes=data.models||[];
      chatChoose.replaceChildren();option(chatChoose,'','规则检索（0 Token）');
      for(const [ix,m] of modelRoutes.entries())option(chatChoose,String(ix+1),m.group+' · '+m.label);
      modelSetting.textContent=modelRoutes.length?'已读取 '+modelRoutes.length+' 个模型。操作前请选择。':'当前没有找到可用模型，可在 Harness 的「设置 → 模型」配置。';
    }catch(e){modelSetting.textContent=e.message||'无法读取模型。';}
    finally{chatModelLoad.disabled=false;}
  });
  const toolPanel=ui('details'), toolSession=ui('select'),toolPicker=ui('select');
  toolPanel.append(ui('summary','可选：调用 Harness 的其他检索插件'));
  toolSession.setAttribute('aria-label','补查使用的 Harness 会话');
  toolPicker.setAttribute('aria-label','补查使用的 Harness 工具');
  option(toolSession,'','全局工具（不使用会话）');option(toolPicker,'','不使用外部插件');
  field('工具所属会话',toolSession,toolPanel);field('只读补查工具',toolPicker,toolPanel);
  const loadTools=button('刷新可用检索工具','lit-small'), toolStatus=ui('p','仅调用这里明确选中的检索工具。不会修改文件、运行代码或跳过 Harness 审批。','lit-note');
  toolPanel.append(loadTools,toolStatus);chat.append(toolPanel);
  const chatLog=ui('div','','lit-chatlog');chatLog.setAttribute('role','log');chatLog.setAttribute('aria-live','polite');
  const history=[];
  function say(who,text){
    const b=ui('div',text,'lit-bubble');b.dataset.who=who;chatLog.append(b);
    while(chatLog.childNodes.length>22)chatLog.firstChild.remove();
    chatLog.scrollTop=chatLog.scrollHeight;
  }
  say('assistant','可以直接说需求，例如：“只找 2020 年以来把木质纤维素作为底物进行光催化转化的论文。”');
  const chatInput=ui('textarea');chatInput.rows=3;chatInput.maxLength=1400;chatInput.placeholder='描述你的研究问题，或继续说“只看 2022 年以后”';chatInput.setAttribute('aria-label','对话需求');
  const chatSend=button('AI 独立检索','lit-primary'), chatScreen=button('筛选左栏已加载结果');
  const chatActions=ui('div','','lit-actions'),chatStop=button('停止 AI 操作','lit-small');
  chatStop.disabled=true;chatActions.append(chatSend,chatScreen,chatStop);
  chat.append(chatLog,chatInput,ui('p','AI 审核使用题录和有限长度的摘要。筛选左栏会按批检查全部已加载候选；选用模型时，批次越多消耗越高。','lit-note'),chatActions);grid.append(chat);
  let chatBusy=false,chatController=null,lastPlan=null;
  async function refreshPlugins(sessionChange=false){
    if(loadTools.disabled)return;
    loadTools.disabled=true;toolStatus.textContent='正在读取已启用的只读检索工具…';
    try{
      const current=toolSession.value,previous=toolPicker.value;
      const data=await call('pluginDirectory',{session_id:current});
      toolSession.replaceChildren();option(toolSession,'','全局工具（不使用会话）');
      for(const item of data.sessions||[])option(toolSession,item.id,item.name);
      if((data.sessions||[]).some(x=>x.id===current))toolSession.value=current;
      toolPicker.replaceChildren();option(toolPicker,'','不使用外部插件');
      for(const item of data.tools||[])option(toolPicker,item.name,item.label);
      if(!sessionChange&&(data.tools||[]).some(x=>x.name===previous))toolPicker.value=previous;
      toolStatus.textContent=(data.tools||[]).length?'找到 '+data.tools.length+' 个可用工具。选择后，仅在下一次 AI 独立检索时补查。':'当前作用域未找到兼容工具。可先在 Harness 启用检索插件，或打开普通会话后选择该会话。';
    }catch(e){toolPicker.value='';toolStatus.textContent=e.message||'无法读取检索工具。';}
    finally{loadTools.disabled=false;}
  }
  loadTools.addEventListener('click',()=>refreshPlugins());
  toolSession.addEventListener('change',()=>{toolPicker.value='';void refreshPlugins(true);});
  chatStop.addEventListener('click',()=>{(chatController||instant)?.abort();say('assistant','正在停止。已加载的结果会保留。');});
  chatSend.addEventListener('click',()=>runChat());
  chatScreen.addEventListener('click',()=>runScreen());
  chatInput.addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();void runChat();}});
  let metricByJournal=new Map(), metricBusy=false, metricAgain=false, metricMode='', currentEdition=null, nextMetricCheck=0, metricRetryAt=0;
  const attemptedMetrics=new Map();
  let entries=[],selected=new Set(), busy=false, working=false, instant=null, disposed=false;
  let params=null,state={},done=true,shown=0;
  let view='left', sourceRows=[],scholarUrl='',screenCoverage=null,citeContext=null;
  const snapshots={};
  function saveView(){
    snapshots[view]={entries,selected,params,state,done,shown,sourceRows,scholarUrl,screenCoverage,
      feedback:feedback.textContent,error:feedback.dataset.error,sort:sort.value,high:onlyHigh.checked,journal:journalFilter.value};
  }
  let graphOpen=false, graphPage=0, graphRecords=null, graphSig='', routeDirectory=null,graphDispose=null;
  const graphCamera={...LIT_VIEW_HOME};
  chart.addEventListener('click',()=>{
    graphOpen=!graphOpen;graphPage=0;graphRecords=null;
    chart.setAttribute('aria-expanded',String(graphOpen));
    chart.textContent=graphOpen?'收起 3D 相关性星图':'3D 相关性星图';
    chartBox.classList.toggle('lit-none',!graphOpen);
    if(graphOpen)renderGraph();
    else {graphDispose?.();graphDispose=null;chartBox.replaceChildren();}
  });
  function renderGraph(filtered=ids()){
    if(!graphOpen)return;
    const cap=120, visible=filtered.slice().sort((a,b)=>relevance(a.p,b.p));
    graphPage=Math.min(graphPage,Math.max(0,Math.ceil(visible.length/cap)-1));
    const nodes=visible.slice(graphPage*cap,(graphPage+1)*cap).map(x=>x.p);
    const current=view!=='cite'&&done&&sourceRows.every(x=>!x.end_reason&&x.status==='done')&&(view!=='screen'||!!screenCoverage?.sourceDone);
    const sig=[view,graphPage,visible.length,current].join('|');
    if(graphSig===sig&&nodes.length===graphRecords?.length&&nodes.every((p,i)=>graphRecords[i]===p))return;
    graphRecords=nodes;graphSig=sig;
    graphDispose?.();
    graphDispose=litDrawGraph(chartBox,visible.map(x=>x.p),{current,camera:graphCamera,limit:cap,page:graphPage,onPage:p=>{graphPage=p;renderGraph();},ui,button,link:(label,url)=>safeLink(url)?anchor(label,url):null});
  }
  routes.addEventListener('toggle',async()=>{
    if(!routes.open||routeDirectory)return;
    routesBody.textContent='正在读取接入配置…';
    try{routeDirectory=await call('publisherDirectory',{});renderRoutes();}
    catch(e){routesBody.textContent=e.message||'读取接入配置失败。';}
  });
  function renderRoutes(){
    if(!routeDirectory)return;
    routesBody.replaceChildren();
    const names={springer:'Springer Nature',acs:'ACS',rsc:'RSC',elsevier:'Elsevier',aaas:'AAAS',wiley:'Wiley'};
    for(const x of routeDirectory){
      const row=ui('div','','lit-route-row');
      const href=new URL(x.web);
      if(x.id==='springer'&&params?.query)href.searchParams.set('query',params.query);
      if(x.id==='elsevier'&&params?.query)href.searchParams.set('qs',params.query);
      row.append(anchor(names[x.id]+' 官网 ↗',href.href),ui('span',' · Crossref 题录'));
      if(x.direct)row.append(ui('span',x.configured?' · 已配置直连（是否成功见最近检索）':' · 直连需配置 '+x.key_name));
      else row.append(ui('span',' · 未接出版社检索 API'));
      routesBody.append(row);
    }
    routesBody.append(ui('div','Google Scholar 通过 SerpApi（需授权与额度）；Europe PMC / OpenAlex 属独立索引。查到索引末页，不等于覆盖出版社全文或所有发表记录。','lit-note'));
  }
  function coverageLines(){
    const labels={done:'已到可取末页',more:'未到末页',queued:'待检索',paused:'失败后暂停',error:'失败',not_configured:'未配置'};
    const limits={count_mismatch:'与上游报数不符',page_overlap:'发现跨页重叠',platform_limit:'到平台上限',scholar_page_limit:'到平台上限',estimate_unverified:'网页估计数未核实'};
    return sourceRows.map(x=>[x.source,x.kind==='direct'?'出版社 API':x.kind==='intermediary'?'第三方':x.kind==='index'?'索引':'DOI 查询',
      x.actual_query||x.query||params?.query||'',x.first_total??'',x.total??'',x.read??0,x.accepted??0,x.overlap??0,
      limits[x.end_reason]||labels[x.status]||x.status,x.reason||'']);
  }
  function renderVerification(){
    checkRows.replaceChildren();
    for(const x of coverageLines()){
      const row=ui('div','','lit-audit-item');
      row.append(ui('strong',x[0]+' · '+x[1]+' · '+x[8]),ui('div','已查原始 '+x[5]+' · 命中 '+x[6]+(x[4]!==''?' · 上游报数 '+x[4]:'')+(x[7]?' · 跨页重复 '+x[7]:''),'lit-note'));
      if(x[2])row.append(ui('div','检索式：'+x[2],'lit-note'));
      checkRows.append(row);
    }
    checkRows.append(ui('p','各来源的命中数在跨源去重前统计，不能直接相加；经过去重的结果见列表。','lit-note'));
  }
  function saveVerification(){
    if(!sourceRows.length)return;
    const clean=v=>{
      const s=String(v??'').replace(/[\t\r\n]+/g,' ');
      return /^[=+@-]/.test(s)?"'"+s:s;
    };
    const lines=[['来源','接入方式','实际检索式','首次上游报数','当前上游报数','已查原始条数','源内命中（去重前）','近页重复','覆盖状态','错误原因'],...coverageLines()];
    const file=new Blob(['\uFEFF'+lines.map(r=>r.map(clean).join('\t')).join('\r\n')],{type:'text/tab-separated-values;charset=utf-8'});
    const u=URL.createObjectURL(file),a=ui('a');a.href=u;a.download='Literature-search-coverage.tsv';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),30000);
  }
  function renderCoverage(){
    const active=!!params,l=sourceRows.filter(x=>x.status==='done'&&!x.end_reason).length;
    if(view==='cite'){
      coverage.textContent='引文补查不是全文或关键词检索。已列候选的引文方向和种子 DOI 在各条记录中。';
    }else if(view==='screen'){
      coverage.textContent=screenCoverage?'左栏快照 '+screenCoverage.total+' 条；已审核 '+screenCoverage.reviewed+' / '+screenCoverage.total+'，未审核 '+(screenCoverage.total-screenCoverage.reviewed)+' 条。左栏'+(screenCoverage.sourceDone?'所选索引本轮可取分页已处理。':'覆盖仍有缺口；审核不等于完整检索。'):'还没有筛选记录。';
    }else if(!active) coverage.textContent='尚未查询数据库。';
    else if(sourceRows.length&&sourceRows.every(x=>['error','paused','not_configured'].includes(x.status))) coverage.textContent='没有来源成功回传，不能判定为零命中。请看下方状态或测试公开索引连通性。';
    else if(sourceRows.some(x=>x.status==='not_configured'))coverage.textContent=(sourceRows.length>1?'其他来源结果已单独列出。':'')+'尚未连接 Google Scholar。配置 SERPAPI_API_KEY 后重启，或打开网页补查。';
    else coverage.textContent=(sourceRows.length?(l+' / '+sourceRows.length+' 个来源／检索式到末页。'):'正在读取来源状态。')+(done?(sourceRows.some(x=>x.end_reason)?' 本轮已停止分页，但有限制或数目不一致；结果不是完整集合。':' 本轮可取分页已处理；不代表覆盖所有论文。'):' 当前是部分结果；可继续加载或重试。')+(params.mode==='strict'?' 严格筛选会略过证据不足的题录。':'');
    sources.replaceChildren();
    checklist.classList.toggle('lit-none',!sourceRows.length);if(checklist.open)renderVerification();
    for(const x of sourceRows){
      const endings={scholar_page_limit:'达到平台分页上限',platform_limit:'达到 API 可取上限，建议缩小年份',count_mismatch:'到末页但与上游报数不符',page_overlap:'发现跨页重叠，建议缩小范围重查',estimate_unverified:'网页估计数较大，不能核实剩余覆盖'};
      const failed=x.reason==='duplicate_page'?'重复页，原游标保留':x.reason==='network_error'?'连接失败（不是零结果）':x.reason==='network_timeout'?'来源连接超时':x.reason==='HTTP 429'||x.reason==='scholar_quota'?'额度不足或被限流':x.reason==='scholar_key_rejected'||[401,403].some(k=>x.reason==='HTTP '+k)?'请检查 API Key 或访问权限':'失败 '+(x.reason||'');
      const last=x.status==='not_configured'?'未连接':x.status==='done'?(endings[x.end_reason]||'到末页'):x.status==='queued'?'等待补检':x.status==='paused'?'待手动重试':x.status==='error'?failed:'可继续';
      const chip=ui('span',x.source+' · 已查 '+(x.read||0)+(x.total!=null?' / '+x.total+' 原始候选':'')+(Number.isInteger(x.accepted)?' · 命中 '+x.accepted:'')+' · '+last,'lit-chips');
      if(x.query)chip.title='实际检索词：'+(x.actual_query||x.query)+(x.first_total!=null?'；首批报数 '+x.first_total:'')+(x.overlap?'；最近页有 '+x.overlap+' 条重复返回':'');
      sources.append(chip);
    }
    if(scholarUrl){scholar.href=scholarUrl;scholar.classList.remove('lit-none');}else{scholar.removeAttribute('href');scholar.classList.add('lit-none');}
    if(routes.open)renderRoutes();
  }
  function switchView(next,force=false){
    if(!Object.hasOwn(tabButtons,next)||(!force&&(busy||working||chatBusy)))return;
    if(view!==next){
      graphPage=0;saveView();view=next;
      const x=snapshots[next]||{};
      entries=x.entries||[];selected=x.selected||new Set();params=x.params||null;state=x.state||{};done=x.done??true;shown=x.shown||0;
      sourceRows=x.sourceRows||[];scholarUrl=x.scholarUrl||'';screenCoverage=x.screenCoverage||null;sort.value=x.sort|| (next==='left'?'jif':'rel');
      message(x.feedback||'',x.error==='true');journalFilter.value='';onlyHigh.checked=!!x.high;listJournals();if(x.journal)journalFilter.value=x.journal;
    }
    for(const [key,b] of Object.entries(tabButtons))b.setAttribute('aria-pressed',key===view?'true':'false');
    citePanel.classList.toggle('lit-none',view!=='cite');
    screenedStatus.classList.toggle('lit-none',view!=='screen');renderCoverage();redraw();list.scrollTop=0;
    if(entries.length&&view!=='cite')void ensureMetrics();
  }
  function leftSnapshot(){return view==='left'?{entries,done:done&&!sourceRows.some(x=>x.end_reason||x.status==='not_configured')}:snapshots.left?{...snapshots.left,done:snapshots.left.done&&!snapshots.left.sourceRows?.some(x=>x.end_reason||x.status==='not_configured')}:{entries:[],done:true};}
  function selectedModel(){return modelRoutes[Number(chatChoose.value)-1];}
  const pageSize=50;
  const journalKey=p=>(p.journal||'').normalize('NFKC').toLowerCase().trim();
  const fullIds=()=>entries.map((p,i)=>({p,i})).filter(({p})=>
    (!onlyHigh.checked||['high','exact_doi'].includes(p.confidence))&&(!journalFilter.value||journalKey(p)===journalFilter.value)
    &&(view!=='screen'||screenedStatus.value==='all'||(screenedStatus.value==='kept'?p.review?.status!=='exclude':p.review?.status===screenedStatus.value)));
  const ids=fullIds;
  const jifOf=p=>metricByJournal.get(journalKey(p));
  function navigate(n){shown=n;redraw();list.scrollTop=0;}
  previous.addEventListener('click',()=>navigate(Math.max(0,shown-1)));
  following.addEventListener('click',async()=>{
    if((shown+1)*pageSize<ids().length){navigate(shown+1);return;}
    if(!done){const target=shown+1;await fetchPages(false,target*pageSize+1);if(ids().length>target*pageSize)navigate(target);}
  });
  jumpGo.addEventListener('click',()=>navigate(Math.max(0,Math.min(Math.ceil(ids().length/pageSize)-1,(Number(jump.value)||1)-1))));
  journalFilter.addEventListener('change',()=>navigate(0));
  sort.addEventListener('change',()=>{navigate(0);if(sort.value==='jif')void ensureMetrics();});
  jifRefresh.addEventListener('click',()=>{void ensureMetrics(true);});
  csv.addEventListener('change',async()=>{
    const file=csv.files?.[0];if(!file)return;
    if(file.size>2_800_000){metricStatus.textContent='CSV 超过 2.8 MB，请先只保留 JCR 指标相关的列。';return;}
    try {
      const bytes=new Uint8Array(await file.arrayBuffer());
      const encoding=bytes[0]===0xff&&bytes[1]===0xfe?'utf-16le':bytes[0]===0xfe&&bytes[1]===0xff?'utf-16be':'utf-8';
      const info=await call('importjif',{csv:new TextDecoder(encoding).decode(bytes),edition:Number(jcrYear.value)||undefined});
      metricStatus.textContent='已导入 '+info.edition+' 年 JCR。';await ensureMetrics(true);
    }catch(e){metricStatus.textContent=e.message||'导入失败。';}
    finally{csv.value='';}
  });
  onlyHigh.addEventListener('change',()=>{shown=0;redraw();});
  load.addEventListener('click',()=>fetchPages(false));
  crawl.addEventListener('click',()=>fetchPages('exhaustive'));
  const reviewScore={match:2,uncertain:1,exclude:-1};
  const relevance=(a,b)=>(reviewScore[b.review?.status]??0)-(reviewScore[a.review?.status]??0)||litRank(a,b);
  const compare=(a,b)=>sort.value==='jif'&&jifOf(a)?.value!==jifOf(b)?.value?(jifOf(b)?.value??-1)-(jifOf(a)?.value??-1):relevance(a,b);
  function listJournals(){
    const current=journalFilter.value, distinct=new Map();
    for(const p of entries){const k=journalKey(p);if(k){const o=distinct.get(k)||{title:p.journal,count:0};o.count++;distinct.set(k,o);}}
    journalFilter.replaceChildren();option(journalFilter,'','全部已加载期刊');
    for(const [k,v] of [...distinct].sort((a,b)=>a[1].title.localeCompare(b[1].title)))option(journalFilter,k,v.title+' ('+v.count+')');
    if(distinct.has(current))journalFilter.value=current;
  }
  async function ensureMetrics(refresh=false){
    if(disposed)return;
    if(metricBusy){metricAgain=true;if(refresh){nextMetricCheck=0;metricRetryAt=0;}return;}
    const now=Date.now();
    if(!refresh&&now<metricRetryAt)return;
    const check=refresh||now>=nextMetricCheck;
    if(check){attemptedMetrics.clear();if(refresh)metricByJournal.clear();}
    if(!check&&metricMode==='not_configured')return;
    const unique=new Map();
    for(const p of entries){
      const k=journalKey(p);if(!k)continue;
      const record=unique.get(k)||{title:p.journal,issn:new Set()};
      for(const i of p.issn||[])if(i)record.issn.add(i);
      unique.set(k,record);
    }
    const arr=[...unique].map(([k,v])=>[k,{title:v.title,issn:[...v.issn].sort()}]).filter(([k,v])=>attemptedMetrics.get(k)!==v.issn.join(','));
    if(!arr.length&&!check)return;
    metricBusy=true;jifRefresh.disabled=true;
    metricStatus.textContent='正在加载 JCR 影响因子，文献可先浏览。';
    try{
      let apiIssue='';
      for(let i=0;i<Math.max(arr.length,1);i+=12){
        if(disposed)break;
        const chunk=arr.slice(i,i+12);
        const r=await call('jif',{journals:chunk.map(x=>x[1]),refresh:refresh&&i===0,local_only:!!apiIssue});
        if(!apiIssue){metricMode=r.mode;nextMetricCheck=Date.now()+24*60*60*1000;}
        if(!apiIssue&&r.edition&&currentEdition&&r.edition!==currentEdition){metricByJournal.clear();attemptedMetrics.clear();}
        if(!apiIssue&&r.edition)currentEdition=r.edition;
        if(r.mode==='not_configured'){metricStatus.textContent='尚未配置 JCR。展开下方设置，导入授权 JCR CSV，或配置 Clarivate Journals API Key 后重启 Harness。';redraw();break;}
        let changes=false;
        for(const [ix,[k,v]] of chunk.entries()){
          if(r.statuses[ix]==='error')continue;
          const value=r.values[ix]||null;
          if((value&&(!apiIssue||value.year===currentEdition))||(!apiIssue&&r.mode!=='api_unavailable')){
            if(metricByJournal.get(k)!==value)changes=true;
            metricByJournal.set(k,value);attemptedMetrics.set(k,v.issn.join(','));
          }
        }
        const known=[...unique.keys()].filter(k=>metricByJournal.get(k)).length;
        metricStatus.textContent=(currentEdition?'JCR 指标年 '+currentEdition+' · 已匹配 '+known+' / '+unique.size+' 本期刊':'未能确认 JCR 指标年份')+(r.has_csv?' · 已加载 JCR CSV':'')+(r.error||apiIssue?' · '+(r.error||apiIssue):'')+'；缺值排在最后。';
        if(changes||i===0)redraw();
        if(r.error){metricRetryAt=Date.now()+60000;nextMetricCheck=0;
          if(!r.has_csv)break;
          apiIssue=r.error;
        }
      }
    }catch(e){metricRetryAt=Date.now()+60000;nextMetricCheck=0;metricStatus.textContent=e.message||'影响因子查询失败。';}
    finally{
      metricBusy=false;jifRefresh.disabled=false;
      if(metricAgain&&!disposed){metricAgain=false;void ensureMetrics();}
    }
  }
  function ingest(add) {litReconcile(entries,add);}
  const live=new Set();
  const safeLink=(s)=>{
    try{const u=new URL(s);return ['http:','https:'].includes(u.protocol)&&!u.username&&!u.password?u.href:'';}catch{return '';}
  };
  function anchor(label,url){const a=ui('a',label);a.href=safeLink(url);a.target='_blank';a.rel='noopener noreferrer';return a;}
  function message(s,error=false){if(!disposed){feedback.textContent=s;feedback.dataset.error=String(error);}}
  function buttons(filtered){
    count.textContent=entries.length+' 篇'+(selected.size?' · 已选 '+selected.size:'');
    const visible=filtered||ids(),visibleCount=visible.length;const max=Math.max(1,Math.ceil(visibleCount/pageSize));
    previous.disabled=shown<=0;following.disabled=(shown+1>=max&&(done||busy))||working;
    pageLabel.textContent='第 '+(shown+1)+' / '+max+' 页 · 每页 50 · '+visibleCount+' 条可见';
    jump.max=String(max);jump.value=String(shown+1);
    load.disabled=done||working||busy||!params;crawl.disabled=done||working||busy||!params;
    citeStart.disabled=busy||working||chatBusy;citeNext.disabled=busy||working||chatBusy||!(citeContext?.next!=null);
    citeSelected.disabled=busy||working||chatBusy||!selected.size||!entries.some((p,i)=>selected.has(i)&&p.doi);
    all.disabled=!visibleCount||working||busy;
    all.textContent=visibleCount&&visible.every(({i})=>selected.has(i))?'取消全选':'全选可见结果';
    batch.disabled=!selected.size||working||busy||!entries.some((p,i)=>selected.has(i)&&p.doi&&p._?.status!=='downloaded');
    excel.disabled=!entries.length||working||busy;
    go.disabled=busy||working||chatBusy;stop.disabled=!instant;
    chatSend.disabled=busy||working||chatBusy;chatScreen.disabled=busy||working||chatBusy||!leftSnapshot().entries.length;
    chatStop.disabled=!chatController&&!(view==='ai'&&instant)&&!(view==='screen'&&instant);
    for(const b of Object.values(tabButtons))b.disabled=busy||working||chatBusy;
  }
  function redraw(){
    list.replaceChildren();
    const visible=ids().sort((a,b)=>compare(a.p,b.p));
    shown=Math.min(shown,Math.max(0,Math.ceil(visible.length/pageSize)-1));
    renderGraph(visible);
    if(!visible.length){list.append(ui('div',busy?'正在查询文献索引…':'当前没有可显示的条目。可更改条件，或继续加载未读完的来源。','lit-empty'));buttons(visible);return;}
    for(const {i,p} of visible.slice(shown*pageSize,(shown+1)*pageSize)){
      const row=ui('article','','lit-row'), checkbox=ui('input'), body=ui('div');checkbox.type='checkbox';checkbox.checked=selected.has(i);
      checkbox.setAttribute('aria-label','选择 '+p.title);checkbox.disabled=working||busy;
      checkbox.addEventListener('change',()=>{if(checkbox.checked)selected.add(i);else selected.delete(i);buttons();});
      const title=ui('h3');title.append(safeLink(p.article_url)?anchor(p.title,p.article_url):ui('span',p.title));body.append(title);
      const meta=ui('div','','lit-meta');meta.append(ui('span',[p.journal||'期刊未核实',p.year,p.publisher].filter(Boolean).join(' · ')));
      if(p.doi)meta.append(ui('span','DOI: '+p.doi));else meta.append(ui('span','DOI 未核实'));body.append(meta);
      const tags=ui('div','','lit-meta');
      const label={high:'高相关',related:'相关候选',unverified:'待核实',exact_doi:'DOI 精确命中'}[p.confidence];
      if(label)tags.append(ui('span',label+(p.match_total?' '+p.match_count+'/'+p.match_total+' 概念':''),'lit-chips'));
      for(const src of p.sources||[])tags.append(ui('span',src,'lit-chips'));
      const metric=jifOf(p);
      tags.append(ui('span',metric?'JIF '+metric.value+' · '+metric.year:!p.journal?'JIF 无期刊信息':metricMode==='not_configured'?'JIF 未配置':metricByJournal.has(journalKey(p))?'JIF 未匹配':metricBusy?'JIF 待加载':'JIF 暂不可用',metric?'lit-chips':'lit-quiet'));
      if(p.date_note)tags.append(ui('span',p.date_note,'lit-quiet'));
      if(p.citation_links?.length){
        const e=ui('span',p.citation_links.map(x=>(x.direction==='incoming'?'引用种子':'种子的参考文献')+' '+x.seed).join('；'),'lit-quiet');tags.append(e);
      }
      if(p.citation_unverified)tags.append(ui('span','只有引文登记，题录待核实','lit-quiet'));
      if(p.role_evidence)tags.append(ui('span',p.role_evidence,'lit-quiet'));
      if(p.review)tags.append(ui('span',({match:'审核：符合',uncertain:'审核：待复核',exclude:'审核：排除'}[p.review.status]||'未审核')+' · '+p.review.reason,'lit-chips'));
      if(params?.language==='en'||view==='cite'&&citeContext?.criteria?.language==='en'){
        if(p.publication_language==='english')tags.append(ui('span','英文 · 题录标注','lit-quiet'));
        if(p.publication_language==='inferred_english')tags.append(ui('span','英文 · 题录推断','lit-quiet'));
      }
      if(p.missing_terms?.length)tags.append(ui('span','题录未确认：'+p.missing_terms.join('、'),'lit-quiet'));
      body.append(tags);
      if(p.matched_title_terms?.length||p.matched_abstract_terms?.length){
        const ev=ui('details');ev.append(ui('summary','查看命中依据'));
        if(p.matched_title_terms?.length)ev.append(ui('p','题名：'+p.matched_title_terms.join('、')));
        if(p.matched_abstract_terms?.length)ev.append(ui('p','摘要：'+p.matched_abstract_terms.join('、')));
        ev.append(ui('p','按题录词语匹配，未核验全文。','lit-note'));body.append(ev);
      }
      const ds=ui('div','','lit-status'), state=p._;
      ds.textContent=state?.status==='pending'?'正在查找开放 PDF…':state?statusText[state.status]||'下载未完成':'';
      if(state?.local_path){ds.dataset.done='true';ds.append(' · '+state.local_path);}
      for(const url of (state?.oa_landing_pages||[]).filter(safeLink).slice(0,1)) ds.append(' · ',anchor('开放页面 ↗',url));
      body.append(ds);
      const abstract=p.abstract || p.search_snippet;
      if(abstract){const d=ui('details');d.append(ui('summary',p.abstract?'展开摘要':'搜索摘要片段'),ui('p',abstract));body.append(d);}
      const btn=button(state?.status==='downloaded'?'已下载':'下载 PDF');
      btn.disabled=!p.doi||busy||working||state?.status==='downloaded';
      if(!p.doi)btn.title='该条目没有核实的 DOI';
      btn.addEventListener('click',()=>runDownload([i]));
      const actions=ui('div','','lit-row-actions');
      actions.append(btn);
      if(p.doi){
        const cite=button('查引文','lit-small');cite.title='用该论文 DOI 查参考文献和被引';cite.disabled=busy||working||chatBusy;
        cite.addEventListener('click',()=>void runCitations([p.doi],params||citeContext?.criteria||{},false));actions.append(cite);
      }
      row.append(checkbox,body,actions);list.append(row);
    }
    buttons(visible);
  }
  async function call(op,params,own){
    const ctrl=new AbortController();live.add(ctrl);
    const deadlines={search:100000,citations:36000,chatplan:18000,screenModel:42000,pluginSearch:35000,jif:85000,download:48000,models:12000};
    let nativeCancel,timer,limit;
    const settled=new Promise((_,reject)=>{
      nativeCancel=()=>{ctrl.abort();reject(new DOMException('已停止。','AbortError'));};
      limit=()=>{ctrl.abort();reject(new Error('请求超时，已保留完成的结果。'));};
      if(own?.signal.aborted)return nativeCancel();
      own?.signal.addEventListener('abort',nativeCancel,{once:true});
      timer=setTimeout(limit,deadlines[op]||25000);
    });
    // Also reject on timeout even when an older transport ignores AbortSignal.
    try{return await Promise.race([Promise.resolve().then(()=>{ctrl.signal.throwIfAborted();return request(op,params,ctrl.signal);}),settled]);}
    finally{clearTimeout(timer);own?.signal.removeEventListener('abort',nativeCancel);live.delete(ctrl);}
  }
  async function fetchPages(automatic,fill=0,owner=null,fast=false){
    if(!params||busy||working)return;
    const ctrl=owner||new AbortController();instant=ctrl;busy=true;
    let round=0, error=false,phase=fast?'first':'all';const failedSources=new Set();
    const started=Date.now();
    try{
      buttons();
      do {
        if(ctrl.signal.aborted||disposed)break;
        const data=await call('search',{...params,page_state:state,phase,paused_sources:[...failedSources]},ctrl);
        if(disposed||ctrl.signal.aborted)return;
        round++;
        const more=data.papers||[];ingest(more);listJournals();state=data.next_state||{};done=!!data.search_done;
        sourceRows=data.group_status||[];scholarUrl=safeLink(data.scholar_url);renderCoverage();
        for(const x of sourceRows)if(x.status==='error'&&x.id)failedSources.add(x.id);
        error=failedSources.size>0||sourceRows.some(x=>x.status==='error'||x.status==='paused');
        if(data.scholar_setup_required)message('未发起 Google Scholar API 请求。',true);
        else message((done?(data.coverage_partial?'本轮已停止；仍有覆盖缺口。':'本轮索引已到可取末页。'):'已加载本轮第 '+round+' 批。')+' 去重后 '+entries.length+' 条'+(params.mode==='strict'?'严格命中':'候选')+'。'+(params.language==='en'?' 已过滤语言不符或无法确认的题录。':'')+(data.intent_label?' · '+data.intent_label:'')+(error?' 部分来源失败，点「继续加载来源」重试。':''),error);
        redraw();if(entries.length)void ensureMetrics();
        if(phase==='first'&&sourceRows.some(x=>x.status==='queued')){
          phase='deferred';continue;
        }
        phase='all';
        if(automatic===true&&(round>=8||Date.now()-started>=65000)&&!done&&sourceRows.some(x=>x.status==='more')){
          message('本轮连续加载已暂停，已有 '+entries.length+' 条候选。可用「继续加载来源」或追问「继续给出全部对应结果」。');break;
        }
        if(done||!sourceRows.some(x=>x.status==='more')||!automatic&&(!fill||ids().length>=fill||round>=3))break;
      } while(!disposed&&!ctrl.signal.aborted);
    }catch(e){if(!disposed)message(ctrl.signal.aborted?'已停止，保留已加载 '+entries.length+' 条。':e.message||'检索失败。',!ctrl.signal.aborted);}
    finally {busy=false;instant=null;if(!disposed){redraw();if(entries.length)void ensureMetrics();}}
  }
  async function begin(spec,lane='left',owner=null,automatic=false){
    if(busy||working)return;
    const y0=spec.start_year??Number(start.value),y1=spec.end_year??Number(end.value);
    if(y0>y1){message('起始年份不能大于截止年份。',true);return;}
    switchView(lane,true);
    params=lane==='left'?{...spec,start_year:y0,end_year:y1,scope:scope.value,mode:precision.value,
      journals:journals.value.split(/[;；]/).map(x=>x.trim()).filter(Boolean),groups:spec.groups||terms.value,exclude:spec.exclude||exclude.value}
      :{...spec,start_year:y0,end_year:y1,scope:spec.scope||aiScope.value,mode:spec.strict?'strict':'ranked',language:spec.language,minimum_relevance:true,enforce_doi_scope:true,exact_limits:spec.exact_limits||[],journals:Array.isArray(spec.journals)?spec.journals:[],groups:spec.groups||'',exclude:spec.exclude||''};
    graphPage=0;entries=[];selected=new Set();shown=0;state={};done=false;sourceRows=[];scholarUrl='';screenCoverage=null;listJournals();renderCoverage();
    if(lane==='left'){conditionTitle.textContent='条件检索 · '+(spec.query||spec.description||'').slice(0,65);conditions.open=false;}
    else {sort.value='rel';onlyHigh.checked=false;}
    list.scrollTop=0;message('正在检索…');redraw();
    await fetchPages(automatic,params.scope==='scholar'?0:pageSize,owner,true);
  }
  form.addEventListener('submit',async e=>{
    e.preventDefault();if(busy||working||chatBusy)return;
    if(!q.value.trim()&&!description.value.trim()){message('请输入检索词、DOI，或描述要找的文献。',true);return;}
    if(description.value.trim()){
      try{
        const plan=await call('description',{description:description.value.trim(),groups:terms.value,exclude:exclude.value});
        await begin({...plan,description:description.value.trim()});
      }catch(e){message(e.message||'无法识别描述。',true);}
    }else await begin({query:q.value.trim(),intent:'auto'});
  });
  function sayToolLinks(result){
    if(!result.links?.length){say('assistant',result.tool+' 没有返回可展示的题名和链接。');return;}
    say('assistant','已调用 '+result.tool+'，返回 '+result.links.length+' 条补查线索。它们不混入数据库论文清单，也未作为已核实 DOI。');
    const block=ui('div','','lit-bubble');
    for(const x of result.links){const u=safeLink(x.url);if(u){block.append(anchor(x.title,u),ui('br'));}}
    chatLog.append(block);chatLog.scrollTop=chatLog.scrollHeight;
  }
  citeSelected.addEventListener('click',()=>{
    const ids=entries.filter((p,i)=>selected.has(i)&&p.doi).sort(relevance).slice(0,2).map(p=>p.doi);
    if(ids.length)void runCitations(ids,params||citeContext?.criteria||{},false);
  });
  citeStart.addEventListener('click',()=>{
    if(!citeInput.value.trim()){message('请先填写论文 DOI。',true);return;}
    void runCitations([citeInput.value.trim()],{},false);
  });
  citeNext.addEventListener('click',()=>{if(citeContext?.next!=null)void runCitations(citeContext.seeds,citeContext.criteria,true);});
  function showCiteSources(status){
    citeSummary.replaceChildren();
    for(const s of status||[]){
      const label=s.status==='not_configured'?'未配置 OPENALEX_API_KEY':s.status==='error'?(s.error||'失败'):
        s.status==='no_metadata'?'没有登记参考文献，不能据此判断没有引用':
        '本批读取 '+s.read+(s.kind==='outgoing'?' / DOI 条目 '+s.unique_doi+'（登记参考 '+s.registered+'）':s.total==null?'':' / 上游报数 '+s.total)
        +' · 纳入 '+s.usable+(s.unverified?' · 待核实题录 '+s.unverified:'')+(s.metadata_error?' · 部分题录核验失败':'');
      const chip=ui('span',s.source+' · '+label,'lit-chips');chip.title='种子 DOI：'+s.seed;citeSummary.append(chip);
    }
  }
  async function runCitations(seeds,criteria,more=false,owner=null,keepView=false){
    if(working||busy||(!owner&&chatBusy)||!seeds.length)return null;
    const back=view, ctrl=owner||new AbortController();
    const offset=more?(citeContext?.next||0):0;
    if(!keepView)switchView('cite',true);
    instant=ctrl;working=true;buttons();
    try{
      const data=await call('citations',{dois:seeds,criteria,offset},ctrl);
      if(disposed||ctrl.signal.aborted)return null;
      const prevStatus=more?(citeContext?.status||[]):[];
      if(keepView)switchView('cite',true);
      if(!more){entries=[];selected=new Set();shown=0;graphPage=0;}
      params=null;state={};done=true;sourceRows=[];scholarUrl='';screenCoverage=null;
      const nexts=(data.status||[]).filter(x=>x.kind==='outgoing'&&x.next!=null).map(x=>x.next);
      const seen=new Map(prevStatus.map(x=>[x.seed+'|'+x.kind,x]));
      for(const s of data.status||[]){
        const k=s.seed+'|'+s.kind,old=seen.get(k);
        seen.set(k,old&&s.kind==='outgoing'?{...old,...s,read:(old.read||0)+(s.read||0),usable:(old.usable||0)+(s.usable||0),unverified:(old.unverified||0)+(s.unverified||0)}:s);
      }
      citeContext={seeds:data.seeds,criteria,next:nexts.length?Math.min(...nexts):null,status:[...seen.values()]};
      ingest(data.papers||[]);listJournals();sort.value='rel';renderCoverage();showCiteSources(citeContext.status);
      message('已累计去重 '+entries.length+' 条引文候选；仅来自已查询的关联和批次。');
      redraw();
      if(keepView)switchView(back,true);
      return {count:data.papers?.length||0,total:nexts.length>0};
    }catch(e){
      if(!keepView&&!disposed)message(ctrl.signal.aborted?'已停止，引文清单保留。':e.message||'引文补查未完成。',!ctrl.signal.aborted);
      else if(keepView&&!ctrl.signal.aborted)throw e;
      return null;
    }finally{working=false;if(instant===ctrl)instant=null;if(!disposed)buttons();}
  }
  async function runChat(){
    if(chatBusy||busy||working)return;
    const ask=chatInput.value.trim();if(!ask)return;
    const controller=new AbortController();chatController=controller;chatBusy=true;chatInput.value='';
    const pickedScope=aiScope.value, years=[aiFrom.value,aiTo.value].map(x=>x===''?null:Number(x));
    const journals=aiJournal.value.split(/[;；,，]/).map(x=>x.trim()).filter(Boolean).slice(0,15);
    const pickedTool=toolPicker.value,pickedSession=toolSession.value, withCites=citeAuto.checked;
    try{
      buttons();say('user',ask);
      const model=selectedModel(), previous=lastPlan;
      if(years.some(x=>x!=null&&(!Number.isInteger(x)||x<1665||x>2100)))throw Error('AI 年份须在 1665–2100 之间。');
      const rIntent=await call('chatIntent',{query:ask,prior:previous},controller);
      const typed=rIntent.requested||{};
      const normJournal=v=>String(v||'').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
      const pickerChanged=previous?.ui_scope!=null&&pickedScope!==previous.ui_scope;
      const badScope=pickedScope!=='all'&&typed.scope&&typed.scope!==pickedScope;
      const badYear=(typed.start_year!=null&&years[0]!=null&&typed.start_year!==years[0])||(typed.end_year!=null&&years[1]!=null&&typed.end_year!==years[1]);
      const conflicts=[...(badScope?['出版商']:[]),...(badYear?['年份']:[])];
      // A known difference is not silently overridden. Leave recognition of
      // aliases like “Nat Commun” to the backend when both have a match.
      if(journals.length&&typed.journals?.length&&!typed.journals.some(a=>journals.some(b=>{
        if(normJournal(a)===normJournal(b))return true;
        const ja=natureJournalByTerm(a),jb=natureJournalByTerm(b);return !!ja&&!!jb&&ja.name===jb.name;
      })))conflicts.push('期刊');
      if(conflicts.length){say('assistant','输入与右栏设置的'+conflicts.join('、')+'不一致。请改成同一条件后再查；未请求模型或数据库。');chatInput.value=ask;return;}
      let plan=rIntent.plan,usage,modelName,planFailed=false;
      if(rIntent.journalReset||pickerChanged&&rIntent.follow&&previous?.journals?.length&&!typed.journals?.length&&!journals.length){
        plan={...plan,journals:[]};say('assistant','已更换出版社，不再沿用上一轮的期刊限制。');
      }
      if(model&&!rIntent.follow&&!rIntent.skipModel){
        try{
        say('assistant','正在用 '+model.label+' 生成检索策略…');
        const r=await call('chatplan',{...model,query:ask,prior:history.at(-1)||''},controller);
        if(!r.plan?.query?.trim())throw Error('模型没有可用的主题词。');
        plan={...r.plan,
          ...(rIntent.plan.scope?{scope:rIntent.plan.scope,selected_sources:rIntent.plan.selected_sources||[]}:{}),
          ...(rIntent.plan.start_year!=null?{start_year:rIntent.plan.start_year}:{}),
          ...(rIntent.plan.end_year!=null?{end_year:rIntent.plan.end_year}:{}),
          ...(rIntent.plan.intent==='biomass-substrate'?{intent:rIntent.plan.intent}:{}),
          ...(rIntent.plan.journals?.length?{journals:rIntent.plan.journals}:{}),
          ...(rIntent.plan.language?{language:rIntent.plan.language}:{}),
          anchors:rIntent.plan.anchors||[],exclude:rIntent.plan.exclude||'',exclude_review:!!rIntent.plan.exclude_review,exact_limits:rIntent.plan.exact_limits||[]};
        usage=r.usage;modelName=r.model;
        if(r.plan.model_strategy==='supplement')say('assistant','保留原主题作为主检索式；模型建议只用于另外补查。');
        if(r.plan.guarded)say('assistant','模型策略漏掉了输入中的化学式，已补回检索词。');
        }catch(e){
          controller.signal.throwIfAborted();planFailed=true;plan=rIntent.plan;
          say('assistant','模型未及时返回有效策略；用规则继续检索，不因模型失败丢掉这次查询。');
        }
      }
      const requestedLanguage=plan?.language==='en'||plan?.language==='all'?plan.language:null;
      if(requestedLanguage&&(!rIntent.follow||requestedLanguage!==previous?.language))aiEnglish.checked=requestedLanguage==='en';
      if(!plan?.query?.trim()){say('assistant','已保留语言设置。请先给出研究主题或 DOI；不会拿语言要求去搜论文。');return;}
      const pinned=pickedScope!=='all'||rIntent.follow&&previous?.ui_scope&&pickedScope!==previous.ui_scope;
      const actualScope=pinned?pickedScope:plan.scope||pickedScope;
      const conflict=pinned&&plan.scope&&plan.scope!==actualScope;
      plan={...plan,ui_scope:pickedScope,language:aiEnglish.checked?'en':'all',strict:aiStrict.checked,
        start_year:years[0]??plan.start_year??(actualScope==='springer'?2015:2020),end_year:years[1]??plan.end_year??new Date().getFullYear(),
        scope:actualScope,selected_sources:pinned?[]:plan.selected_sources||[],journals:journals.length?journals:plan.journals||[],
        exact_limits:[...new Set([...(plan.exact_limits||[]),...(typed.start_year!=null||years[0]!=null?['start_year']:[]),...(typed.end_year!=null||years[1]!=null?['end_year']:[])])]};
      if(conflict&&!rIntent.follow){say('assistant','描述中的出版商与右栏选择冲突。请先使两处一致；我没有发出检索请求。');chatInput.value=ask;return;}
      if(plan.start_year>plan.end_year){say('assistant','起始年份晚于截止年份，请改一下条件。');return;}
      history.push(ask);if(history.length>3)history.shift();
      const tokens=usage&&usage.inputTokens!=null&&usage.outputTokens!=null?tokenMessage(usage):modelName||planFailed?'':' · 0 模型 Token';
      const label=plan.selected_sources?.length?plan.selected_sources.map(id=>[...scope.options].find(o=>o.value===id)?.textContent||id).join(' + '):[...aiScope.options].find(o=>o.value===plan.scope)?.textContent||plan.scope;
      const canContinue=rIntent.continueOnly&&previous&&['query','scope','start_year','end_year','language','strict','exclude','exclude_review'].every(k=>previous[k]===plan[k])&&['journals','selected_sources'].every(k=>JSON.stringify(previous[k]||[])===JSON.stringify(plan[k]||[]));
      say('assistant',(canContinue?'沿用上一轮条件':modelName||'规则检索')+tokens+'\n查询：'+plan.query+'\n范围：'+label+' · '+plan.start_year+'–'+plan.end_year+(plan.journals.length?' · 期刊 '+plan.journals.join('、'):'')+(plan.language==='en'?' · 仅英文':' · 不限语言')+(plan.strict?' · 严格匹配':'')+(plan.exclude_review?' · 不含综述':'')+(plan.variants?.length?'\n拟补检：'+plan.variants.join('；'):''));
      const oldAI=view==='ai'?{params,entries,done}:snapshots.ai;
      const hasCursor=!!(oldAI?.params&&previous&&oldAI.params.query===previous.query&&oldAI.params.scope===previous.scope&&JSON.stringify(oldAI.params.selected_sources||[])===JSON.stringify(previous.selected_sources||[]));
      lastPlan=plan;
      if(canContinue&&hasCursor){
        switchView('ai',true);
        if(!done)await fetchPages(!!rIntent.all,pageSize,controller);
      }else await begin({...plan,description:ask},'ai',controller,!!rIntent.all);
      controller.signal.throwIfAborted();
      if(entries.length&&model&&!planFailed&&!rIntent.skipModel&&reviewMode.value==='review'&&!canContinue){
        const pending=entries.slice().sort(relevance).slice(0,50).filter(x=>!x.review||x.review.unreviewed);
        let reviewed=0;
        for(let i=0;i<pending.length;i+=12){
          try{
            const r=await reviewBatch(pending.slice(i,i+12),ask,model,controller);
            reviewed+=r.items.filter(x=>!x.unreviewed).length;redraw();
          }catch(e){controller.signal.throwIfAborted();say('assistant','模型复核有批次未完成。数据库候选和已复核结果仍保留。');break;}
        }
        if(reviewed)say('assistant','本轮模型复核 '+reviewed+' 条；未复核的候选仍可查看。');
      }
      say('assistant',entries.length?'已加载 '+entries.length+' 条候选，默认按相关性排序，每页 50 篇，不限制总篇数。'+(done?(sourceRows.some(x=>x.end_reason)?'部分来源受限，见覆盖状态。':'本轮索引已到可取末页。'):'还有来源未查完，可继续加载。'):sourceRows.length&&sourceRows.every(x=>['error','paused','not_configured'].includes(x.status))?'没有来源成功回传，不是论文不存在。请查看来源状态。':'当前 0 篇满足主题、语言和筛选条件。若来源还未到末页，可继续加载；不会补入不相关论文。');
      if(withCites&&!canContinue){
        const seeds=entries.filter(p=>p.doi&&['exact_doi','high'].includes(p.confidence)).sort(relevance).slice(0,2).map(p=>p.doi);
        if(seeds.length){
          try{
            const x=await runCitations(seeds,plan,false,controller,true);
            if(x)say('assistant','引文补查返回 '+x.count+' 条独立候选，见「引文补查结果」。'+(x.total?'可继续读取参考文献。':''));
          }catch(e){controller.signal.throwIfAborted();say('assistant','引文补查未完成，原检索结果仍保留。');}
        }
      }
      if(pickedTool){
        try{
          const result=await call('pluginSearch',{tool:pickedTool,session_id:pickedSession,query:plan.query},controller);
          sayToolLinks(result);
        }catch(e){controller.signal.throwIfAborted();say('assistant',e.message||'补查插件未能完成。');}
      }
    }catch(e){
      say('assistant',controller.signal.aborted?'已停止，保留已加载的结果。':e.message||'没有完成检索，可重试。');
      if(!chatInput.value.trim()&&!controller.signal.aborted)chatInput.value=ask;
    }finally{
      if(chatController===controller)chatController=null;
      chatBusy=false;buttons();
    }
  }
  function tokenMessage(u){return u?.inputTokens!=null&&u?.outputTokens!=null?' · 输入 '+u.inputTokens+' / 输出 '+u.outputTokens+' Token':'';}
  async function reviewBatch(items,criteria,model,ctrl){
    const papers=items.map((p,i)=>({id:String(i),title:p.title,abstract:p.abstract,year:p.year,journal:p.journal,publisher:p.publisher}));
    const result=await call(model?'screenModel':'screenRules',{criteria,papers,provider:model?.provider,model:model?.model},ctrl);
    for(const value of result.items||[]){
      const index=Number(value.id);
      if(Number.isInteger(index)&&items[index])items[index].review={status:value.status,reason:value.reason,unreviewed:!!value.unreviewed};
    }
    return result;
  }
  async function runScreen(){
    if(chatBusy||busy||working)return;
    const ask=chatInput.value.trim(), original=leftSnapshot();
    if(!ask||!original.entries.length){say('assistant','请先在左栏检索并加载候选，再输入筛选条件。');return;}
    const model=selectedModel(), saved=original.entries.map(p=>({...p,review:{status:'uncertain',reason:'尚未审核',unreviewed:true}}));
    chatInput.value='';say('user',ask);
    say('assistant','开始筛选左栏已加载 '+saved.length+' 条。不重新查询其他论文，原始清单保留。'+(model?'将由 '+model.label+' 分批审核。':'使用规则审核，0 模型 Token。'));
    switchView('screen',true);
    entries=saved;selected=new Set();params=null;state={};done=true;shown=0;sourceRows=[];scholarUrl='';sort.value='rel';screenedStatus.value='kept';
    screenCoverage={total:saved.length,reviewed:0,sourceDone:original.done};
    const ctrl=new AbortController();instant=ctrl;working=true;chatBusy=true;renderCoverage();listJournals();redraw();
    let aiIn=0,aiOut=0,knownUsage=true,failed=false;
    try{
      for(let i=0;i<saved.length;i+=12){
        if(ctrl.signal.aborted||disposed)break;
        const batch=saved.slice(i,i+12);
        try{
          const r=await reviewBatch(batch,ask,model,ctrl);
          if(model){if(r.usage?.inputTokens!=null&&r.usage?.outputTokens!=null){aiIn+=r.usage.inputTokens;aiOut+=r.usage.outputTokens;}else knownUsage=false;}
        }catch(e){
          if(ctrl.signal.aborted)break;
          failed=true;
          for(const p of batch)p.review={status:'uncertain',reason:'此批审核未完成',unreviewed:true};
          // Retain the whole remaining tail instead of spending more on a failing route.
          break;
        }
        screenCoverage.reviewed=saved.filter(x=>x.review&&!x.review.unreviewed).length;
        renderCoverage();redraw();
      }
      const yes=saved.filter(x=>x.review?.status==='match').length,no=saved.filter(x=>x.review?.status==='exclude').length;
      const remaining=saved.length-yes-no;
      say('assistant','筛选结果：符合 '+yes+'，待复核或未审核 '+remaining+'，排除 '+no+'。已审核 '+screenCoverage.reviewed+' / '+saved.length+' 条。'+(failed?' 部分审核未完成。':'')+(model&&knownUsage?tokenMessage({inputTokens:aiIn,outputTokens:aiOut}):''));
    }finally{instant=null;working=false;chatBusy=false;renderCoverage();redraw();}
  }
  stop.addEventListener('click',()=>{instant?.abort();message('已停止，保留已加载 '+entries.length+' 条。');});
  all.addEventListener('click',()=>{
    const visible=ids();
    if(visible.every(({i})=>selected.has(i)))for(const {i} of visible)selected.delete(i);
    else for(const {i} of visible)selected.add(i);
    redraw();
  });
  async function runDownload(ids){
    if(busy||working)return;
    const eligible=ids.filter(i=>entries[i]?.doi&&entries[i]._?.status!=='downloaded');
    const queued=eligible.slice(0,10);
    if(!queued.length)return;
    working=true;let ok=0;
    try{
      for(const [ix,i] of queued.entries()){
        if(disposed)break;
        entries[i]._={status:'pending'};message('正在下载 '+(ix+1)+' / '+queued.length+' …');redraw();
        try{entries[i]._=await call('download',{doi:entries[i].doi});if(entries[i]._.status==='downloaded')ok++;}
        catch {entries[i]._={status:'pdf_download_failed'};}
      }
      message('本次成功下载 '+ok+' / '+queued.length+' 篇。'+(eligible.length>10?'每次最多处理 10 篇，请另选剩余条目。':'')+' 未下载的条目保留链接。');
    }finally{working=false;if(!disposed)redraw();}
  }
  batch.addEventListener('click',()=>runDownload([...selected]));
  excel.addEventListener('click',async()=>{
    if(busy||working)return;working=true;buttons();
    try{
      const fields=['title','doi','year','journal','publisher','authors','sources','article_url'];
      const rows=(selected.size?entries.filter((_,i)=>selected.has(i)):ids().map(x=>x.p)).sort(compare).map(p=>{
        const o={};for(const k of fields)o[k]=p[k]??'';
        const metric=jifOf(p);return {...o,jif:metric?.value??'',jif_year:metric?.year??'',jif_source:metric?.source??'',download_status:p._?.status||'not_attempted',local_path:p._?.local_path||'',version:p._?.version||'',license:p._?.license||'',
          notes:(p.review?('审核 '+p.review.status+'：'+p.review.reason+'；'):'')+({high:'高相关',related:'相关候选',unverified:'待核实',exact_doi:'DOI 精确命中'}[p.confidence]||'')+(p.missing_terms?.length?'；题录未确认：'+p.missing_terms.join('、'):'')};
      });
      if(!rows.length){message('没有可导出的条目。',true);return;}
      let saved=0;const paths=[];
      for(let i=0;i<rows.length;i+=150){
        const batch=rows.slice(i,i+150);
        const result=await call('export',{papers:batch,name:rows.length>150?'Literature_part_'+(i/150+1):'Literature'});
        paths.push(result.local_path);saved+=result.rows;
        message('已导出 '+saved+' / '+rows.length+' 条 · '+paths.length+' 个 Excel 文件。最近文件：'+paths.at(-1));
      }
    }catch(e){message(e.message||'导出失败。',true);}finally{working=false;if(!disposed)buttons();}
  });
  renderCoverage();redraw();void ensureMetrics();
  const gcStyle=ui('style',LIT_GRAPH_CSS+'.lit-route-row{display:block;color:var(--ink);width:100%;font-size:12px}.lit-route-row a{color:var(--accent)}.lit-row-actions{display:grid;gap:5px;justify-items:end;align-self:start}.lit-audit-item{padding:6px 0;border-bottom:1px solid var(--line);overflow-wrap:anywhere}');root.append(gcStyle);
  return ()=>{disposed=true;graphDispose?.();chatController?.abort();instant?.abort();for(const c of live)c.abort();root.remove();};
}
