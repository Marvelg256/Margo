import {deflateRawSync} from 'node:zlib';

type ExportRow={course:string;offering:string;period:string;session:string;created_at:Date|string;opened_at:Date|string|null;closed_at:Date|string|null;name:string;institutional_id:string;recorded_at:Date|string|null;method:string|null;provenance:string|null;approval:string|null};

const esc=(value:string)=>value.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&apos;');
const shown=(value:Date|string|null|undefined)=>value==null?'—':value instanceof Date?value.toISOString().replace('T',' ').replace(/\.\d{3}Z$/,' UTC'):String(value);
const col=(index:number)=>{let n=index+1,out='';while(n){const r=(n-1)%26;out=String.fromCharCode(65+r)+out;n=Math.floor((n-1)/26);}return out;};
const cell=(ref:string,value:unknown,style=0)=>`<c r="${ref}" t="inlineStr" s="${style}"><is><t xml:space="preserve">${esc(String(value??''))}</t></is></c>`;

function crc32(data:Buffer){let crc=0xffffffff;for(const byte of data){crc^=byte;for(let bit=0;bit<8;bit++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);}return (crc^0xffffffff)>>>0;}
function zip(files:Array<[string,string]>){
 const local:Buffer[]=[],central:Buffer[]=[];let offset=0;
 for(const [name,content] of files){const filename=Buffer.from(name),raw=Buffer.from(content,'utf8'),compressed=deflateRawSync(raw),crc=crc32(raw),head=Buffer.alloc(30);
  head.writeUInt32LE(0x04034b50,0);head.writeUInt16LE(20,4);head.writeUInt16LE(0,6);head.writeUInt16LE(8,8);head.writeUInt16LE(0,10);head.writeUInt16LE(0,12);head.writeUInt32LE(crc,14);head.writeUInt32LE(compressed.length,18);head.writeUInt32LE(raw.length,22);head.writeUInt16LE(filename.length,26);head.writeUInt16LE(0,28);
  local.push(head,filename,compressed);
  const dir=Buffer.alloc(46);dir.writeUInt32LE(0x02014b50,0);dir.writeUInt16LE(20,4);dir.writeUInt16LE(20,6);dir.writeUInt16LE(0,8);dir.writeUInt16LE(8,10);dir.writeUInt16LE(0,12);dir.writeUInt16LE(0,14);dir.writeUInt32LE(crc,16);dir.writeUInt32LE(compressed.length,20);dir.writeUInt32LE(raw.length,24);dir.writeUInt16LE(filename.length,28);dir.writeUInt16LE(0,30);dir.writeUInt16LE(0,32);dir.writeUInt16LE(0,34);dir.writeUInt16LE(0,36);dir.writeUInt32LE(0,38);dir.writeUInt32LE(offset,42);
  central.push(dir,filename);offset+=head.length+filename.length+compressed.length;
 }
 const directory=Buffer.concat(central),end=Buffer.alloc(22);end.writeUInt32LE(0x06054b50,0);end.writeUInt16LE(0,4);end.writeUInt16LE(0,6);end.writeUInt16LE(files.length,8);end.writeUInt16LE(files.length,10);end.writeUInt32LE(directory.length,12);end.writeUInt32LE(offset,16);end.writeUInt16LE(0,20);
 return Buffer.concat([...local,directory,end]);
}

export function attendanceWorkbook(rows:ExportRow[],courseName:string,offering:string,period:string){
 const headers=['Course','Offering','Academic period','Session','Session created','Attendance opened','Attendance closed','Student','Institutional ID','Check-in status','Recorded at','Verification method','Provenance','Institutional approval'];
 const fields:Array<keyof ExportRow| 'status'>=['course','offering','period','session','created_at','opened_at','closed_at','name','institutional_id','status','recorded_at','method','provenance','approval'];
 const title=cell('A1','MARGO · Attendance register',1),subtitle=cell('A2',`${courseName} · ${offering} · ${period} · ${rows.length} eligible record${rows.length===1?'':'s'} · Times shown in UTC`,2);
 const xmlRows:string[]=[];
 xmlRows.push(`<row r="1" ht="32" customHeight="1">${title}</row>`);
 xmlRows.push(`<row r="2" ht="24" customHeight="1">${subtitle}</row>`);
 xmlRows.push('<row r="3"/>');
 xmlRows.push(`<row r="4" ht="30" customHeight="1">${headers.map((v,i)=>cell(`${col(i)}4`,v,3)).join('')}</row>`);
 rows.forEach((row,index)=>{
  const n=index+5;
  const values=fields.map(key=>key==='status'?(row.recorded_at?'Check-in recorded':'No check-in · unconfirmed'):shown(row[key] as Date|string|null));
  xmlRows.push(`<row r="${n}" ht="24" customHeight="1">${values.map((value,i)=>cell(`${col(i)}${n}`,value,i===9?(row.recorded_at?4:5):0)).join('')}</row>`);
 });
 const last=Math.max(4,rows.length+4),widths=[25,20,20,32,23,23,23,26,22,28,24,23,20,30];
 const cols=widths.map((width,i)=>`<col min="${i+1}" max="${i+1}" width="${width}" customWidth="1"/>`).join('');
 const sheet=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><dimension ref="A1:N${last}"/><sheetViews><sheetView workbookViewId="0"><pane xSplit="4" ySplit="4" topLeftCell="E5" activePane="bottomRight" state="frozen"/><selection pane="bottomRight" activeCell="E5" sqref="E5"/></sheetView></sheetViews><sheetFormatPr defaultRowHeight="20"/><cols>${cols}</cols><sheetData>${xmlRows.join('')}</sheetData><autoFilter ref="A4:N${last}"/><mergeCells count="2"><mergeCell ref="A1:N1"/><mergeCell ref="A2:N2"/></mergeCells><printOptions horizontalCentered="0"/><pageMargins left="0.3" right="0.3" top="0.5" bottom="0.5" header="0.2" footer="0.2"/><pageSetup orientation="landscape" fitToWidth="1" fitToHeight="0"/></worksheet>`;
 const styles=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="4"><font><sz val="11"/><name val="Aptos"/><color rgb="FF183B32"/></font><font><b/><sz val="18"/><name val="Aptos Display"/><color rgb="FFFFFFFF"/></font><font><sz val="10"/><name val="Aptos"/><color rgb="FFDCE9E1"/></font><font><b/><sz val="10"/><name val="Aptos"/><color rgb="FFFFFFFF"/></font></fonts><fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF0B3C30"/><bgColor indexed="64"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFE8F1E8"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border><left style="thin"><color rgb="FFDCE5DD"/></left><right style="thin"><color rgb="FFDCE5DD"/></right><top style="thin"><color rgb="FFDCE5DD"/></top><bottom style="thin"><color rgb="FFDCE5DD"/></bottom><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="6"><xf numFmtId="0" fontId="0" fillId="0" borderId="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf><xf numFmtId="0" fontId="1" fillId="2" borderId="0" applyAlignment="1"><alignment vertical="center"/></xf><xf numFmtId="0" fontId="2" fillId="2" borderId="0" applyAlignment="1"><alignment vertical="center"/></xf><xf numFmtId="0" fontId="3" fillId="2" borderId="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf><xf numFmtId="0" fontId="0" fillId="3" borderId="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf><xf numFmtId="0" fontId="0" fillId="3" borderId="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
 return zip([
  ['[Content_Types].xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>'],
  ['_rels/.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
  ['xl/workbook.xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><bookViews><workbookView/></bookViews><sheets><sheet name="Attendance register" sheetId="1" r:id="rId1"/></sheets></workbook>'],
  ['xl/_rels/workbook.xml.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'],
  ['xl/styles.xml',styles],['xl/worksheets/sheet1.xml',sheet]
 ]);
}
