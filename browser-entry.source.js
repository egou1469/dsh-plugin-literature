const {createElement:h,useEffect,useRef}=require('react');
const PANEL='research-literature-workspace';
function Icon({size=20}={}){
  return h('svg',{width:size,height:size,viewBox:'0 0 24 24',fill:'none','aria-hidden':true},
    h('path',{d:'M5 3.5h10l4 4V20H5z M15 3.5V8h4 M8 11h5 M8 14h4',stroke:'currentColor',strokeWidth:1.5,strokeLinejoin:'round',strokeLinecap:'round'}),
    h('circle',{cx:16.2,cy:15.5,r:2.6,fill:'var(--dsw-alias-bg-l1,white)',stroke:'currentColor',strokeWidth:1.4}),
    h('path',{d:'m18.2 17.4 2.2 2.2',stroke:'currentColor',strokeWidth:1.4,strokeLinecap:'round'}));
}
function Page({invoke}){
  const node=useRef(null);
  useEffect(()=>node.current?mountWorkspace(node.current,invoke):undefined,[invoke]);
  return h('div',{ref:node,style:{width:'100%',height:'100%',minHeight:0,overflow:'hidden'}});
}
const inject=['slots','connection'];
function apply(ctx){
  const invoke=async(op,args,signal)=>{
    const r=await ctx.connection.rpc.call('/api','literature-workspace/'+op,args,signal);
    if(!r.ok)throw new Error(r.error?.message||'请求没有完成，请检查 Harness 连接。');
    return r.value;
  };
  ctx.effect(function*(){
    yield ctx.slots.inject('main',()=>ctx.slots.register({name:'main',key:PANEL,inject:()=>({invoke})},Page));
    yield ctx.slots.inject('sidebar.panellist',()=>ctx.slots.register({name:'sidebar.panellist',id:PANEL,order:15,label:()=> '科研文献检索'},Icon));
  });
}
