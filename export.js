// Local-first DOCX and PDF export for Atlas Manuscript. Zero external dependencies, zero uploads.
(()=>{
const safeName=s=>(String(s||'manuscript').replace(/[\\/:*?"<>|]+/g,'-').trim()||'manuscript');
const CM_TWIP=566.9291339,CM_PT=28.3464567;
const enc=new TextEncoder();
const xEsc=s=>String(s||'').replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&apos;'}[c]));
const layoutOf=p=>window.atlasGeo?atlasGeo(p).o:{preset:'A5',w:14.8,h:21,t:2,b:2,l:2,r:1.5,hd:.8,fd:.8,header:true,footer:true,num:'center'};
const parseHtml=h=>new DOMParser().parseFromString(`<div>${h||''}</div>`,'text/html').body.firstChild;

// --- Minimal pure-JS ZIP writer (STORE + CRC-32) for OOXML .docx ---
const CRC_T=(()=>{const t=new Uint32Array(256);for(let i=0;i<256;i++){let c=i;for(let k=0;k<8;k++)c=(c&1)?(0xedb88320^(c>>>1)):(c>>>1);t[i]=c>>>0}return t})();
const crc32=u=>{let c=0xffffffff;for(let i=0;i<u.length;i++)c=CRC_T[(c^u[i])&255]^(c>>>8);return(c^0xffffffff)>>>0};
function zipFiles(files){
  const parts=[],cent=[],now=new Date();
  const dosT=((now.getHours()&31)<<11)|((now.getMinutes()&63)<<5)|((now.getSeconds()>>1)&31);
  const dosD=(((Math.max(1980,now.getFullYear())-1980)&127)<<9)|(((now.getMonth()+1)&15)<<5)|(now.getDate()&31);
  let off=0;
  for(const f of files){
    const name=enc.encode(f.name),data=f.data instanceof Uint8Array?f.data:enc.encode(f.data),crc=crc32(data);
    const lh=new Uint8Array(30+name.length),lv=new DataView(lh.buffer);
    lv.setUint32(0,0x04034b50,true);lv.setUint16(4,20,true);lv.setUint16(6,0x0800,true);lv.setUint16(8,0,true);
    lv.setUint16(10,dosT,true);lv.setUint16(12,dosD,true);lv.setUint32(14,crc,true);
    lv.setUint32(18,data.length,true);lv.setUint32(22,data.length,true);lv.setUint16(26,name.length,true);
    lh.set(name,30);parts.push(lh,data);
    const ch=new Uint8Array(46+name.length),cv=new DataView(ch.buffer);
    cv.setUint32(0,0x02014b50,true);cv.setUint16(4,20,true);cv.setUint16(6,20,true);cv.setUint16(8,0x0800,true);cv.setUint16(10,0,true);
    cv.setUint16(12,dosT,true);cv.setUint16(14,dosD,true);cv.setUint32(16,crc,true);
    cv.setUint32(20,data.length,true);cv.setUint32(24,data.length,true);cv.setUint16(28,name.length,true);
    cv.setUint32(42,off,true);ch.set(name,46);cent.push(ch);
    off+=lh.length+data.length;
  }
  const cdLen=cent.reduce((s,x)=>s+x.length,0);
  const eocd=new Uint8Array(22),ev=new DataView(eocd.buffer);
  ev.setUint32(0,0x06054b50,true);ev.setUint16(8,files.length,true);ev.setUint16(10,files.length,true);
  ev.setUint32(12,cdLen,true);ev.setUint32(16,off,true);
  return new Blob([...parts,...cent,eocd],{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'});
}

// --- Shared HTML -> Structured Document Blocks ---
const parsePt=v=>{if(!v)return 0;const m=String(v).match(/([\d.]+)\s*(pt|px)?/i);if(!m)return 0;const n=parseFloat(m[1]);return m[2]?.toLowerCase()==='px'?n*0.75:n};
const isHighlight=bg=>!!bg&&/(255,\s*224,\s*102|ffe066|232,\s*193,\s*74|e8c14a|yellow)/i.test(bg);
const normAlign=a=>{a=String(a||'').toLowerCase();return a==='justify'||a==='both'?'justify':a==='center'||a==='right'?a:'left'};
const cleanFont=f=>{if(!f)return'';return String(f).split(',')[0].replace(/['"]/g,'').trim()};
const isDividerText=t=>/^(\*\s*\*\s*\*|-{3,}|—{2,}|~{3,}|•\s*•\s*•|◇\s*◇\s*◇|\*\*\*)$/.test(String(t||'').trim());

function collectRuns(node,st,out){
  if(node.nodeType===3){
    const txt=node.nodeValue.replace(/\r/g,'');
    if(!txt)return;
    // Split on MS Word tab markers (3 EM spaces or literal tab)
    const segs=txt.split(/(\u2003{3}|\t)/);
    for(const sg of segs){
      if(!sg)continue;
      if(sg==='\u2003\u2003\u2003'||sg==='\t')out.push({tab:true,...st});
      else out.push({text:sg.replace(/\u2003/g,' '),...st});
    }
    return;
  }
  if(node.nodeType!==1)return;
  const tag=node.tagName.toLowerCase();
  if(tag==='br'){out.push({br:true});return}
  if(tag==='script'||tag==='style'||node.classList?.contains('gapf'))return;
  if(node.classList?.contains('mtab')){out.push({tab:true,...st});return}
  if(tag==='img'&&node.src){out.push({img:node.src,w:parseFloat(node.style.width)||0});return}
  const ns={...st};
  const s=node.style||{};
  if(tag==='b'||tag==='strong'||s.fontWeight==='bold'||+s.fontWeight>=600)ns.b=true;
  if(tag==='i'||tag==='em'||s.fontStyle==='italic')ns.i=true;
  if(tag==='u'||/underline/.test(s.textDecoration||''))ns.u=true;
  if(tag==='mark'||isHighlight(s.backgroundColor))ns.hl=true;
  if(s.fontSize){const pt=parsePt(s.fontSize);if(pt>=6&&pt<=72)ns.size=Math.round(pt*2)/2}
  if(s.fontFamily){const ff=cleanFont(s.fontFamily);if(ff)ns.font=ff}
  if(s.color){const cm=/^#([0-9a-f]{6})$/i.exec(s.color.trim())||/^rgb\(\s*(\d+),\s*(\d+),\s*(\d+)\s*\)$/i.exec(s.color.trim());if(cm){ns.color=cm[1].length===6?cm[1].toUpperCase():[+cm[1],+cm[2],+cm[3]].map(v=>v.toString(16).padStart(2,'0')).join('').toUpperCase()}}
  for(const ch of node.childNodes)collectRuns(ch,ns,out);
}

function parseChapterBlocks(chapter,isFirst){
  const blocks=[{type:'heading',level:1,chapterStart:!isFirst,runs:[{text:chapter.title||'Chapter',b:true}],align:'left'}];
  const root=parseHtml(chapter.html);
  const walk=el=>{
    for(const n of el.childNodes){
      if(n.nodeType===3){
        const t=n.nodeValue;
        if(t&&t.trim()){
          const r=[];collectRuns(n,{},r);
          blocks.push({type:'p',align:'left',indent:0,runs:r});
        }
        continue;
      }
      if(n.nodeType!==1)continue;
      const tag=n.tagName.toLowerCase();
      if(n.classList?.contains('gapf'))continue;
      if(tag==='hr'){
        blocks.push({type:n.classList.contains('pb')?'pagebreak':'divider'});
        continue;
      }
      if(n.classList?.contains('blankpg')){
        blocks.push({type:'blank'});
        continue;
      }
      if(/^h[1-6]$/.test(tag)){
        const r=[];collectRuns(n,{b:true},r);
        if(r.some(x=>x.text?.trim()||x.tab)){
          blocks.push({type:'heading',level:Math.min(3,+tag[1]),align:normAlign(n.style?.textAlign||n.getAttribute('align')),runs:r});
        }
        continue;
      }
      if(tag==='table'){
        const rows=[];
        n.querySelectorAll('tr').forEach(tr=>{
          const cells=[];
          tr.querySelectorAll('td,th').forEach(td=>{
            const r=[];collectRuns(td,td.tagName==='TH'?{b:true}:{},r);
            cells.push(r);
          });
          if(cells.length)rows.push(cells);
        });
        if(rows.length)blocks.push({type:'table',rows});
        continue;
      }
      if(tag==='ul'||tag==='ol'){
        let idx=1;
        for(const li of n.children){
          if(li.tagName.toLowerCase()!=='li')continue;
          const r=[{text:(tag==='ol'?`${idx++}. `:'• '),b:false}];
          collectRuns(li,{},r);
          blocks.push({type:'p',align:normAlign(li.style?.textAlign),indent:24,runs:r});
        }
        continue;
      }
      // Check nested hr.pb inside a block container
      if(n.querySelector?.('hr.pb')){
        let cur=[];
        const flush=()=>{if(cur.length){const has=cur.some(x=>x.text?.trim()||x.tab||x.img||x.br);if(has)blocks.push({type:'p',align:normAlign(n.style?.textAlign||n.getAttribute('align')),indent:parsePt(n.style?.textIndent)||0,runs:cur});cur=[]}};
        const splitRec=node=>{
          for(const c of node.childNodes){
            if(c.nodeType===1&&c.tagName.toLowerCase()==='hr'&&c.classList.contains('pb')){flush();blocks.push({type:'pagebreak'})}
            else if(c.nodeType===1&&c.querySelector?.('hr.pb'))splitRec(c);
            else collectRuns(c,{},cur);
          }
        };
        splitRec(n);flush();
        continue;
      }
      if(tag==='img'&&n.src){blocks.push({type:'p',align:'center',indent:0,runs:[{img:n.src,w:parseFloat(n.style.width)||0}]});continue}
      const r=[];collectRuns(n,{},r);
      const txt=r.map(x=>x.text||'').join('').trim();
      if(isDividerText(txt)&&r.every(x=>!x.img)){
        blocks.push({type:'divider',text:txt});
      }else if(r.some(x=>x.text||x.tab||x.img)){
        const align=normAlign(n.style?.textAlign||n.getAttribute('align'));
        const indent=parsePt(n.style?.textIndent)||0;
        blocks.push({type:'p',align,indent,runs:r});
      }else{
        blocks.push({type:'empty'});
      }
    }
  };
  walk(root);
  return blocks;
}

// --- DOCX Generator (OOXML) ---
function dataUrlBytes(src){
  const m=/^data:image\/(png|jpe?g|webp|gif);base64,(.+)$/i.exec(src||'');
  if(!m)return null;
  const bin=atob(m[2]),u=new Uint8Array(bin.length);
  for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
  const ext=m[1].toLowerCase()==='jpeg'?'jpg':m[1].toLowerCase();
  return{ext,mime:ext==='jpg'?'image/jpeg':'image/'+ext,data:u};
}
function docxRunXml(r,defSize,media){
  if(r.br)return'<w:r><w:br/></w:r>';
  if(r.tab)return'<w:r><w:tab/></w:r>';
  if(r.img){
    const info=dataUrlBytes(r.img);
    if(!info)return'';
    const id=media.length+1,rid=`rImg${id}`,name=`media/image${id}.${info.ext}`;
    media.push({rid,name:'word/'+name,rel:name,mime:info.mime,ext:info.ext,data:info.data});
    const wPx=Math.min(440,Math.max(80,r.w||320)),cx=Math.round(wPx*9525),cy=Math.round(cx*0.65);
    return`<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="${id}" name="Image ${id}"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="${id}" name="image${id}.${info.ext}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="${rid}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`;
  }
  const sz=Math.round((r.size||defSize)*2);
  const ff=xEsc(r.font||'Georgia');
  const pr=[`<w:rFonts w:ascii="${ff}" w:hAnsi="${ff}" w:cs="${ff}"/>`,`<w:sz w:val="${sz}"/>`,`<w:szCs w:val="${sz}"/>`];
  if(r.b)pr.push('<w:b/>');
  if(r.i)pr.push('<w:i/>');
  if(r.u)pr.push('<w:u w:val="single"/>');
  if(r.color)pr.push(`<w:color w:val="${r.color}"/>`);
  if(r.hl)pr.push('<w:highlight w:val="yellow"/>');
  return`<w:r><w:rPr>${pr.join('')}</w:rPr><w:t xml:space="preserve">${xEsc(r.text||'')}</w:t></w:r>`;
}

async function exportDocx(pid,chId){
  const p=await get('projects',pid),all=await chaptersOf(pid),ch=chId?all.filter(x=>x.id===chId):all;
  if(!ch.length)return alert('Belum ada chapter.');
  const fname=chId?`${safeName(p.title)} - ${safeName(ch[0].title)}`:safeName(p.title);
  const o=layoutOf(p),media=[];
  const jcMap={left:'left',center:'center',right:'right',justify:'both'};
  let bodyXml='';
  ch.forEach((c,ci)=>{
    const blocks=parseChapterBlocks(c,ci===0);
    for(const blk of blocks){
      if(blk.type==='pagebreak'){
        bodyXml+='<w:p><w:r><w:br w:type="page"/></w:r></w:p>';
      }else if(blk.type==='blank'||blk.type==='empty'){
        bodyXml+='<w:p><w:pPr><w:spacing w:after="0" w:line="360" w:lineRule="auto"/></w:pPr></w:p>';
      }else if(blk.type==='divider'){
        bodyXml+=blk.text
          ?`<w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="160" w:after="160"/></w:pPr><w:r><w:t>${xEsc(blk.text)}</w:t></w:r></w:p>`
          :'<w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="160" w:after="160"/><w:pBdr><w:bottom w:val="single" w:sz="6" w:space="4" w:color="999999"/></w:pBdr></w:pPr></w:p>';
      }else if(blk.type==='heading'){
        const lvl=blk.level||1,stName=lvl===1?'Heading1':lvl===2?'Heading2':'Heading3';
        const defSz=lvl===1?16:lvl===2?14:12;
        const pb=blk.chapterStart?'<w:pageBreakBefore/>':'';
        const runs=blk.runs.map(r=>docxRunXml(r,defSz,media)).join('');
        bodyXml+=`<w:p><w:pPr><w:pStyle w:val="${stName}"/>${pb}<w:keepNext/><w:jc w:val="${jcMap[blk.align]||'left'}"/></w:pPr>${runs}</w:p>`;
      }else if(blk.type==='table'){
        const rowsXml=blk.rows.map(row=>`<w:tr>${row.map(cell=>`<w:tc><w:p>${cell.map(r=>docxRunXml(r,11,media)).join('')}</w:p></w:tc>`).join('')}</w:tr>`).join('');
        bodyXml+=`<w:tbl><w:tblPr><w:tblW w:w="0" w:type="auto"/><w:tblBorders><w:top w:val="single" w:sz="4" w:color="888888"/><w:left w:val="single" w:sz="4" w:color="888888"/><w:bottom w:val="single" w:sz="4" w:color="888888"/><w:right w:val="single" w:sz="4" w:color="888888"/><w:insideH w:val="single" w:sz="4" w:color="888888"/><w:insideV w:val="single" w:sz="4" w:color="888888"/></w:tblBorders></w:tblPr>${rowsXml}</w:tbl>`;
      }else{
        const ind=blk.indent?`<w:ind w:firstLine="${Math.round(blk.indent*20)}"/>`:'';
        const runs=blk.runs.map(r=>docxRunXml(r,12,media)).join('');
        bodyXml+=`<w:p><w:pPr><w:jc w:val="${jcMap[blk.align]||'left'}"/><w:spacing w:after="0" w:line="360" w:lineRule="auto"/>${ind}</w:pPr>${runs}</w:p>`;
      }
    }
  });
  const W=Math.round(o.w*CM_TWIP),H=Math.round(o.h*CM_TWIP);
  const T=Math.round(o.t*CM_TWIP),B=Math.round(o.b*CM_TWIP),L=Math.round(o.l*CM_TWIP),R=Math.round(o.r*CM_TWIP);
  const HD=Math.round((o.hd??.8)*CM_TWIP),FD=Math.round((o.fd??.8)*CM_TWIP);
  const hdrRef=o.header?'<w:headerReference w:type="default" r:id="rHdr1"/>':'';
  const ftrRef=o.footer&&o.num!=='none'?'<w:footerReference w:type="default" r:id="rFtr1"/>':'';
  const sect=`<w:sectPr>${hdrRef}${ftrRef}<w:pgSz w:w="${W}" w:h="${H}"/><w:pgMar w:top="${T}" w:right="${R}" w:bottom="${B}" w:left="${L}" w:header="${HD}" w:footer="${FD}" w:gutter="0"/></w:sectPr>`;
  const docXml=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"><w:body>${bodyXml}${sect}</w:body></w:document>`;
  const stylesXml=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Georgia" w:hAnsi="Georgia" w:cs="Georgia"/><w:sz w:val="24"/><w:szCs w:val="24"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="0" w:line="360" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style><w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:pPr><w:keepNext/><w:spacing w:before="0" w:after="240"/></w:pPr><w:rPr><w:b/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr></w:style><w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:basedOn w:val="Normal"/><w:pPr><w:keepNext/><w:spacing w:before="180" w:after="120"/></w:pPr><w:rPr><w:b/><w:sz w:val="28"/><w:szCs w:val="28"/></w:rPr></w:style><w:style w:type="paragraph" w:styleId="Heading3"><w:name w:val="heading 3"/><w:basedOn w:val="Normal"/><w:pPr><w:keepNext/><w:spacing w:before="120" w:after="80"/></w:pPr><w:rPr><w:b/><w:sz w:val="24"/><w:szCs w:val="24"/></w:rPr></w:style></w:styles>`;
  const hdrXml=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:hdr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r><w:rPr><w:i/><w:color w:val="888888"/><w:sz w:val="18"/><w:szCs w:val="18"/></w:rPr><w:t>${xEsc(p.header||'')}</w:t></w:r></w:p></w:hdr>`;
  const fAlign=o.num==='left'?'left':o.num==='right'?'right':'center';
  const ftrXml=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:ftr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:p><w:pPr><w:jc w:val="${fAlign}"/></w:pPr><w:r><w:rPr><w:color w:val="888888"/><w:sz w:val="18"/><w:szCs w:val="18"/></w:rPr><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText xml:space="preserve"> PAGE </w:instrText></w:r><w:r><w:fldChar w:fldCharType="separate"/></w:r><w:r><w:t>1</w:t></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r></w:p></w:ftr>`;
  const rels=[
    '<Relationship Id="rStyles" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>',
    o.header?'<Relationship Id="rHdr1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/header" Target="header1.xml"/>':'',
    o.footer&&o.num!=='none'?'<Relationship Id="rFtr1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer1.xml"/>':'',
    ...media.map(m=>`<Relationship Id="${m.rid}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="${m.rel}"/>`)
  ].join('');
  const exts=[...new Set(media.map(m=>m.ext))];
  const ctDefaults=[
    '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>',
    '<Default Extension="xml" ContentType="application/xml"/>',
    ...exts.map(ex=>`<Default Extension="${ex}" ContentType="${ex==='jpg'?'image/jpeg':'image/'+ex}"/>`)
  ].join('');
  const files=[
    {name:'[Content_Types].xml',data:`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">${ctDefaults}<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>${o.header?'<Override PartName="/word/header1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/>':''}${o.footer&&o.num!=='none'?'<Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/>':''}</Types>`},
    {name:'_rels/.rels',data:`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rDoc" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`},
    {name:'word/_rels/document.xml.rels',data:`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${rels}</Relationships>`},
    {name:'word/styles.xml',data:stylesXml},
    {name:'word/document.xml',data:docXml},
    ...(o.header?[{name:'word/header1.xml',data:hdrXml}]:[]),
    ...(o.footer&&o.num!=='none'?[{name:'word/footer1.xml',data:ftrXml}]:[]),
    ...media.map(m=>({name:m.name,data:m.data}))
  ];
  download(fname+'.docx',zipFiles(files));
}

// --- PDF Generator (Vector PDF 1.4, WinAnsiEncoding, Built-in Times Family) ---
const WINANSI={'\u2018':0x91,'\u2019':0x92,'\u201c':0x93,'\u201d':0x94,'\u2022':0x95,'\u2013':0x96,'\u2014':0x97,'\u2026':0x85,'\u20ac':0x80,'\u00a0':0x20,'\u2003':0x20};
const pdfStr=s=>{
  let out='';
  for(const ch of String(s||'')){
    const code=WINANSI[ch]??ch.charCodeAt(0);
    const b=code>=32&&code<=255?code:0x20;
    const c=String.fromCharCode(b);
    out+=c==='\\'||c==='('||c===')'?'\\'+c:b>=127?`\\${b.toString(8).padStart(3,'0')}`:c;
  }
  return`(${out})`;
};
// Approximate character width factor for Times family (matches Noto Serif well)
const chW=(ch,b)=>{
  if(ch===' ')return .25;
  if(/[iljtfrI.,:;'`!|()\[\]]/.test(ch))return .30;
  if(/[mwMW@%]/.test(ch))return b?.86:.82;
  if(/[A-Z]/.test(ch))return b?.70:.66;
  if(/[\u201c\u201d\u2018\u2019]/.test(ch))return .38;
  if(/[\u2014]/.test(ch))return .95;
  return b?.52:.48;
};
const strW=(s,sz,b)=>{let w=0;for(const c of s)w+=chW(c,b)*sz;return w};
const fontKey=(b,i)=>b&&i?'F4':b?'F2':i?'F3':'F1';

async function exportPdf(pid,chId){
  const p=await get('projects',pid),all=await chaptersOf(pid),ch=chId?all.filter(x=>x.id===chId):all;
  if(!ch.length)return alert('Belum ada chapter.');
  const fname=chId?`${safeName(p.title)} - ${safeName(ch[0].title)}`:safeName(p.title);
  const o=layoutOf(p);
  const W=o.w*CM_PT,H=o.h*CM_PT,T=o.t*CM_PT,B=o.b*CM_PT,L=o.l*CM_PT,R=o.r*CM_PT;
  const HD=Math.max(10,(o.hd??.8)*CM_PT),FD=Math.max(10,(o.fd??.8)*CM_PT);
  const CW=Math.max(60,W-L-R),TAB_W=36;
  const pages=[];
  let cur=[];
  const newPage=()=>{cur=[];pages.push(cur);return T};
  let y=newPage();

  // Wrap rich runs into visual lines
  const wrapRuns=(runs,defSz,maxW,firstIndent)=>{
    const toks=[];
    for(const r of runs){
      if(r.br){toks.push({br:true});continue}
      if(r.tab){toks.push({tab:true,size:r.size||defSz});continue}
      if(r.img){continue}
      const txt=String(r.text||'');
      for(const part of txt.split(/(\s+)/)){
        if(!part)continue;
        toks.push({text:part,space:/^\s+$/.test(part),size:r.size||defSz,b:!!r.b,i:!!r.i,u:!!r.u,hl:!!r.hl});
      }
    }
    const lines=[];let line=[],lw=firstIndent||0,first=true;
    const pushLine=()=>{
      while(line.length&&line[line.length-1].space)line.pop();
      lines.push({toks:line,indent:first?(firstIndent||0):0,hard:false});
      line=[];lw=0;first=false;
    };
    for(const tk of toks){
      if(tk.br){pushLine();lines[lines.length-1].hard=true;continue}
      if(tk.tab){
        const nextStop=(Math.floor(lw/TAB_W)+1)*TAB_W;
        if(nextStop>maxW&&line.length)pushLine();
        else{line.push({...tk,w:nextStop-lw});lw=nextStop}
        continue;
      }
      const tw=strW(tk.text,tk.size,tk.b);
      if(tk.space&&!line.length)continue;
      if(lw+tw>maxW&&line.length&&!tk.space){
        pushLine();
      }
      line.push({...tk,w:tw});lw+=tw;
    }
    if(line.length){while(line.length&&line[line.length-1].space)line.pop();lines.push({toks:line,indent:first?(firstIndent||0):0,hard:true})}
    return lines;
  };

  const drawLine=(ln,yy,align,defSz)=>{
    const contentW=ln.toks.reduce((s,t)=>s+t.w,0);
    const avail=CW-ln.indent;
    const spaces=ln.toks.filter(t=>t.space).length;
    const justify=align==='justify'&&!ln.hard&&spaces>0&&contentW<avail;
    const extraSp=justify?(avail-contentW)/spaces:0;
    let x=L+ln.indent+(align==='center'?Math.max(0,(avail-contentW)/2):align==='right'?Math.max(0,avail-contentW):0);
    const pdfY=H-yy-defSz;
    for(const t of ln.toks){
      if(t.tab){x+=t.w;continue}
      if(t.hl&&!t.space){
        cur.push(`q 0.99 0.88 0.35 rg ${x.toFixed(1)} ${(pdfY-2).toFixed(1)} ${t.w.toFixed(1)} ${(t.size*1.2).toFixed(1)} re f Q`);
      }
      if(!t.space){
        cur.push(`BT /${fontKey(t.b,t.i)} ${t.size.toFixed(1)} Tf 0.14 0.12 0.1 rg ${x.toFixed(1)} ${pdfY.toFixed(1)} Td ${pdfStr(t.text)} Tj ET`);
        if(t.u){
          cur.push(`q 0.6 w 0.14 0.12 0.1 RG ${x.toFixed(1)} ${(pdfY-1.4).toFixed(1)} m ${(x+t.w).toFixed(1)} ${(pdfY-1.4).toFixed(1)} l S Q`);
        }
      }
      x+=t.w+(t.space?extraSp:0);
    }
  };

  ch.forEach((c,ci)=>{
    const blocks=parseChapterBlocks(c,ci===0);
    for(let bi=0;bi<blocks.length;bi++){
      const blk=blocks[bi];
      if(blk.type==='pagebreak'){y=newPage();continue}
      if(blk.type==='blank'){y=newPage();continue}
      if(blk.type==='empty'){y+=18;if(y>H-B)y=newPage();continue}
      if(blk.type==='divider'){
        if(y+22>H-B)y=newPage();
        y+=8;
        if(blk.text){
          const sz=11,tw=strW(blk.text,sz,false),x=L+(CW-tw)/2,py=H-y-sz;
          cur.push(`BT /F1 ${sz} Tf 0.45 0.4 0.35 rg ${x.toFixed(1)} ${py.toFixed(1)} Td ${pdfStr(blk.text)} Tj ET`);
        }else{
          const mid=L+CW/2,py=H-y-6;
          cur.push(`q 0.6 w 0.6 0.55 0.5 RG ${(mid-48).toFixed(1)} ${py.toFixed(1)} m ${(mid+48).toFixed(1)} ${py.toFixed(1)} l S Q`);
        }
        y+=18;continue;
      }
      if(blk.type==='heading'){
        if(blk.chapterStart&&cur.length>0)y=newPage();
        const sz=blk.level===1?16:blk.level===2?14:12,lh=sz*1.45;
        const lines=wrapRuns(blk.runs,sz,CW,0);
        // Prevent orphaned headings: keep heading + at least 1 line of next paragraph together
        const need=lines.length*lh+24;
        if(cur.length>0&&y+need>H-B)y=newPage();
        for(const ln of lines){drawLine(ln,y,blk.align,sz);y+=lh}
        y+=blk.level===1?10:4;continue;
      }
      if(blk.type==='table'){
        for(const row of blk.rows){
          if(y+18>H-B)y=newPage();
          const colW=CW/Math.max(1,row.length);
          row.forEach((cell,ci2)=>{
            const txt=cell.map(r=>r.text||'').join('').trim();
            const sz=10,x=L+ci2*colW+4,py=H-y-sz;
            cur.push(`q 0.4 w 0.55 0.55 0.55 RG ${(L+ci2*colW).toFixed(1)} ${(py-4).toFixed(1)} ${colW.toFixed(1)} 16 re S Q`);
            cur.push(`BT /F1 ${sz} Tf 0.14 0.12 0.1 rg ${x.toFixed(1)} ${py.toFixed(1)} Td ${pdfStr(txt.slice(0,40))} Tj ET`);
          });
          y+=16;
        }
        y+=8;continue;
      }
      // Normal paragraph
      const sz=11.5,lh=sz*1.5;
      const lines=wrapRuns(blk.runs,sz,CW,blk.indent||0);
      for(const ln of lines){
        if(y+lh>H-B)y=newPage();
        drawLine(ln,y,blk.align,sz);
        y+=lh;
      }
    }
  });

  // Add headers & footers to every page
  pages.forEach((cmds,pi)=>{
    if(o.header&&p.header){
      const hs=9,tw=strW(p.header,hs,false),x=L+(CW-tw)/2,py=H-HD-hs;
      cmds.push(`BT /F3 ${hs} Tf 0.55 0.5 0.45 rg ${x.toFixed(1)} ${py.toFixed(1)} Td ${pdfStr(p.header)} Tj ET`);
    }
    if(o.footer&&o.num!=='none'){
      const ns=9,txt=String(pi+1),tw=strW(txt,ns,false);
      const al=o.num==='outside'?(pi%2?'left':'right'):o.num;
      const x=al==='left'?L:al==='right'?L+CW-tw:L+(CW-tw)/2;
      const py=FD;
      cmds.push(`BT /F1 ${ns} Tf 0.55 0.5 0.45 rg ${x.toFixed(1)} ${py.toFixed(1)} Td ${pdfStr(txt)} Tj ET`);
    }
  });

  // Assemble PDF 1.4 objects
  const objs=[];
  const add=s=>{objs.push(s);return objs.length};
  const catId=add('');
  const pagesId=add('');
  const f1=add('<< /Type /Font /Subtype /Type1 /BaseFont /Times-Roman /Encoding /WinAnsiEncoding >>');
  const f2=add('<< /Type /Font /Subtype /Type1 /BaseFont /Times-Bold /Encoding /WinAnsiEncoding >>');
  const f3=add('<< /Type /Font /Subtype /Type1 /BaseFont /Times-Italic /Encoding /WinAnsiEncoding >>');
  const f4=add('<< /Type /Font /Subtype /Type1 /BaseFont /Times-BoldItalic /Encoding /WinAnsiEncoding >>');
  const kids=[];
  for(const cmds of pages){
    const stream=cmds.join('\n');
    const cId=add(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
    const pId=add(`<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${W.toFixed(2)} ${H.toFixed(2)}] /Resources << /Font << /F1 ${f1} 0 R /F2 ${f2} 0 R /F3 ${f3} 0 R /F4 ${f4} 0 R >> >> /Contents ${cId} 0 R >>`);
    kids.push(`${pId} 0 R`);
  }
  objs[catId-1]=`<< /Type /Catalog /Pages ${pagesId} 0 R >>`;
  objs[pagesId-1]=`<< /Type /Pages /Kids [${kids.join(' ')}] /Count ${kids.length} >>`;

  let out='%PDF-1.4\n%\xE2\xE3\xCF\xD3\n';
  const offs=[0];
  objs.forEach((o2,i)=>{offs.push(out.length);out+=`${i+1} 0 obj\n${o2}\nendobj\n`});
  const xrefOff=out.length;
  out+=`xref\n0 ${objs.length+1}\n0000000000 65535 f \n`;
  for(let i=1;i<offs.length;i++)out+=`${String(offs[i]).padStart(10,'0')} 00000 n \n`;
  out+=`trailer\n<< /Size ${objs.length+1} /Root ${catId} 0 R >>\nstartxref\n${xrefOff}\n%%EOF`;
  const bytes=new Uint8Array(out.length);
  for(let i=0;i<out.length;i++)bytes[i]=out.charCodeAt(i)&0xff;
  download(fname+'.pdf',new Blob([bytes],{type:'application/pdf'}));
}

// Export dialog using Atlas's native modal styling
window.exportBook=async id=>{
  const p=await get('projects',id),ch=await chaptersOf(id);
  if(!p)return;
  const opts=`<option value="">Semua chapter (${ch.length})</option>`+ch.map((c,i)=>`<option value="${esc(c.id)}">${i+1}. ${esc(c.title)}</option>`).join('');
  modal(`<div class="modalhead"><h2>Unduh cadangan</h2><button onclick="closeModal()">Tutup</button></div><p class="muted">${esc(p.title)}</p><div class="field"><label>Pilih chapter</label><select id="exScope">${opts}</select></div><div class="actions"><button class="primary" id="exDocx">DOCX (.docx)</button><button id="exPdf">PDF (.pdf)</button></div>`);
  const b1=document.getElementById('exDocx'),b2=document.getElementById('exPdf'),sel=document.getElementById('exScope');
  if(b1)b1.onclick=()=>{const cid=sel?.value||'';closeModal();exportDocx(id,cid).catch(e=>alert('Gagal export DOCX: '+e.message))};
  if(b2)b2.onclick=()=>{const cid=sel?.value||'';closeModal();exportPdf(id,cid).catch(e=>alert('Gagal export PDF: '+e.message))};
};
window.exportDocx=exportDocx;
window.exportPdf=exportPdf;
})();
