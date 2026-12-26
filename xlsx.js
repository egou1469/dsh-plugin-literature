// Minimal standards-based XLSX writer. All result fields are literal strings.
const table=Uint32Array.from({length:256},(_,i)=>{
  for(let j=0;j<8;j++)i=i&1?0xedb88320^(i>>>1):i>>>1;
  return i>>>0;
});
function checksum(bytes){let n=0xffffffff;for(const b of bytes)n=table[(n^b)&255]^(n>>>8);return (n^0xffffffff)>>>0;}
function zip(files) {
  const out=[], directory=[];let pos=0;
  for(const [path,text] of Object.entries(files)) {
    const name=Buffer.from(path), bytes=Buffer.from(text), crc=checksum(bytes.length?bytes:Buffer.alloc(0));
    const a=Buffer.alloc(30), c=Buffer.alloc(46);
    a.writeUInt32LE(0x04034b50);a.writeUInt16LE(20,4);a.writeUInt16LE(33,12);a.writeUInt32LE(crc,14);
    a.writeUInt32LE(bytes.length,18);a.writeUInt32LE(bytes.length,22);a.writeUInt16LE(name.length,26);
    c.writeUInt32LE(0x02014b50);c.writeUInt16LE(20,4);c.writeUInt16LE(20,6);c.writeUInt16LE(33,14);c.writeUInt32LE(crc,16);
    c.writeUInt32LE(bytes.length,20);c.writeUInt32LE(bytes.length,24);c.writeUInt16LE(name.length,28);c.writeUInt32LE(pos,42);
    out.push(a,name,bytes);directory.push(c,name);pos+=a.length+name.length+bytes.length;
  }
  const end=Buffer.alloc(22), n=directory.length/2;
  end.writeUInt32LE(0x06054b50);end.writeUInt16LE(n,8);end.writeUInt16LE(n,10);
  end.writeUInt32LE(directory.reduce((s,b)=>s+b.length,0),12);end.writeUInt32LE(pos,16);
  return Buffer.concat([...out,...directory,end]);
}
const esc = x => String(x??'').slice(0,12000).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\ufffe\uffff]/g,'')
  .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const schema='http://schemas.openxmlformats.org';
const main=schema+'/spreadsheetml/2006/main';
const doc=schema+'/officeDocument/2006/relationships';
const rel=schema+'/package/2006/relationships';
const xml=s=>'<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'+s;
export function makeXlsx(rows) {
  const rws=rows.map((row,i)=>'<row r="'+(i+1)+'">'+row.map((s,j)=>
    '<c r="'+String.fromCharCode(65+j)+(i+1)+'" t="inlineStr"><is><t xml:space="preserve">'+esc(s)+'</t></is></c>').join('')+'</row>').join('');
  return zip({
    '[Content_Types].xml':xml('<Types xmlns="'+schema+'/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>'),
    '_rels/.rels':xml('<Relationships xmlns="'+rel+'"><Relationship Id="rId1" Type="'+doc+'/officeDocument" Target="xl/workbook.xml"/></Relationships>'),
    'xl/workbook.xml':xml('<workbook xmlns="'+main+'" xmlns:r="'+doc+'"><sheets><sheet name="Literature" sheetId="1" r:id="rId1"/></sheets></workbook>'),
    'xl/_rels/workbook.xml.rels':xml('<Relationships xmlns="'+rel+'"><Relationship Id="rId1" Type="'+doc+'/worksheet" Target="worksheets/sheet1.xml"/></Relationships>'),
    'xl/worksheets/sheet1.xml':xml('<worksheet xmlns="'+main+'"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols><col min="1" max="1" width="62" customWidth="1"/><col min="2" max="16" width="25" customWidth="1"/></cols><sheetData>'+rws+'</sheetData><autoFilter ref="A1:P'+rows.length+'"/></worksheet>')
  });
}
