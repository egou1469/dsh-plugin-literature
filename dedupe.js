const litReconcileText=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const litConfidence=Object.freeze({exact_doi:4,high:3,related:2,unverified:1});
export function litRank(a,b){
  return (litConfidence[b.confidence]||0)-(litConfidence[a.confidence]||0)||(b.score||0)-(a.score||0)||(b.year||0)-(a.year||0)
    ||(b.sources?.length||0)-(a.sources?.length||0)
    ||String(a.doi||a.title||'').localeCompare(String(b.doi||b.title||''));
}
const litEvidenceKey=p=>{
  const title=litReconcileText(p.title),author=litReconcileText(p.authors?.[0]),journal=litReconcileText(p.journal);
  return title.length>=8&&p.year&&author&&journal?JSON.stringify([title,p.year,author,journal]):'';
};
const litRecordId=p=>p.doi?'doi:'+p.doi.toLowerCase():p.record_id?'db:'+p.record_id:'';
const litDedupeState=new WeakMap();
export function litReconcile(rows, incoming){
  let im=litDedupeState.get(rows);
  if(!im||im.size!==rows.length){
    im={exact:new Map(),evidence:new Map(),size:rows.length};
    rows.forEach((p,i)=>index(p,i));
    litDedupeState.set(rows,im);
  }
  function index(p,i){
    const id=litRecordId(p), k=litEvidenceKey(p);
    if(id)im.exact.set(id,i);
    if(k){
      const ix=im.evidence.get(k);
      if(ix===undefined)im.evidence.set(k,i);
      else if(ix!==i)im.evidence.set(k,-1);
    }
  }
  for(const p of incoming){
    if(!p?.title)continue;
    const id=litRecordId(p),k=litEvidenceKey(p);
    let i=id?im.exact.get(id):undefined;
    if(i===undefined&&k){
      const hit=im.evidence.get(k);
      if(hit>=0&&(!rows[hit].doi||!p.doi))i=hit;
    }
    if(i===undefined){index(p,rows.length);rows.push({...p});continue;}
    const old=rows[i], win=litRank(old,p)<=0?old:p,other=win===old?p:old;
    const doi=win.doi||other.doi;
    const next={...other,...win,doi,abstract:win.abstract||other.abstract, journal:win.journal||other.journal,
      authors:win.authors?.length?win.authors:other.authors,article_url:doi?(old.doi?old.article_url:p.article_url)||win.article_url:win.article_url||other.article_url,
      sources:[...new Set([...(old.sources||[]),...(p.sources||[])])],
      issn:[...new Set([...(old.issn||[]),...(p.issn||[])])]};
    if(old.citation_links||p.citation_links){
      const unique=new Map([...old.citation_links||[],...p.citation_links||[]].map(x=>[[x.seed,x.direction,x.provider].join('|'),x]));
      next.citation_links=[...unique.values()];
    }
    if(old._)next._=old._;
    if(old.review)next.review=old.review;
    rows[i]=next;index(next,i);
    if(id)im.exact.set(id,i);
  }
  im.size=rows.length;
  return rows;
}
