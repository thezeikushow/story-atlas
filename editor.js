// Word-like manuscript editor. Same chapter HTML and storage as before; page spacing is never saved.
(()=>{
const[W,H]=PAPER.A5;PAPER.A4=PAPER.A5;const CH=H-2*PY,GAP=2*PY+18,STEP=CH+GAP;
document.head.insertAdjacentHTML('beforeend',`<style>
.pg img{max-width:100%;max-height:480px;height:auto}.pg img[data-wrap],.pg img{display:inline-block;vertical-align:bottom;margin:0}
.pg img[data-wrap=square]{float:left;margin:0 12px 8px 0}.pg img[data-wrap=tight],.pg img[data-wrap=through]{float:left;margin:0 6px 2px 0}
.pg img[data-wrap=topbottom]{display:block;margin:8px auto}.pg img[data-wrap=behind],.pg img[data-wrap=front]{position:absolute;margin:0;z-index:-1}.pg img[data-wrap=front]{z-index:2}
.pg table{width:100%;border-collapse:collapse;clear:both}.pg td{border:1px solid #888;padding:0 4px;height:20px;vertical-align:top}
#editor .paper{padding:${PY}px ${PX}px;isolation:isolate;box-shadow:none;background:var(--sheet)}#editor .paper .ebody{position:relative;z-index:0;min-height:${CH}px}
#editor .paper h2{margin:0 0 20px}.gapf{float:left;clear:both;width:0;pointer-events:none;user-select:none}
.gband{position:absolute;left:-2px;right:-2px;background:var(--bg);box-shadow:inset 0 6px 6px -6px #0005,inset 0 -6px 6px -6px #0005;z-index:3;user-select:none}
.mhd,.mft,.rpn{position:absolute;left:${PX}px;right:${PX}px;height:20px;text-align:center;font:italic 11px 'Noto Serif',serif;color:#999;z-index:4;user-select:none}
.mhd{min-height:20px;outline:0}.mhd[contenteditable=true]{outline:1px dashed var(--accent);user-select:text}.mft{font-style:normal}
[style*="255, 224, 102"],[style*="255, 224, 102"] *{color:#1d1a17!important}
#editor{box-sizing:border-box}#etool{flex:none;display:flex;justify-content:center;gap:4px;margin:6px auto;padding:4px 8px;border-radius:28px;background:var(--sheet);box-shadow:0 2px 12px #0004;max-width:calc(100% - 16px)}
#etool button,#itool button{min-width:44px;min-height:40px;border:0;background:none;color:var(--ink);font-size:17px}
#isel{position:absolute;border:1px solid #2b7de9;z-index:6;pointer-events:none}#isel i{position:absolute;width:18px;height:18px;margin:-9px;border-radius:50%;background:#fff;border:2px solid #2b7de9;pointer-events:auto;touch-action:none;font:12px/14px sans-serif;text-align:center;color:#2b7de9}
#itool,#wmenu{position:fixed;z-index:12;background:var(--sheet);border-radius:10px;box-shadow:0 3px 16px #0006;display:flex;max-width:96vw;overflow-x:auto}#itool button{font-size:13px;min-width:48px}
#wmenu{flex-direction:column;max-height:60vh;overflow-y:auto}#wmenu button{padding:10px 18px;text-align:left;border:0;background:none;color:var(--ink)}
#imed{position:fixed;inset:0;z-index:20;background:#000;color:#fff;display:flex;flex-direction:column;align-items:center}#imed .view{flex:1;min-height:0;width:100%;display:flex;align-items:center;justify-content:center;padding:20px;box-sizing:border-box}
#imed .box{position:relative;line-height:0}#imed canvas{max-width:calc(100vw - 40px);max-height:calc(100vh - 140px)}#imed .bar{display:flex;gap:18px;padding:14px}#imed button{color:#fff;background:#222;border:0;border-radius:10px;min-width:64px;min-height:44px}
#crop{position:absolute;border:2px solid #fff;box-shadow:0 0 0 999px #0009;touch-action:none;box-sizing:border-box}#crop i{position:absolute;width:24px;height:24px;margin:-12px;border-radius:50%;background:#fff}
</style>`);
const load=src=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.src=src});
const canvasOf=(img,rot)=>{const c=document.createElement('canvas'),w=img.width,h=img.height;c.width=rot?h:w;c.height=rot?w:h;const g=c.getContext('2d');if(rot){g.translate(h,0);g.rotate(Math.PI/2)}g.drawImage(img,0,0);return c};
const url=(c,png)=>c.toDataURL(png?'image/png':'image/jpeg',.92);
async function imageEditor(file,done){const png=file.type==='image/png',raw=URL.createObjectURL(file),im=await load(raw),k=Math.min(1,1600/Math.max(im.width,im.height));
 let cv=document.createElement('canvas');cv.width=im.width*k;cv.height=im.height*k;cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);URL.revokeObjectURL(raw);
 const v=document.createElement('div');v.id='imed';v.innerHTML='<div class="view"><div class="box"></div></div><div class="bar"></div>';document.body.append(v);
 const box=v.querySelector('.box'),bar=v.querySelector('.bar'),btns=a=>bar.innerHTML=a.map(([k,t])=>`<button data-k="${k}">${t}</button>`).join('');
 const main=()=>{box.replaceChildren(cv);btns([['x','✕'],['crop','⛶ Crop'],['rot','⟳ Rotate'],['ok','✓']])};
 const crop=()=>{const c=document.createElement('div');c.id='crop';c.style.cssText='left:0;top:0;width:100%;height:100%';c.innerHTML=[[0,0],[100,0],[0,100],[100,100]].map(([x,y])=>`<i data-x="${x}" data-y="${y}" style="left:${x}%;top:${y}%"></i>`).join('');box.style.overflow='visible';box.append(c);btns([['cx','✕'],['cok','✓']]);
  c.onpointerdown=e=>{e.preventDefault();const h=e.target.dataset,R=box.getBoundingClientRect(),r=c.getBoundingClientRect(),s={l:r.left-R.left,t:r.top-R.top,r:r.right-R.left,b:r.bottom-R.top},x0=e.clientX,y0=e.clientY;c.setPointerCapture(e.pointerId);
   c.onpointermove=m=>{let{l,t,r,b}=s;const dx=m.clientX-x0,dy=m.clientY-y0,cl=(n,a,z)=>Math.max(a,Math.min(z,n));if(h.x===undefined){const w=r-l,q=b-t;l=cl(l+dx,0,R.width-w);t=cl(t+dy,0,R.height-q);r=l+w;b=t+q}else{h.x==='0'?l=cl(l+dx,0,r-40):r=cl(r+dx,l+40,R.width);h.y==='0'?t=cl(t+dy,0,b-40):b=cl(b+dy,t+40,R.height)}Object.assign(c.style,{left:l+'px',top:t+'px',width:r-l+'px',height:b-t+'px'})};c.onpointerup=()=>c.onpointermove=null}};
 bar.onclick=e=>{const k=e.target.dataset.k;if(k==='x')v.remove();if(k==='ok'){v.remove();done(url(cv,png))}if(k==='rot'){cv=canvasOf(cv,1);main()}if(k==='crop')crop();if(k==='cx')main();
  if(k==='cok'){const R=box.getBoundingClientRect(),r=box.querySelector('#crop').getBoundingClientRect(),f=cv.width/R.width,o=document.createElement('canvas');o.width=Math.max(1,r.width*f);o.height=Math.max(1,r.height*f);o.getContext('2d').drawImage(cv,(r.left-R.left)*f,(r.top-R.top)*f,o.width,o.height,0,0,o.width,o.height);cv=o;main()}};
 main()}
let clip='';
const ic=d=>`<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const lines=(a,b)=>ic(`<path d="M4 6h16M${a} 10h${b}M4 14h16M${a} 18h${b}"/>`);
const I={plus:ic('<path d="M12 5v14M5 12h14"/>'),x:ic('<path d="M6 6l12 12M18 6L6 18"/>'),bold:'<b>B</b>',italic:'<i>I</i>',underline:'<u>U</u>',
hl:ic('<path d="M5 3v6h14V3M7 9v4h10V9M8 13v8l8-4v-4"/>'),img:ic('<rect x="4" y="4" width="16" height="16" rx="2"/><circle cx="15" cy="9" r="1.5"/><path d="M5 19l7-7 7 7"/>'),
cam:ic('<path d="M3 9a2 2 0 012-2h2l2-3h6l2 3h2a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><circle cx="12" cy="13" r="3.5"/>'),table:ic('<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>')};
const oldOpen=openEditor;
openEditor=async function(id){const c=await get('chapters',id),project=await get('projects',c.pid);if(isComic(project))return oldOpen(id);
const e=document.createElement('div'),vk=navigator.virtualKeyboard,vv=window.visualViewport;e.id='editor';
e.innerHTML=`<div class="eh"><button id="e_back">← Selesai</button><b>${esc(c.title)}</b><small id="e_state">Tersimpan</small></div><div class="ewrap"><div class="sizer"><div class="paper pg"><h2>${esc(c.title)}</h2><div class="ebody" contenteditable="true" data-ph="Mulai menulis…">${c.html}</div></div></div></div><div id="etool"></div>`;
document.body.append(e);const $e=s=>e.querySelector(s),b=$e('.ebody'),paper=$e('.paper'),wrap=$e('.ewrap'),sizer=$e('.sizer'),tool=$e('#etool');
let timer,range,sel=null,scale=1,plus=false,lt;const count=t=>(t.match(/\S+/g)||[]).length;c.hi=Math.max(c.hi||0,count(b.innerText));
const html=()=>{const x=b.cloneNode(true);x.querySelectorAll('.gapf').forEach(n=>n.remove());return x.innerHTML};
const save=()=>{clearTimeout(timer);c.html=html();c.words=count(b.innerText);if(c.words>c.hi){atlaWords(c.words-c.hi);c.hi=c.words}return put('chapters',c).then(()=>$e('#e_state').textContent=c.words+' kata · tersimpan')};
const dirty=()=>{$e('#e_state').textContent='Menyimpan…';clearTimeout(timer);timer=setTimeout(save,600);later()};
const later=()=>{clearTimeout(lt);lt=setTimeout(layout,120)};
function layout(){if(!e.isConnected||paper.querySelector('.mhd[contenteditable=true]'))return;const top=wrap.scrollTop;paper.style.width=W+'px';
 b.querySelectorAll('.gapf').forEach(n=>n.remove());paper.querySelectorAll('.gband,.mhd,.mft').forEach(n=>n.remove());b.querySelectorAll('hr.pb').forEach(h=>h.style.height='0px');
 const y=n=>n.offsetTop+(n.offsetParent===b?b.offsetTop:0)-PY;let pages=1;
 const gap=(n,at)=>{const a=document.createElement('i'),z=document.createElement('i');a.className=z.className='gapf';a.contentEditable=z.contentEditable='false';a.style.height=at+'px';z.style.cssText=`width:100%;height:${GAP}px`;/^(IMG|TABLE|HR)$/.test(n.tagName)?n.before(a,z):last?last.after(a,z):n.prepend(a,z);last=z};
 let last;
 for(const n of [...b.children]){if(n.matches('img[data-wrap=behind],img[data-wrap=front]'))continue;if(n.matches('hr.pb')){const end=pages*CH+(pages-1)*GAP;n.style.height=Math.max(0,end+GAP-y(n))+'px';pages++;continue}
  last=null;let bound=pages*CH+(pages-1)*GAP;while(y(n)+n.offsetHeight>bound&&pages<500){const whole=/^(IMG|TABLE)$/.test(n.tagName);gap(n,whole?0:Math.max(0,bound-(last?bound-STEP+GAP:y(n))));pages++;bound+=STEP}}
 paper.style.height=PY+pages*STEP-GAP+PY+'px';
 for(let p=0;p<pages;p++){const t=p*STEP;paper.insertAdjacentHTML('beforeend',`<div class="mhd" style="top:${t+10}px">${esc(project.header||'')}</div><div class="mft" style="top:${t+PY+CH+10}px">${p+1}</div>${p<pages-1?`<div class="gband" style="top:${t+H}px;height:${STEP-H}px"></div>`:''}`)}
 b.querySelectorAll('img[data-wrap=behind],img[data-wrap=front]').forEach(i=>{i.style.left=i.dataset.x+'px';i.style.top=(+i.dataset.p*STEP+ +i.dataset.y-(b.offsetTop-PY))+'px'});
 b.querySelectorAll('img[data-wrap=tight],img[data-wrap=through]').forEach(i=>{i.style.shapeOutside=`url(${i.src})`;i.style.shapeMargin=i.dataset.wrap==='tight'?'6px':'0px'});
 scale=Math.min(1.4,(wrap.clientWidth-16)/W);paper.style.transform=`scale(${scale})`;sizer.style.width=W*scale+'px';sizer.style.height=paper.offsetHeight*scale+'px';wrap.scrollTop=top;mark()}
const rect=n=>{const p=paper.getBoundingClientRect(),r=n.getBoundingClientRect();return{x:(r.left-p.left)/scale,y:(r.top-p.top)/scale,w:r.width/scale,h:r.height/scale,r}};
const angle=n=>parseFloat((n.style.transform.match(/rotate\(([-\d.]+)/)||[])[1])||0;
function mark(){paper.querySelector('#isel')?.remove();document.getElementById('itool')?.remove();if(!sel||!b.contains(sel))return sel=null;const q=rect(sel),s=document.createElement('div');s.id='isel';const free=/behind|front/.test(sel.dataset.wrap);
 const place=()=>{const n=rect(sel),w=sel.offsetWidth,h=sel.offsetHeight;Object.assign(s.style,{left:n.x+n.w/2-w/2+'px',top:n.y+n.h/2-h/2+'px',width:w+'px',height:h+'px',transform:`rotate(${angle(sel)}deg)`})};
 s.innerHTML='<i data-h="-1" style="left:0;top:0"></i><i data-h="1" style="left:100%;top:0"></i><i data-h="-1" style="left:0;top:100%"></i><i data-h="1" style="left:100%;top:100%"></i><i data-rot style="left:50%;top:-28px">⟳</i>';if(free)s.style.cssText='pointer-events:auto;touch-action:none;cursor:move';paper.append(s);place();
 s.onpointerdown=v=>{v.preventDefault();const h=v.target,x0=v.clientX,y0=v.clientY,w0=sel.offsetWidth,a=angle(sel)*Math.PI/180,m0=rect(sel),l0=sel.offsetLeft,t0=sel.offsetTop;s.setPointerCapture(v.pointerId);
  s.onpointermove=m=>{const dx=(m.clientX-x0)/scale,dy=(m.clientY-y0)/scale;
   if(h.hasAttribute('data-rot')){const R=m0.r;let d=Math.atan2(m.clientY-(R.top+R.height/2),m.clientX-(R.left+R.width/2))*180/Math.PI+90;if(Math.abs(d-Math.round(d/90)*90)<4)d=Math.round(d/90)*90;sel.style.transform=`rotate(${Math.round(d)}deg)`}
   else if(h.dataset.h)sel.style.width=Math.max(40,Math.min(W-2*PX,w0+h.dataset.h*(dx*Math.cos(a)+dy*Math.sin(a))))+'px';
   else if(free){sel.style.left=l0+dx+'px';sel.style.top=t0+dy+'px'}place()};
  s.onpointerup=()=>{s.onpointermove=null;if(free){const y=rect(sel).y+(rect(sel).h-sel.offsetHeight)/2,pg=Math.max(0,Math.floor(y/STEP));sel.dataset.p=pg;sel.dataset.x=Math.round(sel.offsetLeft+b.offsetLeft-PX);sel.dataset.y=Math.round(sel.offsetTop+b.offsetTop-pg*STEP-PY)}dirty();mark()}};
 const t=document.createElement('div');t.id='itool';t.innerHTML=['Cut','Copy','Paste','Delete','Replace','⋮'].map(x=>`<button>${x}</button>`).join('');document.body.append(t);
 t.style.left=Math.max(4,Math.min(innerWidth-t.offsetWidth-4,q.r.left+q.r.width/2-t.offsetWidth/2))+'px';t.style.top=Math.max(60,q.r.top-t.offsetHeight-34)+'px';
 t.onpointerdown=v=>v.preventDefault();t.onclick=v=>act(v.target.textContent,t)}
function act(k,t){const img=sel;if(!img)return;if(k==='Copy'||k==='Cut')clip=img.outerHTML;if(k==='Paste'&&clip){img.insertAdjacentHTML('afterend',clip);dirty()}
 if(k==='Cut'||k==='Delete'){img.remove();sel=null;mark();dirty()}if(k==='Replace')pick(false,img);
 if(k==='⋮'){document.getElementById('wmenu')?.remove();const m=document.createElement('div');m.id='wmenu';m.innerHTML=[['inline','In Line with Text'],['square','Square'],['tight','Tight'],['through','Through'],['topbottom','Top and Bottom'],['behind','Behind Text'],['front','In Front of Text']].map(([v,n])=>`<button data-v="${v}">${(img.dataset.wrap||'inline')===v?'✓ ':''}${n}</button>`).join('');document.body.append(m);
  m.style.left=Math.max(4,t.offsetLeft+t.offsetWidth-200)+'px';m.style.top=Math.min(innerHeight*.35,t.offsetTop+44)+'px';m.onpointerdown=v=>v.preventDefault();
  m.onclick=v=>{const w=v.target.dataset.v;if(!w)return;const q=rect(img);if(w==='behind'||w==='front'){const p=Math.max(0,Math.floor(q.y/STEP));img.dataset.p=p;img.dataset.x=Math.round(q.x-PX);img.dataset.y=Math.round(q.y-p*STEP-PY);img.style.width=q.w+'px';b.prepend(img)}else{img.style.left=img.style.top=img.style.shapeOutside='';if((w==='square'||w==='tight'||w==='through')&&q.w>220)img.style.width='200px'}img.dataset.wrap=w;m.remove();layout();dirty()}}}
const restore=()=>{b.focus({preventScroll:true});if(range){const s=getSelection();s.removeAllRanges();s.addRange(range)}};
const insert=h=>{restore();document.execCommand('insertHTML',false,h);dirty()};
function pick(camera,replace){const i=document.createElement('input');i.type='file';i.accept='image/*';if(camera)i.capture='environment';i.onchange=()=>{const f=i.files[0];if(f)imageEditor(f,src=>{if(replace){replace.src=src;dirty()}else insert(`<img src="${src}" alt="" data-wrap="inline" style="width:${W-2*PX}px"><div><br></div>`)})};i.click()}
const AL=[['justifyLeft',lines(4,10)],['justifyCenter',lines(7,10)],['justifyRight',lines(10,10)],['justifyFull',lines(4,16)]];let al=0;
function bar(){tool.innerHTML=(plus?[['x',I.x],['img',I.img],['cam',I.cam],['table',I.table]]:['plus','bold','italic','underline','hl'].map(k=>[k,I[k]]).concat([['align',AL[al][1]]])).map(([k,t])=>`<button data-k="${k}" aria-label="${k}">${t}</button>`).join('')}
bar();tool.onpointerdown=v=>v.preventDefault();
tool.onclick=v=>{const k=v.target.closest('button')?.dataset.k;if(!k)return;if(k==='plus'||k==='x'){plus=k==='plus';return bar()}if(k==='img'||k==='cam'){plus=false;bar();return pick(k==='cam')}
 if(k==='table'){const m=/(\d+)\D+(\d+)/.exec(prompt('Baris x Kolom','3x3')||'');plus=false;bar();if(m)insert(`<table><tbody>${`<tr>${'<td><br></td>'.repeat(Math.min(8,+m[2]))}</tr>`.repeat(Math.min(30,+m[1]))}</tbody></table><div><br></div>`);return}
 restore();if(k==='align'){al=(al+1)%4;document.execCommand(AL[al][0]);bar()}else if(k==='hl'){const s=getSelection();if(!s.rangeCount)return;const r=s.getRangeAt(0),marked=()=>[...b.querySelectorAll('[style*="255, 224, 102"]')].filter(n=>r.intersectsNode(n));
  if(marked().length){if(!r.collapsed)document.execCommand('hiliteColor',false,'transparent');if(r.collapsed)marked().forEach(n=>n.style.backgroundColor='')}else document.execCommand('hiliteColor',false,'#ffe066')}else document.execCommand(k);dirty()};
const keep=()=>{const s=getSelection();if(s.rangeCount&&b.contains(s.anchorNode))range=s.getRangeAt(0).cloneRange()};document.addEventListener('selectionchange',keep);
b.oninput=dirty;b.onpaste=v=>{v.preventDefault();const t=v.clipboardData.getData('text/plain');c.hi+=count(t);document.execCommand('insertText',false,t)};
b.onclick=v=>{document.getElementById('wmenu')?.remove();sel=v.target.tagName==='IMG'?v.target:null;if(sel)b.blur();mark()};
// behind-text pictures sit under the text, so a long press on the spot selects them
b.oncontextmenu=v=>{const i=document.elementsFromPoint(v.clientX,v.clientY).find(n=>n.tagName==='IMG'&&b.contains(n));if(i){v.preventDefault();sel=i;mark()}};
paper.ondblclick=v=>{const h=v.target.closest('.mhd')||(((v.clientY-paper.getBoundingClientRect().top)/scale)%STEP<PY&&paper.querySelectorAll('.mhd')[Math.floor((v.clientY-paper.getBoundingClientRect().top)/scale/STEP)]);if(!h)return;h.contentEditable='true';h.focus();
 h.onblur=()=>{h.contentEditable='false';project.header=h.textContent.trim().slice(0,80);put('projects',project);layout()};h.onkeydown=k=>{if(k.key==='Enter'){k.preventDefault();h.blur()}}};
wrap.onscroll=()=>{if(sel)mark()};
// Keyboard height from whichever source the phone reports, re-checked while typing.
const fit=()=>{if(!e.isConnected)return;const r=vk?.boundingRect,a=r&&r.height?Math.max(r.height,r.y>0?innerHeight-r.y:0):0,z=vv?innerHeight-vv.height-vv.offsetTop:0,kb=Math.max(0,a,z);e.style.top=(a?0:vv?.offsetTop||0)+'px';e.style.bottom='auto';e.style.height=(innerHeight-kb-(a?0:vv?.offsetTop||0)-(kb>80?10:0))+'px'};
if(vk){vk.overlaysContent=true;vk.addEventListener('geometrychange',fit)}vv?.addEventListener('resize',fit);vv?.addEventListener('scroll',fit);const poll=setInterval(fit,250);fit();
const ro=new ResizeObserver(()=>{later();if(document.activeElement===b){const s=getSelection();if(s.rangeCount){const r=s.getRangeAt(0).getBoundingClientRect(),w=wrap.getBoundingClientRect();if(r.bottom>w.bottom-8)wrap.scrollTop+=r.bottom-w.bottom+40}}});ro.observe(wrap);
const hide=()=>{if(document.visibilityState==='hidden')save()};document.addEventListener('visibilitychange',hide);document.fonts.ready.then(layout);layout();
$e('#e_back').onclick=async()=>{await save();ro.disconnect();document.removeEventListener('selectionchange',keep);document.removeEventListener('visibilitychange',hide);clearInterval(poll);if(vk){vk.overlaysContent=false;vk.removeEventListener('geometrychange',fit)}vv?.removeEventListener('resize',fit);vv?.removeEventListener('scroll',fit);document.getElementById('itool')?.remove();document.getElementById('wmenu')?.remove();e.remove();bookPage();afterEdit&&afterEdit()}};
let readerPid;const oldReader=openReader;openReader=function(pid,...r){readerPid=pid;return oldReader(pid,...r)};
// Reader: same header, page numbers and floating pictures.
new MutationObserver(async()=>{const st=document.querySelector('#reader .bkstage'),rn=document.getElementById('rn');if(!st||!rn||st.dataset.n===rn.textContent)return;st.dataset.n=rn.textContent;
 const first=parseInt(rn.textContent,10),two=st.classList.contains('two'),p=readerPid&&await get('projects',readerPid);
 st.querySelectorAll('.rpn').forEach(n=>n.remove());for(let i=0;i<(two?2:1);i++){const css=`left:${i*W+PX}px;width:${W-2*PX}px;`;st.insertAdjacentHTML('beforeend',`<div class="rpn" style="${css}top:10px">${esc(p?.header||'')}</div><div class="rpn" style="${css}top:${H-30}px;font-style:normal">${first+i}</div>`)}
 st.querySelectorAll('.flow img[data-p]').forEach(i=>{if(/behind|front/.test(i.dataset.wrap)){i.style.left=+i.dataset.p*W+ +i.dataset.x+'px';i.style.top=i.dataset.y+'px'}})}).observe(document.body,{childList:true,subtree:true,characterData:true});
})();
