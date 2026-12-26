const replace=s=>String(s??'').replace(/<[^>]*>/g,' ').normalize('NFKC').trim();
const cjk=/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}\p{Script=Cyrillic}\p{Script=Arabic}\p{Script=Thai}]/gu;
const lat=/[\p{Script=Latin}]/gu;
const en=new Set('a an the of for by in into from is on with without towards toward under using and or at via through to between based induced caused enhanced impact effects study review anode materials production conversion synthesis hydrogen generation photocatalysis photocatalytic visible light driving treatment water splitting degradation clinical analysis cellular reactions oxidation solar performance'.split(' '));
const notEn=new Set('ﬁ le les une des dans aux avec pour étude sur sans du derr die der das mit und eine zur über für von nach del las los una para estudio sobre sin y de en un que entre pregi foer'.split(' ').filter(x=>!['de','en','un','que','y','le','du'].includes(x)));
const tokens=x=>replace(x).toLowerCase().match(/[\p{Script=Latin}]{1,30}/gu)||[];
const script=x=>({other:(x.match(cjk)||[]).length, latin:(x.match(lat)||[]).length});
export function publicationLanguage(row){
  const title=replace(row.title);
  const head=title.split(/[(（\/／]/,1)[0], first=script(head), whole=script(title);
  // A Japanese/Chinese/etc. main title followed by an English translation is not an English paper.
  if(first.other>=3&&first.other>first.latin*.5||whole.other>=5&&whole.other>whole.latin*.42)return 'non_english';
  const raw=String(row.language||'').trim().toLowerCase().split(/[;,/ ]+/).filter(Boolean);
  const declared=raw.filter(x=>/^(?:[a-z]{2,3}(?:-[a-z]{2,4})?|english)$/.test(x)&&!['und','mul','mis','zxx'].includes(x));
  const english=x=>/^(?:en(?:-[a-z]{2,4})?|eng|english)$/.test(x);
  if(declared.length&&!declared.every(english))return 'non_english';
  if(declared.length&&declared.every(english))return 'english';
  const abstract=replace(row.match_abstract||row.abstract).slice(0,1500),absScript=script(abstract);
  if(absScript.other>=20&&absScript.other>absScript.latin*.6)return 'non_english';
  const t=tokens(title),a=tokens(abstract);
  const tEn=new Set(t.filter(w=>en.has(w))).size,aEn=new Set(a.filter(w=>en.has(w))).size;
  const tNon=new Set(t.filter(w=>notEn.has(w))).size,aNon=new Set(a.filter(w=>notEn.has(w))).size;
  if(tNon>=2&&tNon>=tEn || aNon>=3&&aNon>aEn)return 'unknown';
  if(t.length>=4&&tEn>=2 || t.length>=3&&aEn>=5&&tEn>=1)return 'inferred_english';
  return 'unknown';
}
const directive=/只(?:要|看|查|检索|搜索|显示|保留)\s*英文(?:文献|论文|的)?|只(?:用|选)\s*英文(?:文献|论文|的)?|仅(?:限|要|看|查|检索)?\s*英文(?:文献|论文|的)?|英文(?:的|文献|论文)|不要\s*(?:其他|其它|非英文)(?:的)?\s*(?:语言|论文|文献)?|排除\s*非英文(?:论文|文献)?|\b(?:english(?:[- ]language)?\s+only|only\s+english(?:[- ]language)?(?:\s+papers)?|english[- ]language\s+(?:articles|papers))\b/gi;
const anyLang=/不限语言|所有语言|取消语言筛选|\b(?:all languages|any language)\b/gi;
export function languageIntent(value){
  const input=String(value||'');
  const allowed=/不限语言|所有语言|取消语言筛选|\b(?:all languages|any language)\b/i.test(input);
  const rem=input.replace(directive,' ').replace(anyLang,' ');
  const has=rem!==input;
  const leftover=rem.replace(/[，、；。,;:.!！?？\s]/g,'').replace(/^(?:请)?(?:的|只|要|查|看|找|文献|论文|结果|相关|筛选|一下|检索|显示|帮我|谢谢)*$/,'');
  return {language:has?(allowed?'all':'en'):null,clean:rem.trim(),only:has&&!leftover};
}
