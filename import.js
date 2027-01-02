const natural=(a,b)=>a.name.localeCompare(b.name,undefined,{numeric:true,sensitivity:'base'}),IMG=/\.(jpe?g|png|webp)$/i,PDFJS='https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/';
const words=h=>(h.replace(/<[^>]*>/g,' ').replace(/&\w+;/g,'x').match(/\S+/g)||[]).length;
const group=src=>{const c=[];c.push({title:'Chapter 1',html:src.map(s=>`<img loading="lazy" src="${s}" alt=""><div><br></div>`).join('')});return c};
async function unzip(blob){const b=await blob.arrayBuffer(),v=new DataView(b),u=new Uint8Array(b);let e=b.byteLength-22;while(e>=0&&v.getUint32(e,true)!==0x06054b50)e--;if(e<0)throw Error('File ZIP/DOCX rusak.');const out=new Map();let p=v.getUint32(e+16,true);
for(let i=v.getUint16(e+10,true);i--;){const m=v.getUint16(p+10,true),size=v.getUint32(p+20,true),n=v.getUint16(p+28,true),at=v.getUint32(p+42,true),name=new TextDecoder().decode(u.subarray(p+46,p+46+n));p+=46+n+v.getUint16(p+30,true)+v.getUint16(p+32,true);const s=at+30+v.getUint16(at+26,true)+v.getUint16(at+28,true),raw=b.slice(s,s+size);
out.set(name,async()=>{if(m===0)return new Blob([raw]);if(m!==8)throw Error('Jenis kompresi ZIP tidak didukung.');return new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).blob()})}return out}
const HL_MAP={yellow:'#ffe066',green:'#b7f0a4',cyan:'#9ee7f5',magenta:'#f7b3e8',blue:'#a8c7fa',red:'#f5a8a8',darkYellow:'#d4b84a',lightGray:'#e0e0e0',darkGray:'#b0b0b0'};
const twipToCm=v=>Math.round((parseFloat(v)||0)/566.9291339*10)/10;
async function readDocx(file,warn){const z=await unzip(file);if(!z.has('word/document.xml'))throw Error('Ini bukan DOCX yang valid.');const xml=async n=>new DOMParser().parseFromString(await(await z.get(n)()).text(),'application/xml'),doc=await xml('word/document.xml'),rels={},R='word/_rels/document.xml.rels';
if(z.has(R))for(const r of (await xml(R)).getElementsByTagName('Relationship'))rels[r.getAttribute('Id')]=r.getAttribute('Target');
// Read page size & margins from sectPr if present
let layout=null;const sect=doc.getElementsByTagName('w:sectPr')[0];
if(sect){const pgSz=sect.getElementsByTagName('w:pgSz')[0],pgMar=sect.getElementsByTagName('w:pgMar')[0];
 if(pgSz||pgMar){layout={preset:'Custom'};
  if(pgSz){const w=twipToCm(pgSz.getAttribute('w:w')),h=twipToCm(pgSz.getAttribute('w:h'));if(w>=8)layout.w=w;if(h>=8)layout.h=h}
  if(pgMar){layout.t=twipToCm(pgMar.getAttribute('w:top'))||2;layout.b=twipToCm(pgMar.getAttribute('w:bottom'))||2;layout.l=twipToCm(pgMar.getAttribute('w:left'))||2;layout.r=twipToCm(pgMar.getAttribute('w:right'))||1.5}}}
const jcMap={both:'justify',center:'center',right:'right',left:'left',start:'left',end:'right'};
const out=[];let cur={title:'Chapter 1',html:''};
const body=doc.getElementsByTagName('w:body')[0]||doc;
const readPara=async para=>{
 const pPr=para.getElementsByTagName('w:pPr')[0];
 const style=pPr?.getElementsByTagName('w:pStyle')[0]?.getAttribute('w:val')||'';
 const jc=jcMap[pPr?.getElementsByTagName('w:jc')[0]?.getAttribute('w:val')]||'';
 const ind=pPr?.getElementsByTagName('w:ind')[0];
 const firstLine=ind?.getAttribute('w:firstLine')?twipToCm(ind.getAttribute('w:firstLine')):0;
 const pbBefore=pPr?.getElementsByTagName('w:pageBreakBefore')[0]&&!['0','false'].includes(pPr.getElementsByTagName('w:pageBreakBefore')[0].getAttribute('w:val'));
 const isList=!!pPr?.getElementsByTagName('w:numPr')[0];
 if(pbBefore)cur.html+='<hr class="pb">';
 let html='',text='',hasBreak=false;
 for(const r of para.getElementsByTagName('w:r')){
  const pr=r.getElementsByTagName('w:rPr')[0],on=k=>{const x=pr?.getElementsByTagName(k)[0];return x&&!['0','false'].includes(x.getAttribute('w:val'))};
  const rFonts=pr?.getElementsByTagName('w:rFonts')[0];
  const font=rFonts?.getAttribute('w:ascii')||rFonts?.getAttribute('w:hAnsi')||'';
  const sz=pr?.getElementsByTagName('w:sz')[0]?.getAttribute('w:val');
  const col=pr?.getElementsByTagName('w:color')[0]?.getAttribute('w:val');
  const hl=pr?.getElementsByTagName('w:highlight')[0]?.getAttribute('w:val');
  const styles=[];
  if(font)styles.push(`font-family:'${esc(font)}'`);
  if(sz&&+sz>0)styles.push(`font-size:${+sz/2}pt`);
  if(col&&/^[0-9a-f]{6}$/i.test(col)&&col.toLowerCase()!=='auto')styles.push(`color:#${col}`);
  if(hl&&HL_MAP[hl])styles.push(`background-color:${HL_MAP[hl]}`);
  let t='';
  for(const n of r.children){
   if(n.tagName==='w:t')t+=n.textContent;
   else if(n.tagName==='w:tab')t+='\u2003\u2003\u2003';
   else if(n.tagName==='w:br'){if(n.getAttribute('w:type')==='page')hasBreak=true;else t+='\n'}
  }
  text+=t;
  let s=esc(t).replace(/\n/g,'<br>');
  if(s){
   if(styles.length)s=`<span style="${styles.join(';')}">${s}</span>`;
   if(on('w:b'))s=`<b>${s}</b>`;
   if(on('w:i'))s=`<i>${s}</i>`;
   if(on('w:u'))s=`<u>${s}</u>`;
   if(on('w:strike'))s=`<s>${s}</s>`;
   html+=s;
  }
  const blip=r.getElementsByTagName('a:blip')[0];
  if(blip){const t2=rels[blip.getAttribute('r:embed')]||'',path=t2[0]==='/'?t2.slice(1):'word/'+t2;if(z.has(path)&&IMG.test(path))html+=`<img loading="lazy" src="${await shrink(await z.get(path)(),1200)}" alt="">`;else warn.add('Ada gambar berformat lain yang tidak ikut.')}
 }
 if(/^(heading|judul) ?1$/i.test(style)&&text.trim()){if(words(cur.html)||cur.html.includes('<img'))out.push(cur);cur={title:text.trim(),html:''};return}
 const pSt=[];
 if(jc)pSt.push(`text-align:${jc}`);
 if(firstLine>0.1)pSt.push(`text-indent:${firstLine}cm`);
 const attr=pSt.length?` style="${pSt.join(';')}"`:'';
 if(/^(heading|judul)/i.test(style))cur.html+=`<h2${attr}>${html}</h2>`;
 else if(isList)cur.html+=`<div${attr}>• ${html||'<br>'}</div>`;
 else cur.html+=`<div${attr}>${html||'<br>'}</div>`;
 if(hasBreak)cur.html+='<hr class="pb">';
};
for(const ch of body.children){
 if(ch.tagName==='w:p')await readPara(ch);
 else if(ch.tagName==='w:tbl'){
  let tbl='<table><tbody>';
  for(const tr of ch.children){if(tr.tagName!=='w:tr')continue;tbl+='<tr>';
   for(const tc of tr.children){if(tc.tagName!=='w:tc')continue;const txt=tc.textContent.trim();tbl+=`<td>${esc(txt)||'<br>'}</td>`}
   tbl+='</tr>'}
  cur.html+=tbl+'</tbody></table><div><br></div>';
 }
}
out.push(cur);out._layout=layout;return out}
async function readTxt(file,warn){const t=await file.text(),out=[];if(t.includes('\ufffd'))warn.add('Ada karakter tak terbaca. Simpan file sebagai UTF-8.');let cur={title:'Chapter 1',html:''};
for(const line of t.split(/\r?\n/)){if(/^\s*(chapter|bab|bagian)\s+[\divxlc]+\b/i.test(line)){if(words(cur.html))out.push(cur);cur={title:line.trim(),html:''};continue}cur.html+=`<div>${esc(line)||'<br>'}</div>`}out.push(cur);return out}
async function readImages(getters,status){const out=[];for(const[i,g]of getters.entries()){status(`Memproses halaman ${i+1}/${getters.length}…`);out.push(await shrink(await g(),1600))}return group(out)}
async function readPdf(file,status){let lib;try{lib=await import(PDFJS+'pdf.min.mjs')}catch(e){throw Error('Pembaca PDF gagal dimuat. Sambungkan internet lalu coba lagi.')}lib.GlobalWorkerOptions.workerSrc=PDFJS+'pdf.worker.min.mjs';const pdf=await lib.getDocument({data:await file.arrayBuffer()}).promise,out=[];
for(let i=1;i<=pdf.numPages;i++){status(`Merender halaman ${i}/${pdf.numPages}…`);const pg=await pdf.getPage(i),b=pg.getViewport({scale:1}),vp=pg.getViewport({scale:Math.min(2,1400/Math.max(b.width,b.height))}),c=document.createElement('canvas');c.width=vp.width;c.height=vp.height;await pg.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;out.push(c.toDataURL('image/webp',.82));pg.cleanup()}return group(out)}
let into=null;function importDoc(pid){into=pid||null;const i=document.createElement('input');i.type='file';i.multiple=true;i.accept='.docx,.doc,.pdf,.txt,.zip,.jpg,.jpeg,.png,.webp';i.onchange=()=>convert([...i.files]);i.click()}
async function convert(files){if(!files.length)return;modal('<p id="imp">Membaca file…</p><button onclick="closeModal()">Tutup</button>');const status=m=>{if($('imp'))$('imp').textContent=m},warn=new Set(),f=files[0],ext=f.name.split('.').pop().toLowerCase();let ch,type='Novel';
const old=into&&await get('projects',into);try{if(old&&isComic(old)&&/\.(txt|docx)$/i.test(f.name))throw Error('Komik hanya menerima gambar, ZIP, atau PDF.');if(files.every(x=>IMG.test(x.name))){type='Manga / Komik';ch=await readImages([...files].sort(natural).map(x=>async()=>x),status)}
else if(files.length>1)throw Error('Pilih satu dokumen saja. Banyak file hanya untuk gambar.');
else if(ext==='txt')ch=await readTxt(f,warn);else if(ext==='docx')ch=await readDocx(f,warn);else if(ext==='pdf'){type='Lainnya';ch=await readPdf(f,status)}
else if(ext==='zip'){type='Manga / Komik';const z=await unzip(f);ch=await readImages([...z.keys()].filter(n=>IMG.test(n)&&!n.startsWith('__MACOSX')).map(name=>({name})).sort(natural).map(n=>z.get(n.name)),status)}
else throw Error(`Format .${ext} belum didukung. Pakai DOCX, PDF, TXT, ZIP, JPG, PNG, atau WEBP.`);
const all=ch.map(c=>c.html).join('');if(!words(all)&&!all.includes('<img'))throw Error('Tidak ada isi yang bisa dibaca dari file ini.')}catch(e){return status('Gagal: '+(e?.message||'file tidak bisa dibaca.'))}
if(old&&ch.length===1)ch[0].title=f.name.replace(/\.\w+$/,'');const box=document.createElement('template');box.innerHTML=ch.map(c=>c.html).join('');const imgs=[...box.content.querySelectorAll('img')];
modal(`<div class="modalhead"><h2>Preview impor</h2><button onclick="closeModal()">Batal</button></div><div class="field" ${old?'hidden':''}><label>Judul</label><input id="i_title" value="${esc(f.name.replace(/\.\w+$/,''))}"></div><p class="muted">${ch.length} chapter · ${words(box.innerHTML)} kata · ${imgs.length} gambar</p>${[...warn].map(w=>`<p class="muted">⚠ ${w}</p>`).join('')}<div class="prev">${imgs.slice(0,3).map(x=>x.outerHTML).join('')}<p>${esc(box.content.textContent.slice(0,500))}</p></div><button class="primary" id="i_save">${old?'Tambahkan chapter':'Simpan ke rak'}</button>`);
$('i_save').onclick=async()=>{$('i_save').disabled=true;const id=into||uid(),start=old?(await chaptersOf(id)).reduce((m,c)=>Math.max(m,c.order),0):0;for(const x of files)await put('files',{id:uid(),pid:id,name:x.name,blob:x});for(const[i,c]of ch.entries())await put('chapters',{id:uid(),pid:id,order:start+i+1,title:c.title,html:c.html,words:words(c.html)});
const lay=ch._layout;
await put('projects',old?{...old,src:(old.src||0)+files.length,updated:Date.now()}:{id,title:$('i_title').value.trim()||f.name,subtitle:'',desc:'',author:'',type,status:'Draft',date:new Date().toLocaleDateString('en-CA'),updated:Date.now(),src:files.length,...(lay?{layout:lay}:{})});closeModal();openId=id;page='book';render()}}
async function srcFiles(pid){for(const f of await tx('files','readonly',o=>o.index('p').getAll(pid)))download(f.name,f.blob)}
