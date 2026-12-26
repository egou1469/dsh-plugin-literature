// Targeted supplement, not a claim to cover every Springer Nature journal.
// Names and ISSNs are based on the publisher's journal-information pages / KBART.
const rows=[
 ['Nature Communications',['2041-1723'],['nature communications','nat commun','ncomms','自然通讯','自然·通讯']],
 ['Nature Energy',['2058-7546'],['nature energy','nat energy','nenergy','自然能源']],
 ['Nature Catalysis',['2520-1158'],['nature catalysis','nat catal','natcatal','自然催化']],
 ['Nature Chemistry',['1755-4330','1755-4349'],['nature chemistry','nat chem','nchem','自然化学']],
 ['Nature Materials',['1476-1122','1476-4660'],['nature materials','nat mater','nmat','自然材料']],
 ['Nature Water',['2731-6084'],['nature water','nat water','自然水科学']],
 ['Nature Synthesis',['2731-0582'],['nature synthesis','nat synth','natsynth','自然合成']],
 ['Communications Chemistry',['2399-3669'],['communications chemistry','commun chem','commschem','通讯化学']],
 ['Scientific Reports',['2045-2322'],['scientific reports','sci rep','srep','科学报告']],
 ['Nature',['0028-0836','1476-4687'],['nature','自然']]
];
const norm=x=>String(x??'').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const issn=x=>/^[0-9]{4}-?[0-9]{3}[0-9Xx]$/.test(String(x||'').trim())?String(x).trim().toUpperCase().replace('-',''):'';
const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
export function natureJournalByTerm(term){
  const t=norm(term),id=issn(term);
  const row=rows.find(([n,ids,aliases])=>t===norm(n)||id&&ids.some(x=>issn(x)===id)||aliases.some(x=>norm(x)===t));
  return row?{name:row[0],ids:row[1]}:null;
}
export function natureJournalIntent(text){
  let cleaned=String(text||'').normalize('NFKC').replace(/\bnature\s*(?:portfolio|旗下|系列|主刊\s*(?:及其|和|与|及)\s*子刊|(?:及其|和|与|及)\s*子刊)/gi,' ');const names=[];
  for(const [name,ids,aliases] of rows){
    if(name==='Nature'){
      const re=/[《「"'“]Nature[》」"'”]|(?:发表(?:于|在)|刊登(?:于|在)|仅限|只看)\s*(?:期刊)?\s*Nature\b(?!\s+[A-Za-z])|\b(?:published in|journal)\s+Nature\b(?!\s+[A-Za-z])|\bNature\s*(?:主刊|期刊)/gi;
      if(re.test(cleaned)){names.push(name);cleaned=cleaned.replace(re,' ');}
      continue;
    }
    const hits=[...aliases,...ids].sort((a,b)=>b.length-a.length);
    for(const x of hits){
      const phrase=esc(x).replace(/\s+/g,'[\\s.·]+');
      const re=/^[\x00-\x7F]+$/.test(x)?new RegExp('(?<![A-Za-z0-9])'+phrase+'(?![A-Za-z0-9])','gi'):new RegExp(phrase,'gi');
      if(re.test(cleaned)){if(!names.includes(name))names.push(name);cleaned=cleaned.replace(re,' ');}
    }
  }
  return {names,cleaned:cleaned.trim().replace(/\s+/g,' ')};
}
export function natureJournalScope(terms=[]){
  const picked=terms.length?terms.map(natureJournalByTerm).filter(Boolean):rows.map(([name,ids])=>({name,ids}));
  return {names:[...new Set(picked.map(x=>x.name))],ids:[...new Set(picked.flatMap(x=>x.ids))]};
}
export function natureJournalMatch(row,names,ids){
  const canonical=natureJournalByTerm(row.journal);
  return names.includes(canonical?.name)||(row.issn||[]).some(x=>ids.some(y=>issn(x)===issn(y)));
}
