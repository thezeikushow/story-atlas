// Word-like manuscript editor. Same chapter HTML and storage as before; page spacing is never saved.
(()=>{
const PRE={A5:{w:14.8,h:21,t:2,b:2,l:2,r:1.5},B5:{w:17.6,h:25,t:2.5,b:2.5,l:2.5,r:2}},DEF={preset:'A5',...PRE.A5,hd:.8,fd:.8,header:true,footer:true,num:'center'};
const geo=p=>{const o={...DEF,...p?.layout},px=v=>Math.round(v*96/2.54),W=px(o.w),H=px(o.h),T=px(o.t),B=px(o.b),L=px(o.l),R=px(o.r);return{o,W,H,T,B,L,R,CW:Math.max(60,W-L-R),CH:Math.max(60,H-T-B),HD:px(o.hd),FD:px(o.fd)}};
window.atlasGeo=geo;
document.head.insertAdjacentHTML('beforeend',`<style>
.pg,.pg p,.pg div,.pg li,.pg .ebody{line-height:1.5!important;white-space:normal!important;text-indent:0!important;letter-spacing:normal!important}.pg{font-size:16px!important}.pg p,.pg div{margin:0!important}
.pg img{max-width:100%;max-height:480px;height:auto}.pg img[data-wrap],.pg img{display:inline-block;vertical-align:bottom;margin:0}
.pg img[data-wrap=square]{float:left;margin:0 12px 8px 0}.pg img[data-wrap=tight],.pg img[data-wrap=through]{float:left;margin:0 6px 2px 0}
.pg img[data-wrap=topbottom]{display:block;margin:8px auto}.pg img[data-wrap=behind],.pg img[data-wrap=front]{position:absolute;margin:0;z-index:-1}.pg img[data-wrap=front]{z-index:2}
.pg table{width:100%;border-collapse:collapse;clear:both}.pg td{border:1px solid #888;padding:0 4px;height:20px;vertical-align:top}
#editor .paper{isolation:isolate;box-shadow:none;background:var(--sheet)}#editor .paper .ebody{position:relative;z-index:0;}
#editor .paper h2{margin:0 0 20px}.gapf{float:left;clear:both;width:0;pointer-events:none;user-select:none}
.gband{position:absolute;left:-2px;right:-2px;background:var(--bg);box-shadow:inset 0 6px 6px -6px #0005,inset 0 -6px 6px -6px #0005;z-index:3;user-select:none}
.mhd,.mft,.rpn{position:absolute;min-height:20px;line-height:20px;font:italic 12px 'Noto Serif',serif;color:#999;z-index:4;outline:0;user-select:none}.mhd[contenteditable=true]{outline:1px dashed var(--accent);user-select:text}
#editor .eh{display:flex;align-items:center;gap:6px}#editor .eh #e_state{flex:1;text-align:center}.eh button svg,.eh button{vertical-align:middle}#fs{width:52px;min-width:0;margin:0;padding:4px;text-align:center}
#etool button.on{background:color-mix(in srgb,var(--accent) 25%,transparent);border-radius:10px;color:var(--accent)}#etool button svg{display:block;margin:auto;transition:transform .25s}#etool [data-k=plus].open svg{transform:rotate(135deg)}.eh button:disabled{opacity:.35}
#lay,#rel{background:var(--sheet);border-top:1px solid var(--line);overflow:auto;padding:12px 16px}#lay{flex:none;height:45%}#lay button{display:flex;gap:12px;align-items:center;width:100%;padding:10px 0;border:0;border-bottom:1px solid var(--line);background:none;color:var(--ink);text-align:left}#lay button.on{color:var(--accent);font-weight:700}#lay label{display:inline-block;width:46%;margin:4px 2%;font-size:12px}#lay input,#lay select{width:100%;margin:2px 0}
#rel{position:fixed;top:0;bottom:0;right:0;width:min(320px,86vw);z-index:9;box-shadow:-4px 0 20px #0005;transform:translateX(105%);transition:transform .25s}#rel.open{transform:none}#editor{transition:padding .25s}@media(min-width:768px){#editor.split{padding-right:320px}}
#etool{flex:none;display:flex;justify-content:center;gap:4px;margin:6px auto;padding:4px 8px;border-radius:28px;background:var(--sheet);box-shadow:0 2px 12px #0004;max-width:calc(100% - 16px)}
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
const I={plus:ic('<path d="M12 5v14M5 12h14"/>'),x:ic('<path d="M6 6l12 12M18 6L6 18"/>'),bold:ic('<path d="M7 5h6a3.5 3.5 0 010 7H7zM7 12h7a3.5 3.5 0 010 7H7z"/>'),italic:ic('<path d="M10 5h8M6 19h8M14 5l-4 14"/>'),underline:ic('<path d="M7 4v7a5 5 0 0010 0V4M6 20h12"/>'),
undo:ic('<path d="M9 14L4 9l5-5M4 9h10a6 6 0 010 12h-3"/>'),rel:ic('<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="5" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8 11l8-5M8 13l8 5"/>'),lay:ic('<rect x="5" y="3" width="14" height="18"/><path d="M9 3v18M15 3v18M5 7h14M5 17h14"/>'),
hl:ic('<path d="M5 3v6h14V3M7 9v4h10V9M8 13v8l8-4v-4"/>'),img:ic('<rect x="4" y="4" width="16" height="16" rx="2"/><circle cx="15" cy="9" r="1.5"/><path d="M5 19l7-7 7 7"/>'),
cam:ic('<path d="M3 9a2 2 0 012-2h2l2-3h6l2 3h2a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><circle cx="12" cy="13" r="3.5"/>'),table:ic('<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>')};
const oldOpen=openEditor;
openEditor=async function(id){const c=await get('chapters',id),project=await get('projects',c.pid);if(isComic(project))return oldOpen(id);
const count0=h=>(Object.assign(document.createElement('div'),{innerHTML:h}).textContent.match(/\S+/g)||[]).length;
const e=document.createElement('div'),vk=navigator.virtualKeyboard,vv=window.visualViewport;e.id='editor';
e.innerHTML=`<div class="eh"><button id="e_back" aria-label="Selesai">✓</button><input id="fs" list="fsl" inputmode="decimal" value="12" aria-label="Font pt"><datalist id="fsl">${[8,9,10,11,12,14,16,18,20,24,28,32,36].map(n=>`<option value="${n}">`).join("")}</datalist><small id="e_state">${count0(c.html)} kata • tersimpan</small><button id="e_undo" title="Undo" aria-label="Undo" disabled></button><button id="e_rel" title="Relasi" aria-label="Relasi"></button></div><div class="ewrap"><div class="sizer"><div class="paper pg"><h2>${esc(c.title)}</h2><div class="ebody" contenteditable="true" data-ph="Mulai menulis…">${c.html}</div></div></div></div><div id="etool"></div>`;
document.body.append(e);const $e=s=>e.querySelector(s),b=$e('.ebody'),paper=$e('.paper'),wrap=$e('.ewrap'),sizer=$e('.sizer'),tool=$e('#etool');
let last_=geo(project),timer,range,sel=null,scale=1,plus=false,lt;const count=t=>(t.match(/\S+/g)||[]).length;c.hi=Math.max(c.hi||0,count(b.innerText));
const html=()=>{const x=b.cloneNode(true);x.querySelectorAll('.gapf').forEach(n=>n.remove());return x.innerHTML};
const save=()=>{clearTimeout(timer);c.html=html();c.words=count(b.innerText);if(c.words>c.hi){atlaWords(c.words-c.hi);c.hi=c.words}return put('chapters',c).then(()=>$e('#e_state').textContent=c.words+' kata • tersimpan')};
// own history: 5 steps, caret restored by character offset
const hist=[];let stamp=0;
const caret=()=>{const s=getSelection();if(!s.rangeCount||!b.contains(s.anchorNode))return 0;const r=document.createRange();r.selectNodeContents(b);r.setEnd(s.anchorNode,s.anchorOffset);return r.toString().length};
const snap=force=>{if(!force&&Date.now()-stamp<900)return;stamp=Date.now();const h=html();if(hist.at(-1)?.h===h)return;hist.push({h,c:caret()});if(hist.length>5)hist.shift();$e('#e_undo').disabled=false};
const undo=()=>{const x=hist.pop();if(!x)return;b.innerHTML=x.h;sel=null;stamp=0;let n=x.c;const w=document.createTreeWalker(b,4);let t;while((t=w.nextNode())){if(n<=t.length){getSelection().collapse(t,n);break}n-=t.length}$e('#e_undo').disabled=!hist.length;dirty()};
// page spacers are removed before deleting, so pasted paragraphs never get stuck on them
b.addEventListener('beforeinput',v=>{if(v.inputType==='historyUndo'){v.preventDefault();return undo()}snap(v.inputType!=='insertText');if(/^delete|Paste/.test(v.inputType)||!getSelection().isCollapsed)b.querySelectorAll('.gapf').forEach(n=>n.remove())});
b.querySelectorAll('[contenteditable]').forEach(n=>n.removeAttribute('contenteditable'));b.querySelectorAll('[style*=user-select]').forEach(n=>n.style.userSelect='');
const dirty=()=>{$e('#e_state').textContent='Menyimpan…';clearTimeout(timer);timer=setTimeout(save,600);later()};
const later=()=>{clearTimeout(lt);lt=setTimeout(layout,120)};
function layout(){if(!e.isConnected||paper.querySelector('.mhd[contenteditable=true]'))return;const G=geo(project),{o,W,H,T,B,L,R,CH}=G,GAP=T+B+18,STEP=CH+GAP;last_={...G,STEP};const top=wrap.scrollTop;Object.assign(paper.style,{width:W+'px',padding:`${T}px ${R}px ${B}px ${L}px`});
 b.querySelectorAll('.gapf').forEach(n=>n.remove());paper.querySelectorAll('.gband,.mhd,.mft').forEach(n=>n.remove());b.querySelectorAll('hr.pb').forEach(h=>h.style.height='0px');
 const y=n=>n.offsetTop+(n.offsetParent===b?b.offsetTop:0)-T;let pages=1;
 const gap=(n,at)=>{const a=document.createElement('i'),z=document.createElement('i');a.className=z.className='gapf';a.contentEditable=z.contentEditable='false';a.style.height=at+'px';z.style.cssText=`width:100%;height:${GAP}px`;/^(IMG|TABLE|HR)$/.test(n.tagName)?n.before(a,z):last?last.after(a,z):n.prepend(a,z);last=z};
 let last;
 for(const n of [...b.children]){if(n.matches('img[data-wrap=behind],img[data-wrap=front]'))continue;if(n.matches('hr.pb')){const end=pages*CH+(pages-1)*GAP;n.style.height=Math.max(0,end+GAP-y(n))+'px';pages++;continue}
  last=null;let bound=pages*CH+(pages-1)*GAP;while(y(n)+n.offsetHeight>bound&&pages<500){const whole=/^(IMG|TABLE)$/.test(n.tagName);gap(n,whole?0:Math.max(0,bound-(last?bound-STEP+GAP:y(n))));pages++;bound+=STEP}}
 paper.style.height=T+pages*STEP-GAP+B+'px';
 for(let p=0;p<pages;p++){const t=p*STEP;paper.insertAdjacentHTML('beforeend',marks(G,project,p,L,t,'m')+(p<pages-1?`<div class="gband" style="top:${t+H}px;height:${STEP-H}px"></div>`:''))}
 b.querySelectorAll('img[data-wrap=behind],img[data-wrap=front]').forEach(i=>{i.style.left=i.dataset.x+'px';i.style.top=(+i.dataset.p*STEP+ +i.dataset.y-(b.offsetTop-T))+'px'});
 b.querySelectorAll('img[data-wrap=tight],img[data-wrap=through]').forEach(i=>{i.style.shapeOutside=`url(${i.src})`;i.style.shapeMargin=i.dataset.wrap==='tight'?'6px':'0px'});
 scale=Math.min(1.4,(wrap.clientWidth-16)/W)||1;paper.style.transform=`scale(${scale})`;sizer.style.width=W*scale+'px';sizer.style.height=paper.offsetHeight*scale+'px';wrap.scrollTop=top;mark()}
const rect=n=>{const p=paper.getBoundingClientRect(),r=n.getBoundingClientRect();return{x:(r.left-p.left)/scale,y:(r.top-p.top)/scale,w:r.width/scale,h:r.height/scale,r}};
const angle=n=>parseFloat((n.style.transform.match(/rotate\(([-\d.]+)/)||[])[1])||0;
function mark(){paper.querySelector('#isel')?.remove();document.getElementById('itool')?.remove();if(!sel||!b.contains(sel))return sel=null;const q=rect(sel),s=document.createElement('div');s.id='isel';const free=/behind|front/.test(sel.dataset.wrap);
 const place=()=>{const n=rect(sel),w=sel.offsetWidth,h=sel.offsetHeight;Object.assign(s.style,{left:n.x+n.w/2-w/2+'px',top:n.y+n.h/2-h/2+'px',width:w+'px',height:h+'px',transform:`rotate(${angle(sel)}deg)`})};
 s.innerHTML='<i data-h="-1" style="left:0;top:0"></i><i data-h="1" style="left:100%;top:0"></i><i data-h="-1" style="left:0;top:100%"></i><i data-h="1" style="left:100%;top:100%"></i><i data-rot style="left:50%;top:-28px">⟳</i>';if(free)s.style.cssText='pointer-events:auto;touch-action:none;cursor:move';paper.append(s);place();
 s.onpointerdown=v=>{v.preventDefault();const h=v.target,x0=v.clientX,y0=v.clientY,w0=sel.offsetWidth,a=angle(sel)*Math.PI/180,m0=rect(sel),l0=sel.offsetLeft,t0=sel.offsetTop;s.setPointerCapture(v.pointerId);
  s.onpointermove=m=>{const dx=(m.clientX-x0)/scale,dy=(m.clientY-y0)/scale;
   if(h.hasAttribute('data-rot')){const R=m0.r;let d=Math.atan2(m.clientY-(R.top+R.height/2),m.clientX-(R.left+R.width/2))*180/Math.PI+90;if(Math.abs(d-Math.round(d/90)*90)<4)d=Math.round(d/90)*90;sel.style.transform=`rotate(${Math.round(d)}deg)`}
   else if(h.dataset.h)sel.style.width=Math.max(40,Math.min((last_.W-last_.L-last_.R),w0+h.dataset.h*(dx*Math.cos(a)+dy*Math.sin(a))))+'px';
   else if(free){sel.style.left=l0+dx+'px';sel.style.top=t0+dy+'px'}place()};
  s.onpointerup=()=>{s.onpointermove=null;if(free){const y=rect(sel).y+(rect(sel).h-sel.offsetHeight)/2,pg=Math.max(0,Math.floor(y/last_.STEP));sel.dataset.p=pg;sel.dataset.x=Math.round(sel.offsetLeft+b.offsetLeft-last_.L);sel.dataset.y=Math.round(sel.offsetTop+b.offsetTop-pg*last_.STEP-last_.T)}dirty();mark()}};
 const t=document.createElement('div');t.id='itool';t.innerHTML=['Cut','Copy','Paste','Delete','Replace','⋮'].map(x=>`<button>${x}</button>`).join('');document.body.append(t);
 t.style.left=Math.max(4,Math.min(innerWidth-t.offsetWidth-4,q.r.left+q.r.width/2-t.offsetWidth/2))+'px';t.style.top=Math.max(60,q.r.top-t.offsetHeight-34)+'px';
 t.onpointerdown=v=>v.preventDefault();t.onclick=v=>act(v.target.textContent,t)}
function act(k,t){const img=sel;if(!img)return;if(k!=='Copy'&&k!=='⋮')snap(1);if(k==='Copy'||k==='Cut')clip=img.outerHTML;if(k==='Paste'&&clip){img.insertAdjacentHTML('afterend',clip);dirty()}
 if(k==='Cut'||k==='Delete'){img.remove();sel=null;mark();dirty()}if(k==='Replace')pick(false,img);
 if(k==='⋮'){document.getElementById('wmenu')?.remove();const m=document.createElement('div');m.id='wmenu';m.innerHTML=[['inline','In Line with Text'],['square','Square'],['tight','Tight'],['through','Through'],['topbottom','Top and Bottom'],['behind','Behind Text'],['front','In Front of Text']].map(([v,n])=>`<button data-v="${v}">${(img.dataset.wrap||'inline')===v?'✓ ':''}${n}</button>`).join('');document.body.append(m);
  m.style.left=Math.max(4,t.offsetLeft+t.offsetWidth-200)+'px';m.style.top=Math.min(innerHeight*.35,t.offsetTop+44)+'px';m.onpointerdown=v=>v.preventDefault();
  m.onclick=v=>{const w=v.target.dataset.v;if(!w)return;const q=rect(img);if(w==='behind'||w==='front'){const p=Math.max(0,Math.floor(q.y/last_.STEP));img.dataset.p=p;img.dataset.x=Math.round(q.x-last_.L);img.dataset.y=Math.round(q.y-p*last_.STEP-last_.T);img.style.width=q.w+'px';b.prepend(img)}else{img.style.left=img.style.top=img.style.shapeOutside='';if((w==='square'||w==='tight'||w==='through')&&q.w>220)img.style.width='200px'}img.dataset.wrap=w;m.remove();layout();dirty()}}}
const restore=()=>{b.focus({preventScroll:true});if(range){const s=getSelection();s.removeAllRanges();s.addRange(range)}};
const insert=h=>{restore();snap(1);document.execCommand('insertHTML',false,h);dirty()};
function pick(camera,replace){const i=document.createElement('input');i.type='file';i.accept='image/*';if(camera)i.capture='environment';i.onchange=()=>{const f=i.files[0];if(f)imageEditor(f,src=>{if(replace){replace.src=src;dirty()}else insert(`<img src="${src}" alt="" data-wrap="inline" style="width:${(last_.W-last_.L-last_.R)}px"><div><br></div>`)})};i.click()}
const AL=[['justifyLeft',lines(4,10)],['justifyCenter',lines(7,10)],['justifyRight',lines(10,10)],['justifyFull',lines(4,16)]];let al=0;
function bar(){tool.innerHTML=`<button data-k="plus" class="${plus?'open':''}" aria-label="plus">${I.plus}</button>`+(plus?['img','cam','table']:['bold','italic','underline','hl','align','lay']).map(k=>`<button data-k="${k}" aria-label="${k}">${k==='align'?AL[al][1]:I[k]}</button>`).join('');state();if(plus){const x=tool.firstChild;x.classList.remove('open');x.offsetWidth;x.classList.add('open')}}
const marked=r=>[...b.querySelectorAll('[style*="255, 224, 102"]')].filter(n=>r.intersectsNode(n));
function state(){const s=getSelection(),on={};if(s.rangeCount&&b.contains(s.anchorNode)){for(const k of['bold','italic','underline'])on[k]=document.queryCommandState(k);on.hl=!!marked(s.getRangeAt(0)).length}tool.querySelectorAll('[data-k]').forEach(x=>x.classList.toggle('on',!!on[x.dataset.k]))}
bar();tool.onpointerdown=v=>v.preventDefault();
tool.onclick=v=>{const k=v.target.closest('button')?.dataset.k;if(!k)return;if(k==='plus'){plus=!plus;bar();const x=tool.firstChild;if(!plus){x.classList.add('open');x.offsetWidth;x.classList.remove('open')}return}if(k==='lay')return panel('main');if(k==='img'||k==='cam'){plus=false;bar();return pick(k==='cam')}
 if(k==='table'){const m=/(\d+)\D+(\d+)/.exec(prompt('Baris x Kolom','3x3')||'');plus=false;bar();if(m)insert(`<table><tbody>${`<tr>${'<td><br></td>'.repeat(Math.min(8,+m[2]))}</tr>`.repeat(Math.min(30,+m[1]))}</tbody></table><div><br></div>`);return}
 restore();snap(1);if(k==='align'){al=(al+1)%4;document.execCommand(AL[al][0]);bar()}else if(k==='hl'){const s=getSelection();if(!s.rangeCount)return;const r=s.getRangeAt(0);
  if(marked(r).length){if(!r.collapsed)document.execCommand('hiliteColor',false,'transparent');if(r.collapsed)marked(r).forEach(n=>n.style.backgroundColor='')}else document.execCommand('hiliteColor',false,'#ffe066')}else document.execCommand(k);dirty();state()};
const keep=()=>{const s=getSelection();if(s.rangeCount&&b.contains(s.anchorNode))range=s.getRangeAt(0).cloneRange();if(e.isConnected)state()};document.addEventListener('selectionchange',keep);
// font size in pt: selection, or the next text typed
let pt=0;const sized=()=>{if(pt)b.querySelectorAll('font[size="7"]').forEach(f=>{f.removeAttribute('size');f.style.fontSize=pt+'pt'})};
$e('#fs').onfocus=v=>v.target.value='';$e('#fs').onchange=v=>{pt=Math.max(8,Math.min(36,parseFloat(v.target.value)||12));v.target.value=pt;restore();snap(1);document.execCommand('styleWithCSS',false,false);document.execCommand('fontSize',false,'7');sized();dirty()};
b.oninput=()=>{sized();dirty()};
$e('#e_undo').innerHTML=I.undo;$e('#e_rel').innerHTML=I.rel;$e('#e_undo').onclick=undo;
const rel=document.createElement('div');rel.id='rel';e.append(rel);
$e('#e_rel').onclick=()=>{const open=rel.classList.toggle('open');e.classList.toggle('split',open);if(open){b.blur();const name=i=>esc(byId(i)?.name||'?');rel.innerHTML='<button data-x>'+I.x+'</button><h3>Relasi</h3>'+(data.filter(x=>x.type==='characters').map(x=>`<p><b>${esc(x.name)}</b>${(x.relations||[]).map(r=>`<br><small>→ ${name(r.to)}${r.type?' · '+esc(r.type):''}</small>`).join('')||[...(x.links||[])].map(l=>`<br><small>↔ ${name(l)}</small>`).join('')}</p>`).join('')||'<p>Belum ada tokoh.</p>');rel.querySelector('[data-x]').onclick=$e('#e_rel').onclick}later()};
// page layout sheet (keyboard goes down; the page above is the live preview)
function panel(view){b.blur();$e('#lay')?.remove();if(!view)return;const p=document.createElement('div');p.id='lay';const o=geo(project).o,num=(k,n)=>`<label>${n} (cm)<input type="number" step="0.1" min="0" data-n="${k}" value="${o[k]}"></label>`,row=(v,t)=>`<button data-v="${v}">${I.lay}${t}</button>`;
 p.innerHTML=`<button data-v="${view==='main'?'close':'main'}">${view==='main'?I.x:'‹'} Layout</button>`+({main:row('margin','Margins')+row('size','Size')+row('head','Header & Footer'),
 margin:num('t','Top')+num('b','Bottom')+num('l','Left')+num('r','Right'),size:Object.entries(PRE).map(([k,v])=>`<button data-p="${k}" class="${o.preset===k?'on':''}">${I.lay}${k==='A5'?'A5 Novel':'B5 Manuscript'} · ${v.w}×${v.h} cm</button>`).join('')+'<p>Custom</p>'+num('w','Lebar')+num('h','Tinggi'),
 head:num('hd','Header distance')+num('fd','Footer distance')+`<label><input type="checkbox" data-c="header" ${o.header?'checked':''}> Header</label><label><input type="checkbox" data-c="footer" ${o.footer?'checked':''}> Footer</label><label>Page number<select data-n="num">${['center','left','right','outside','none'].map(v=>`<option ${o.num===v?'selected':''}>${v}</option>`).join('')}</select></label>`})[view];
 e.insertBefore(p,tool);const set=v=>{project.layout={...geo(project).o,...v};put('projects',project);layout()};
 p.onclick=v=>{const t=v.target.closest('button');if(!t)return;if(t.dataset.p){set({preset:t.dataset.p,...PRE[t.dataset.p]});return panel('size')}panel(t.dataset.v==='close'?null:t.dataset.v)};
 p.oninput=v=>{const t=v.target,k=t.dataset.n||t.dataset.c;if(!k)return;const val=t.dataset.c?t.checked:k==='num'?t.value:parseFloat(t.value);if(val===''||Number.isNaN(val)||(/^[wh]$/.test(k)&&val<8))return;set({[k]:val,...(/^[tblrwh]$/.test(k)?{preset:'Custom'}:{})})}}
b.addEventListener('focus',()=>$e('#lay')?.remove());
b.onpaste=v=>{v.preventDefault();snap(1);b.querySelectorAll('.gapf').forEach(n=>n.remove());const t=v.clipboardData.getData('text/plain');c.hi+=count(t);document.execCommand('insertText',false,t)};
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
const marks=(G,p,i,x,top,k)=>{const{o,CW,H,HD,FD,T}=G,cls=k==='m'?['mhd','mft']:['rpn','rpn'],css=`left:${x}px;width:${CW}px;`,al=o.num==='outside'?(i%2?'left':'right'):o.num;
 return(o.header?`<div class="${cls[0]}" style="${css}top:${top+HD}px;text-align:center">${esc(p?.header||'')}</div>`:'')+(o.footer&&o.num!=='none'?`<div class="${cls[1]}" style="${css}top:${top+H-FD-20}px;text-align:${al};font-style:normal">${i+1}</div>`:'')};
let readerPid;const oldReader=openReader;openReader=function(pid,...r){readerPid=pid;return oldReader(pid,...r)};
window.atlasPages=async pid=>geo(await get('projects',pid||readerPid));
window.atlasMarks=(f,total,G,p,step,two)=>{f.querySelectorAll('.rpn').forEach(n=>n.remove());for(let i=0;i<total;i++){const x=two?Math.floor(i/2)*step+(i%2)*(G.CW+2*G.L):i*step;f.insertAdjacentHTML('beforeend',marks(G,p,i,x,-G.T,'r'))}f.querySelectorAll('img[data-p]').forEach(m=>{if(/behind|front/.test(m.dataset.wrap)){m.style.left=+m.dataset.p*step+ +m.dataset.x+'px';m.style.top=m.dataset.y+'px'}})};
})();
