// Deterministic, local lexical graph. No external assets, network or model calls.
const litGraphStop=new Set(('the a an and of for with from by using into in on to via is are was as at under through toward towards new novel study results based photocatalysis photocatalytic photocatalyst').split(' '));
function litGraphTerms(text){
  return ((String(text||'').normalize('NFKC').toLowerCase()
    .replace(/titanium(?:\s*\(iv\))?\s+dioxide|titania|ti\s*o\s*2/g,' tio2 ')
    .replace(/lignocellulosic|lignocellulose/g,' lignocellulose ')
    .replace(/photoreforming|photocatalytic reforming/g,' photoreform ')
    .match(/[\p{L}\p{N}]{2,}/gu))||[]).map(x=>x.length>5?x.replace(/(?:ing|s)$/,''):x)
    .filter(x=>!litGraphStop.has(x)&&!/^\d+$/.test(x));
}
export function litGraphData(papers){
  const dict=new Map(), raw=papers.map(p=>{
    const bag=new Map();
    for(const [str,weight] of [[p.title,3],[p.abstract||p.search_snippet,1]]){
      for(const word of new Set(litGraphTerms(str).slice(0,220)))bag.set(word,(bag.get(word)||0)+weight);
    }
    for(const w of bag.keys())dict.set(w,(dict.get(w)||0)+1);
    return bag;
  });
  const n=raw.length, vectors=raw.map(b=>{
    const m=new Map([...b].map(([w,c])=>[w,c*(1+Math.log((1+n)/(1+dict.get(w))))]));
    const z=Math.hypot(...m.values())||1;
    return new Map([...m].map(([w,c])=>[w,c/z]));
  });
  const near=papers.map(()=>[]), edges=new Map();
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){
    let dot=0;
    for(const [word,v] of vectors[i])dot+=v*(vectors[j].get(word)||0);
    if(dot>=.16){near[i].push({j,value:dot});near[j].push({j:i,value:dot});}
  }
  for(const [i,list] of near.entries())for(const x of list.sort((a,b)=>b.value-a.value).slice(0,3)){
    const a=Math.min(i,x.j),b=Math.max(i,x.j);edges.set(a+':'+b,{a,b,value:x.value});
  }
  const hues=['#a68cff','#75a5ff','#57dcdf','#ff9fd9','#71dec0','#ffc98d'];
  const groupNames=[...dict].filter(([,c])=>c>=2&&c<n*.8).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).slice(0,5).map(([w])=>w);
  const counts=Array(hues.length).fill(0);
  const slots=raw.map(b=>{let k=5,best=0;for(const [i,w] of groupNames.entries())if((b.get(w)||0)>best){k=i;best=b.get(w);}return k;});
  const total=slots.reduce((a,x)=>(a[x]++,a),Array(hues.length).fill(0));
  const anchors=[[-92,-59,46],[66,-73,-63],[112,6,35],[49,78,58],[-79,69,-57],[-113,16,-29]];
  const nodes=papers.map((p,i)=>{
    const k=slots[i],ord=counts[k]++, rank=1-i/Math.max(n,1);
    const phase=ord*2.399963+.31*k, yy=1-2*(ord+.5)/Math.max(1,total[k]), ring=Math.sqrt(Math.max(0,1-yy*yy));
    const radius=ord===0?0:19+((ord*13)%49);
    const [x,y,z]=anchors[k], u=Math.cos(phase)*ring*radius,v=yy*radius,w=Math.sin(phase)*ring*radius;
    return {p,x:x+u*1.18,y:y+v*.92,z:z+w,color:hues[k],tag:groupNames[k]||'其他',size:2.2+3.8*rank,hub:ord===0};
  });
  return {nodes,edges:[...edges.values()],hues,groupNames};
}
const LIT_GRAPH_CSS='.lit-graph{background:#0b1024;color:#edf3ff;border:1px solid #34446d;border-radius:14px;padding:12px;margin:10px 0;overflow:hidden}.lit-graph .lit-btn{font-size:12px}.lit-graph figcaption{min-height:50px;margin:9px 0 0;color:#e3eaff;overflow-wrap:anywhere}.lit-graph a{color:#99e8ff}.lit-graph-stage{position:relative;isolation:isolate;border:1px solid #273455;border-radius:10px;background:#0d1228;overflow:hidden}.lit-graph-stage canvas{display:block;width:100%;height:clamp(275px,49vh,590px);cursor:grab;touch-action:none;outline:none}.lit-graph-stage canvas:active{cursor:grabbing}.lit-graph-stage canvas:focus-visible{outline:2px solid #9bc2ff;outline-offset:-3px}.lit-graph-kicker{position:absolute;top:11px;left:13px;color:#b6cdfa;font:600 11px system-ui;letter-spacing:.12em;pointer-events:none}.lit-graph-tip{position:absolute;bottom:10px;left:10px;max-width:94%;background:#111a34e8;color:#eef5ff;border:1px solid #536893;border-radius:7px;padding:6px 8px;font-size:12px;pointer-events:none}.lit-graph-summary{color:#bbccef;font-size:12px;margin:7px 0}.lit-graph-node-menu{width:100%;margin-top:9px;color:#f1f4fc;background:#151d3a;border:1px solid #526291;border-radius:6px;padding:5px}.lit-graph-legend{display:flex;gap:12px;flex-wrap:wrap;color:#c7d6ef;font-size:11px;padding-top:7px}.lit-graph-dot{display:inline-block;border-radius:50%;width:8px;height:8px;margin-right:5px}.lit-graph:fullscreen{margin:0;border-radius:0;overflow:auto}.lit-graph:fullscreen .lit-graph-stage canvas{height:calc(100vh - 180px);min-height:300px}';
export const LIT_VIEW_HOME={yaw:-.36,pitch:.18,zoom:1};
function litClamp(x,a,b){return Math.min(b,Math.max(a,x));}
export function litProjectPoint(p,cam,w,h){
  const cy=Math.cos(cam.yaw),sy=Math.sin(cam.yaw),cx=Math.cos(cam.pitch),sx=Math.sin(cam.pitch);
  const xx=cy*p.x+sy*p.z, zz=cy*p.z-sy*p.x;
  const yy=cx*p.y-sx*zz, depth=sx*p.y+cx*zz;
  const camera=470/Math.max(185,470-depth);
  const scale=Math.min(w/390,h/285)*cam.zoom*camera;
  return {x:w*.5+xx*scale,y:h*.49+yy*scale,depth,scale};
}
function litGlow(ctx,x,y,r,c,boost){
  const ext=r*4*(boost?1.25:1),g=ctx.createRadialGradient(x,y,0,x,y,ext);
  g.addColorStop(0,c+'f5');g.addColorStop(.18,c+'ad');g.addColorStop(.5,c+(boost?'42':'25'));g.addColorStop(1,c+'00');
  ctx.fillStyle=g;ctx.fillRect(x-ext,y-ext,2*ext,2*ext);
}
function litDrawGraph(box,records,{current,limit,page,onPage,ui,button,link,camera}){
  box.replaceChildren();
  const title=ui('strong','三维文献相关性星图');
  const help=ui('p','拖动旋转 · 滚轮缩放 · 点击星点查看论文。每个节点是一篇论文；连线表示题名和摘要的词语相似度，不是引用关系。','lit-graph-summary');
  box.append(title,help);
  const count=Math.max(1,Math.ceil(records.length/limit)),rows=records.slice(page*limit,(page+1)*limit);
  const controls=ui('div','','lit-actions'),prev=button('上一图页','lit-small'),next=button('下一图页','lit-small'),minus=button('缩小','lit-small'),plus=button('放大','lit-small'),reset=button('重置视角','lit-small');
  prev.disabled=page<=0;next.disabled=page+1>=count;prev.onclick=()=>onPage(page-1);next.onclick=()=>onPage(page+1);
  controls.append(prev,next,ui('span','图页 '+(page+1)+'/'+count+' · 当前 '+rows.length+' / 已筛选 '+records.length+' 篇','lit-graph-summary'));
  box.append(controls);
  if(!rows.length){box.append(ui('p','先检索论文，或调整筛选。'));return ()=>{};}
  if(!current)box.append(ui('p','这里只显示已加载的结果；仍有来源未查完或覆盖未核实。','lit-graph-summary'));
  const {nodes,edges,groupNames,hues}=litGraphData(rows);
  const figure=ui('figure');figure.style.margin='0';
  const stage=ui('div','','lit-graph-stage'),sensor=ui('canvas');
  sensor.tabIndex=0;sensor.setAttribute('role','img');
  sensor.setAttribute('aria-label','可旋转三维论文星图；方向键旋转，加减键缩放，Home 重置，也可通过下方列表选择论文');
  const tip=ui('div','','lit-graph-tip lit-none');
  stage.append(sensor,ui('span','3D  ·  相关性网络','lit-graph-kicker'),tip);
  const legend=ui('div','','lit-graph-legend');
  for(const [i,n] of [...groupNames,'其他主题'].entries()){
    const e=ui('span'),d=ui('i','','lit-graph-dot');
    d.style.background=i===groupNames.length?hues[5]:hues[i];e.append(d,n);legend.append(e);
  }
  const picker=ui('select','','lit-graph-node-menu');picker.setAttribute('aria-label','在星图中选择论文');
  const placeholder=ui('option','选择一篇论文…');placeholder.value='';picker.append(placeholder);
  const detail=ui('figcaption','点击星点查看论文；也可用下拉框选择。');detail.setAttribute('aria-live','polite');
  for(const [i,n] of nodes.entries()){const o=ui('option',n.p.title);o.value=String(i);picker.append(o);}
  const ctx=sensor.getContext('2d');
  let frame=0,projected=[],width=0,height=0,ratio=1,selected=-1,over=-1,active=null,disposed=false;
  let label='';
  function pick(i){
    const n=nodes[i];if(!n)return;
    selected=i;picker.value=String(i);
    detail.replaceChildren(ui('strong',n.p.title),ui('div',[n.p.journal,n.p.year,n.p.doi&&'DOI: '+n.p.doi].filter(Boolean).join(' · '),'lit-graph-summary'));
    if(n.p.sources?.length)detail.append(ui('div','来源：'+n.p.sources.join(' · '),'lit-graph-summary'));
    if(n.p.role_evidence)detail.append(ui('div',n.p.role_evidence,'lit-graph-summary'));
    const a=link('打开论文 ↗',n.p.article_url);
    if(a?.getAttribute('href'))detail.append(a);
    const near=edges.filter(e=>e.a===i||e.b===i).sort((a,b)=>b.value-a.value).slice(0,4);
    for(const e of near){
      const other=e.a===i?e.b:e.a,b=button('相近：'+nodes[other].p.title.slice(0,52),'lit-small');
      b.title='词语相似度 '+Math.round(e.value*100)+'%';b.onclick=()=>pick(other);detail.append(' ',b);
    }
    schedule();
  }
  picker.addEventListener('change',()=>{
    if(picker.value!=='')pick(Number(picker.value));
    else {selected=-1;detail.textContent='点击星点查看论文；也可用下拉框选择。';schedule();}
  });
  figure.append(stage,legend,picker,detail);box.append(figure);
  if(!ctx){stage.hidden=true;box.append(ui('p','当前窗口不支持图形绘制，可用上方的论文下拉列表。','lit-graph-summary'));return ()=>{};}
  controls.append(minus,plus,reset);
  if(document.fullscreenEnabled&&typeof box.requestFullscreen==='function'){
    const full=button('全屏','lit-small');
    full.onclick=()=>{if(document.fullscreenElement===box)void document.exitFullscreen().catch(()=>{});
      else void box.requestFullscreen().catch(()=>{});};controls.append(full);
  }
  function draw(){
    frame=0;if(disposed||!sensor.isConnected)return;
    const rect=sensor.getBoundingClientRect();if(!rect.width||!rect.height)return;
    width=rect.width;height=rect.height;ratio=Math.min(2,window.devicePixelRatio||1);
    const nx=Math.round(width*ratio),ny=Math.round(height*ratio);
    if(sensor.width!==nx||sensor.height!==ny){sensor.width=nx;sensor.height=ny;}
    ctx.setTransform(ratio,0,0,ratio,0,0);
    const bg=ctx.createRadialGradient(width*.49,height*.44,Math.min(width,height)*.034,width*.52,height*.49,Math.max(width,height)*.62);
    bg.addColorStop(0,'#1a2549');bg.addColorStop(.54,'#111a36');bg.addColorStop(1,'#090d20');
    ctx.fillStyle=bg;ctx.fillRect(0,0,width,height);
    for(let i=0;i<94;i++){
      const u=(Math.sin(i*42.127+1)*8301.271)%1,v=(Math.sin(i*11.801+2)*5439.11)%1;
      ctx.fillStyle=i%7===0?'#a4b8eb55':'#7291dc29';
      ctx.fillRect(Math.abs(u)*width,Math.abs(v)*height,i%9===0?1.4:.8,i%9===0?1.4:.8);
    }
    projected=nodes.map((n,i)=>({...litProjectPoint(n,camera,width,height),n,i}));
    for(const e of edges){
      const a=projected[e.a],b=projected[e.b],lit=selected===e.a||selected===e.b;
      const depth=litClamp(((a.depth+b.depth)*.5+150)/300,.1,1);
      ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.strokeStyle=a.n.color;
      ctx.globalAlpha=lit?.83:selected>=0?.1:(.16+e.value*.42)*(.5+depth*.55);
      ctx.lineWidth=lit?1.5:.52+e.value*.9;ctx.stroke();ctx.globalAlpha=1;
    }
    for(const p of [...projected].sort((a,b)=>a.depth-b.depth)){
      const {n,i,x,y}=p, lit=i===selected||i===over,side=litClamp((p.depth+155)/300,.08,1);
      const r=litClamp(n.size*.64*p.scale,1.5,8)+(lit?2:0);
      ctx.globalAlpha=lit?1:.48+side*.5;
      if(n.hub||lit||r>2.5)litGlow(ctx,x,y,r,n.color,n.hub||lit);
      if(n.hub||lit){
        ctx.beginPath();ctx.moveTo(x-r*2.8,y);ctx.lineTo(x+r*2.8,y);
        ctx.moveTo(x,y-r*2.8);ctx.lineTo(x,y+r*2.8);ctx.strokeStyle=n.color+'73';ctx.lineWidth=.7;ctx.stroke();
      }
      ctx.beginPath();ctx.arc(x,y,r*(lit?.72:.65),0,Math.PI*2);ctx.fillStyle=n.color;ctx.fill();
      ctx.beginPath();ctx.arc(x,y,Math.max(.65,r*.31),0,Math.PI*2);
      ctx.fillStyle=lit?'#ffffff':n.hub?'#f2f7ff':'#dce8ffbd';ctx.fill();
      ctx.globalAlpha=1;
    }
    const hubLabels=projected.filter(p=>p.n.hub&&p.n.tag!=='其他').sort((a,b)=>b.depth-a.depth);
    ctx.font='10px system-ui';ctx.textBaseline='middle';
    for(const p of hubLabels){
      const x=litClamp(p.x+9,8,width-96),y=litClamp(p.y+13,12,height-14);
      ctx.lineWidth=2.5;ctx.strokeStyle='#101830';ctx.strokeText(p.n.tag,x,y);
      ctx.fillStyle=p.n.color+'e9';ctx.fillText(p.n.tag,x,y);
    }
    const out='缩放 '+Math.round(camera.zoom*100)+'%';
    if(out!==label){label=out;reset.title=out;}
  }
  function schedule(){if(!disposed&&!frame)frame=requestAnimationFrame(draw);}
  function angle(dx,dy){
    camera.yaw=(camera.yaw+dx)%(Math.PI*2);
    camera.pitch=litClamp(camera.pitch+dy,-Math.PI/2+.06,Math.PI/2-.06);
    schedule();
  }
  function zoom(z){camera.zoom=litClamp(camera.zoom*z,.5,3.4);schedule();}
  function home(){Object.assign(camera,LIT_VIEW_HOME);changeHover(-1);schedule();}
  function hit(e){
    const rect=sensor.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top;
    let out=-1,best=Infinity,depth=-Infinity;
    for(const p of projected){
      const r=Math.max(8,p.n.size*p.scale*1.2),d=Math.hypot(p.x-x,p.y-y);
      if(d<=r&&(d<best-1.8||d<=best+1.8&&p.depth>depth)){best=d;out=p.i;depth=p.depth;}
    }
    return out;
  }
  function changeHover(i){
    if(i===over)return;over=i;
    tip.classList.toggle('lit-none',i<0);
    if(i>=0)tip.textContent=nodes[i].p.title;
    schedule();
  }
  sensor.addEventListener('pointerdown',e=>{
    if(e.button!==0||active)return;
    active={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0,moved:false};
    sensor.focus({preventScroll:true});sensor.setPointerCapture(e.pointerId);
  });
  sensor.addEventListener('pointermove',e=>{
    if(!active){if(e.pointerType!=='touch')changeHover(hit(e));return;}
    if(e.pointerId!==active.id)return;
    const dx=e.clientX-active.x,dy=e.clientY-active.y;
    active.x=e.clientX;active.y=e.clientY;active.dx+=dx;active.dy+=dy;
    if(!active.moved&&Math.hypot(active.dx,active.dy)>4){active.moved=true;angle(active.dx*.009,active.dy*.009);changeHover(-1);}
    else if(active.moved)angle(dx*.009,dy*.009);
  });
  sensor.addEventListener('pointerup',e=>{
    if(active?.id!==e.pointerId)return;
    const moved=active.moved;active=null;
    if(!moved){const i=hit(e);if(i>=0)pick(i);}
    if(e.pointerType!=='touch')changeHover(hit(e));
  });
  for(const event of ['lostpointercapture','pointercancel'])sensor.addEventListener(event,e=>{if(e.pointerId===active?.id)active=null;});
  sensor.addEventListener('pointerleave',()=>{if(!active)changeHover(-1);});
  sensor.addEventListener('wheel',e=>{
    if(e.ctrlKey||e.metaKey)return;
    e.preventDefault();
    const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?height:1);
    zoom(Math.exp(-litClamp(delta,-160,160)*.0025));
  },{passive:false});
  sensor.addEventListener('keydown',e=>{
    const action={ArrowLeft:()=>angle(-.14,0),ArrowRight:()=>angle(.14,0),ArrowUp:()=>angle(0,-.14),ArrowDown:()=>angle(0,.14),
      '+':()=>zoom(1.16),'=':()=>zoom(1.16),'-':()=>zoom(1/1.16),Home:home}[e.key];
    if(action){e.preventDefault();action();}
  });
  minus.onclick=()=>zoom(1/1.17);plus.onclick=()=>zoom(1.17);reset.onclick=home;
  const observer=typeof ResizeObserver==='function'?new ResizeObserver(schedule):null;
  observer?.observe(sensor);window.addEventListener('resize',schedule);schedule();
  return ()=>{disposed=true;observer?.disconnect();window.removeEventListener('resize',schedule);if(frame)cancelAnimationFrame(frame);};
}
