// Word-like manuscript editor. Same chapter HTML and storage as before; page spacing is never saved.
(()=>{
const PRE={
 A5:{label:'A5',w:14.8,h:21,t:2,b:2,l:2,r:1.5},
 A3:{label:'A3',w:29.7,h:42,t:2.5,b:2.5,l:2.5,r:2.5},
 A6:{label:'A6',w:10.5,h:14.8,t:1.5,b:1.5,l:1.5,r:1.2},
 B5:{label:'B5',w:17.6,h:25,t:2.5,b:2.5,l:2.5,r:2},
 B6:{label:'B6',w:12.5,h:17.6,t:1.8,b:1.8,l:1.8,r:1.5},
 Letter:{label:'Letter',w:21.59,h:27.94,t:2.54,b:2.54,l:2.54,r:2.54},
 Legal:{label:'Legal',w:21.59,h:35.56,t:2.54,b:2.54,l:2.54,r:2.54},
 '5x8':{label:'5 × 8 inch',w:12.7,h:20.32,t:1.8,b:1.8,l:1.9,r:1.4},
 '5.5x8.5':{label:'5.5 × 8.5 inch',w:13.97,h:21.59,t:1.9,b:1.9,l:2,r:1.5},
 '6x9':{label:'6 × 9 inch',w:15.24,h:22.86,t:2,b:2,l:2.2,r:1.6}
},DEF={preset:'A5',w:14.8,h:21,t:2,b:2,l:2,r:1.5,hd:.8,fd:.8,header:true,footer:true,num:'center'};
const FONTS={
 Serif:[
  ['Georgia',"Georgia,'Times New Roman',serif"],
  ['Times New Roman',"'Times New Roman',Times,Georgia,serif"],
  ['Garamond',"Garamond,'Times New Roman',Georgia,serif"],
  ['Palatino Linotype',"'Palatino Linotype','Book Antiqua',Palatino,Georgia,serif"],
  ['Baskerville',"Baskerville,'Times New Roman',Georgia,serif"],
  ['Merriweather',"'Merriweather',Georgia,'Times New Roman',serif"]
 ],
 'Sans Serif':[
  ['Arial',"Arial,Helvetica,sans-serif"],
  ['Helvetica',"Helvetica,Arial,sans-serif"],
  ['Calibri',"Calibri,'Segoe UI',Arial,sans-serif"],
  ['Inter',"'Inter',system-ui,-apple-system,sans-serif"],
  ['Roboto',"'Roboto',Arial,sans-serif"],
  ['Open Sans',"'Open Sans',Arial,sans-serif"]
 ],
 Monospace:[
  ['Courier New',"'Courier New',Courier,monospace"],
  ['Consolas',"Consolas,'Courier New',monospace"]
 ],
 Display:[
  ['Playfair Display',"'Playfair Display',Georgia,'Times New Roman',serif"]
 ]
};
const FCOLORS=['#1a1a1a','#555555','#96573a','#b83227','#d97706','#2e7d32','#1d5fa7','#6b4a7c','#ffffff'];
const HLCOLORS=['#ffe066','#b7f0a4','#9ee7f5','#f7b3e8','#ffd6a5','#d8ccf5'];
const BULLETS=[['none','None',''],['disc','•','• '],['circle','◦','◦ '],['square','▪','▪ '],['diamond','◆','◆ '],['arrow','➤','➤ '],['check','✓','✓ ']];
const NUMS=[['none','None',null],['dec','1.',i=>i+'. '],['decp','1)',i=>i+') '],['rom','I.',i=>['','I','II','III','IV','V','VI','VII','VIII','IX','X'][i]+'. '],['alphaU','A.',i=>String.fromCharCode(64+((i-1)%26)+1)+'. '],['alphap','a)',i=>String.fromCharCode(96+((i-1)%26)+1)+') '],['alpha','a.',i=>String.fromCharCode(96+((i-1)%26)+1)+'. '],['romi','i.',i=>['','i','ii','iii','iv','v','vi','vii','viii','ix','x'][i]+'. ']];
const geo=p=>{const o={...DEF,...p?.layout},px=v=>Math.round(v*96/2.54),W=px(o.w),H=px(o.h),T=px(o.t),B=px(o.b),L=px(o.l),R=px(o.r);return{o,W,H,T,B,L,R,CW:Math.max(60,W-L-R),CH:Math.max(60,H-T-B),HD:px(o.hd),FD:px(o.fd)}};
window.atlasGeo=geo;
document.head.insertAdjacentHTML('beforeend',`<style>
.pg,.pg p,.pg div,.pg li,.pg .ebody{line-height:1.5!important;white-space:normal!important;text-indent:0!important;letter-spacing:normal!important}.pg{font-family:Georgia,'Times New Roman',serif;font-size:16px!important}.pg h2{font-family:'Playfair Display',Georgia,'Times New Roman',serif}.pg p,.pg div{margin:0!important}
.pg img{max-width:100%;max-height:480px;height:auto}.pg img[data-wrap],.pg img{display:inline-block;vertical-align:bottom;margin:0}
.pg img[data-wrap=square]{float:left;margin:0 12px 8px 0}.pg img[data-wrap=tight],.pg img[data-wrap=through]{float:left;margin:0 6px 2px 0}
.pg img[data-wrap=topbottom]{display:block;margin:8px auto}.pg img[data-wrap=behind],.pg img[data-wrap=front]{position:absolute;margin:0;z-index:-1}.pg img[data-wrap=front]{z-index:2}
.pg table{width:100%;border-collapse:collapse;clear:both}.pg td{border:1px solid #888;padding:0 4px;height:20px;vertical-align:top}
#editor .paper{isolation:isolate;box-shadow:none;background:var(--sheet)}#editor .paper .ebody{position:relative;z-index:0;}
#editor .paper h2{margin:0 0 20px}.gapf{float:left;clear:both;width:0;pointer-events:none;user-select:none}
#editor .paper .ebody>div,#editor .paper .ebody>p,#editor .paper .ebody>hr,#editor .paper .ebody>blockquote,#editor .paper .ebody>ul,#editor .paper .ebody>ol{clear:both}
#editor .paper .ebody [style*="justify"],#editor .paper .ebody [align="justify"]{text-align:justify!important;text-justify:inter-word}
#editor .paper hr.pb{display:block;width:100%;margin:0;border:0;background:none;clear:both;pointer-events:none;box-sizing:border-box}
#editor .paper .blankpg{min-height:1.5em}
#ecaret{position:absolute;width:2px;background:var(--accent);border-radius:1px;z-index:7;pointer-events:none;animation:ecblink 1s steps(1) infinite}
@keyframes ecblink{0%,49%{opacity:1}50%,100%{opacity:0}}
.gband{position:absolute;left:-2px;right:-2px;background:var(--bg);box-shadow:inset 0 6px 6px -6px #0005,inset 0 -6px 6px -6px #0005;z-index:3;user-select:none}
.mhd,.mft,.rpn{position:absolute;min-height:20px;line-height:20px;font:italic 12px 'Noto Serif',serif;color:#999;z-index:4;outline:0;user-select:none}.mhd[contenteditable=true]{outline:1px dashed var(--accent);user-select:text}
#editor{overflow:hidden;overscroll-behavior:contain;transition:height .24s cubic-bezier(.22,1,.36,1),top .24s cubic-bezier(.22,1,.36,1)}
#editor .eh{display:flex;align-items:center;gap:6px;flex:none;background:var(--bg)}#editor .eh #e_state{flex:1;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.eh button svg,.eh button{vertical-align:middle}
#etool button.on{background:color-mix(in srgb,var(--accent) 22%,transparent);border-radius:10px;color:var(--accent)}#etool button svg{display:block;margin:auto;transition:transform .25s}#etool [data-k=plus].open svg{transform:rotate(135deg)}.eh button:disabled{opacity:.35}
.epanel{flex:none;background:var(--sheet);border-top:1px solid var(--line);border-radius:16px 16px 0 0;box-shadow:0 -4px 18px #0002;overflow:hidden;max-height:0;opacity:0;transform:translateY(14px);padding:0 16px;pointer-events:none;transition:max-height .28s cubic-bezier(.22,1,.36,1),opacity .2s ease,transform .28s cubic-bezier(.22,1,.36,1),padding .28s cubic-bezier(.22,1,.36,1)}
.epanel.open{max-height:46%;opacity:1;transform:translateY(0);padding:10px 16px 14px;overflow-y:auto;pointer-events:auto}
.epanel .phdr{display:flex;align-items:center;justify-content:space-between;gap:8px;padding-bottom:6px;border-bottom:1px solid var(--line);margin-bottom:4px}
.epanel .phdr button{display:inline-flex;align-items:center;gap:8px;padding:6px 4px;border:0;background:none;color:var(--ink);font-weight:600;width:auto}
.epanel .phdr .pbadge{font-size:12px;color:var(--accent);font-weight:700;padding:2px 8px;border-radius:999px;background:color-mix(in srgb,var(--accent) 14%,transparent)}
#lay button.lrow{display:flex;gap:14px;align-items:center;width:100%;padding:12px 4px;border:0;border-bottom:1px solid var(--line);background:none;color:var(--ink);text-align:left;font-size:14px}
#lay button.lrow:last-child{border-bottom:0}
#lay button.lrow .lic{display:grid;place-items:center;width:28px;height:28px;flex:none;color:var(--ink)}
#lay button.lrow .ltxt{flex:1;min-width:0}#lay button.lrow .ltxt small{display:block;font-size:11.5px;color:var(--muted);font-weight:400}
#lay button.lrow .chev{color:var(--muted);font-size:18px;line-height:1}
#lay button.lrow.on{color:var(--accent);font-weight:700}
#lay label{display:inline-block;width:46%;margin:6px 2%;font-size:12px;color:var(--muted)}#lay input,#lay select{width:100%;margin:4px 0;color:var(--ink)}
#fnt .fstep{display:flex;align-items:center;gap:10px;padding:10px 0 6px}
#fnt .fstep button{width:40px;height:40px;border-radius:10px;border:1px solid var(--line);background:var(--bg);color:var(--ink);font-size:20px;line-height:1;padding:0;flex:none}
#fnt .fstep input[type=number]{width:64px;text-align:center;font-size:18px;font-weight:700;padding:6px 0;border-bottom:2px solid var(--accent);flex:none}
#fnt .fstep input[type=range]{flex:1;padding:0;border:0;accent-color:var(--accent);min-width:0}
#fnt .fgrid{display:flex;flex-wrap:wrap;gap:6px;padding:8px 0 2px}
#fnt .fgrid button{min-width:44px;padding:7px 8px;border-radius:10px;border:1px solid var(--line);background:var(--bg);color:var(--ink);font-size:13px;font-weight:600}
#fnt .ftop{display:flex;align-items:center;border-bottom:1px solid var(--line);margin:0 -16px;padding:0 16px}
#fnt .ftop button{padding:12px 0;border:0;background:none;color:var(--ink);font-size:15px;text-align:left}
#fnt .ftop .ffname{flex:1;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#fnt .ftop .ffsize{min-width:48px;text-align:right;font-weight:600;padding-left:14px;border-left:1px solid var(--line)}
#fnt .fmtbar{display:flex;margin:0 -16px;border-bottom:1px solid var(--line)}
#fnt .fmtbar button{flex:1;height:46px;border:0;border-right:1px solid var(--line);background:none;color:var(--ink);font-size:18px;border-radius:0}
#fnt .fmtbar button:last-child{border-right:0}
#fnt .fmtbar button.on{background:color-mix(in srgb,var(--accent) 22%,transparent);color:var(--accent)}
#fnt .frow .ficon{width:26px;display:grid;place-items:center;margin-right:10px;flex:none}
#fnt .frow .fsep{width:1px;height:18px;background:var(--line);margin:0 10px 0 auto}
#fnt .fgrid button.on{background:var(--accent);color:var(--sheet);border-color:var(--accent)}
#fnt .fmtrow{display:flex;gap:4px;padding:6px 0;border-bottom:1px solid var(--line)}
#fnt .fmtrow button{flex:1;height:38px;border-radius:8px;border:1px solid var(--line);background:var(--bg);color:var(--ink);font-size:15px}
#fnt .fmtrow button.on{background:color-mix(in srgb,var(--accent) 22%,transparent);border-color:var(--accent);color:var(--accent)}
#fnt .frow{display:flex;align-items:center;justify-content:space-between;width:100%;padding:10px 4px;border:0;border-bottom:1px solid var(--line);background:none;color:var(--ink);font-size:13.5px;text-align:left}
#fnt .frow:last-child{border-bottom:0}
#fnt .frow small{color:var(--muted);font-size:12px;margin-left:auto;margin-right:8px}
#fnt .fcat{font-size:11px;font-weight:700;letter-spacing:.6px;text-transform:uppercase;color:var(--muted);padding:10px 4px 4px}
#fnt .cgrid{display:flex;flex-wrap:wrap;gap:8px;padding:10px 0}
#fnt .csw{width:34px;height:34px;border-radius:50%;border:2px solid var(--line);padding:0;flex:none}
#fnt .lgrid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;padding:10px 0}
#fnt .lgrid button{min-height:48px;border-radius:10px;border:1px solid var(--line);background:var(--bg);color:var(--ink);font-size:15px;font-weight:600;padding:4px}
#relback{position:fixed;inset:0;z-index:13;background:#0006;backdrop-filter:blur(2px);opacity:0;pointer-events:none;transition:opacity .25s ease;touch-action:none}
#relback.open{opacity:1;pointer-events:auto}
#rel{position:fixed;top:50%;left:50%;width:min(460px,94vw);height:min(82vh,700px);z-index:14;display:flex;flex-direction:column;border-radius:16px;border:1px solid var(--line);box-shadow:0 18px 48px #0007;overflow:hidden;opacity:0;pointer-events:none;transform:translate(-50%,-46%) scale(.96);transition:transform .28s cubic-bezier(.22,1,.36,1),opacity .22s ease;touch-action:none;overscroll-behavior:contain;background:var(--bg);color:var(--ink)}
#rel.open{opacity:1;pointer-events:auto;transform:translate(-50%,-50%) scale(1)}
#rel .rhdr{display:flex;align-items:center;gap:4px;padding:8px 10px;border-bottom:1px solid var(--line);background:var(--sheet);flex:none}
#rel .rhdr h3{margin:0 auto 0 4px;font-size:15px;font-family:'Noto Serif',serif;color:var(--ink)}
#rel .rhdr button{min-width:32px;height:32px;padding:0 8px;border-radius:8px;border:1px solid var(--line);background:var(--bg);color:var(--ink);font-size:13px;line-height:1}
#rel .rhdr .rz{min-width:44px;font-variant-numeric:tabular-nums;font-size:12px}
#rel .rchips{display:flex;gap:4px;overflow-x:auto;padding:6px 10px;border-bottom:1px solid var(--line);background:var(--sheet);flex:none;white-space:nowrap}
#rel .rchips button{padding:5px 10px;border-radius:999px;font-size:12px;border:1px solid var(--line);background:transparent;color:var(--ink)}
#rel .rchips button.on{background:var(--accent);border-color:var(--accent);color:var(--sheet);font-weight:600}
#rel .rel-stage{position:relative;flex:1;min-height:0;overflow:hidden;touch-action:none;overscroll-behavior:contain;background:radial-gradient(var(--line) 1px,transparent 1px) 0 0/22px 22px}
#rel .rel-stage svg{width:100%;height:100%;display:block;touch-action:none;user-select:none}
#rel .rel-stage text{text-anchor:middle;font:12.5px 'Noto Serif',Georgia,serif;fill:var(--ink);stroke:var(--bg);stroke-width:4px;paint-order:stroke}
#rel .rel-stage .n circle,#rel .rel-stage .n path{fill:var(--sheet);fill:color-mix(in srgb,currentColor 24%,var(--sheet));stroke:currentColor;stroke-width:2}
#rel .rel-stage .e path{fill:none;stroke:currentColor;stroke-width:2}
#rel .rel-stage .e path.hit{stroke:transparent;stroke-width:22;pointer-events:stroke}
#rel .rel-stage .e text{fill:currentColor;font-size:11px;font-weight:700}
#rel .rfoot{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 10px;border-top:1px solid var(--line);background:var(--sheet);font-size:10.5px;flex:none;overflow-x:auto;white-space:nowrap}
#rel .rfoot .rleg{display:flex;gap:8px;align-items:center}
#rel .rfoot .rleg span{display:inline-flex;align-items:center;gap:2px}
#rel .rfoot .rleg svg{width:10px;height:10px;fill:currentColor}
#rel .rfoot .rhint{opacity:.7;font-style:italic}
#etool{flex:none;display:flex;justify-content:center;align-items:center;gap:2px;margin:6px auto calc(8px + env(safe-area-inset-bottom,0px));padding:4px 6px;border-radius:28px;background:var(--sheet);box-shadow:0 2px 12px #0004;max-width:calc(100% - 14px);width:min(420px,calc(100% - 14px));box-sizing:border-box;transition:margin-bottom .24s cubic-bezier(.22,1,.36,1),transform .24s cubic-bezier(.22,1,.36,1),box-shadow .24s ease}
#editor.kb #etool{margin-bottom:14px;box-shadow:0 4px 16px #0003}
#etool button,#itool button{flex:1;min-width:34px;max-width:48px;min-height:40px;padding:0 2px;border:0;background:none;color:var(--ink);font-size:17px;border-radius:10px;transition:background-color .18s ease,color .18s ease,transform .14s ease}
#etool button:active{transform:scale(.92)}
#isel{position:absolute;border:1px solid #2b7de9;z-index:6;pointer-events:none}#isel i{position:absolute;width:18px;height:18px;margin:-9px;border-radius:50%;background:#fff;border:2px solid #2b7de9;pointer-events:auto;touch-action:none;font:12px/14px sans-serif;text-align:center;color:#2b7de9}
#itool,#wmenu{position:fixed;z-index:12;background:var(--sheet);border-radius:10px;box-shadow:0 3px 16px #0006;display:flex;max-width:96vw;overflow-x:auto}#itool button{font-size:13px;min-width:48px;flex:none}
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
const I={
 plus:ic('<path d="M12 5v14M5 12h14"/>'),
 x:ic('<path d="M6 6l12 12M18 6L6 18"/>'),
 bold:ic('<path d="M7 5h6a3.5 3.5 0 010 7H7zM7 12h7a3.5 3.5 0 010 7H7z"/>'),
 italic:ic('<path d="M10 5h8M6 19h8M14 5l-4 14"/>'),
 underline:ic('<path d="M7 4v7a5 5 0 0010 0V4M6 20h12"/>'),
 undo:ic('<path d="M9 14L4 9l5-5M4 9h10a6 6 0 010 12h-3"/>'),
 rel:ic('<path d="M3 12h6M9 6v12M9 6h11M9 18h11"/>'),
 lay:ic('<rect x="5" y="3" width="14" height="18"/><path d="M9 3v18M15 3v18M5 7h14M5 17h14"/>'),
 layMargin:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3v18M15 3v18M5 7h14M5 17h14" stroke="#4da6ff" stroke-width="1.5"/><rect x="5" y="3" width="14" height="18" stroke="currentColor" stroke-width="1.6"/></svg>',
 laySize:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M8 6h7l4 4v11H8zM15 6v4h4" stroke="currentColor" stroke-width="1.6"/><path d="M8 3h11M8 1.8v2.4M19 1.8v2.4M4.5 6v15M3.3 6h2.4M3.3 21h2.4" stroke="#4da6ff" stroke-width="1.6"/></svg>',
 layBreak:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M6 4v5h12V4M6 20v-5h12v5" stroke="currentColor" stroke-width="1.6"/><path d="M3 12h18" stroke="#4da6ff" stroke-width="1.6" stroke-dasharray="2.5 2.5"/></svg>',
 layPage:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h8l4 4v14H6zM14 3v4h4" stroke="currentColor" stroke-width="1.6"/><path d="M12 11v6M9 14h6" stroke="#4da6ff" stroke-width="1.7"/></svg>',
 font:ic('<path d="M3.5 19L8.5 5l5 14M5.4 14h6.2"/><path d="M16 12.2c.6-1 1.6-1.4 2.8-1.2 1.2.2 1.9 1 1.9 2.3V19M20.7 15c-1-.3-2.1-.4-3-.1-1 .3-1.7 1-1.7 2.1 0 1.2 1 2 2.2 2 1.2 0 2-.7 2.5-1.6"/>'),
 hl:ic('<path d="M5 3v6h14V3M7 9v4h10V9M8 13v8l8-4v-4"/>'),
 img:ic('<rect x="4" y="4" width="16" height="16" rx="2"/><circle cx="15" cy="9" r="1.5"/><path d="M5 19l7-7 7 7"/>'),
 cam:ic('<path d="M3 9a2 2 0 012-2h2l2-3h6l2 3h2a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><circle cx="12" cy="13" r="3.5"/>'),
 table:ic('<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>')
};
const FSIZES=[8,9,10,11,12,14,16,18,20,24,28,32,36];
const oldOpen=openEditor;
openEditor=async function(id){const c=await get('chapters',id),project=await get('projects',c.pid);if(isComic(project))return oldOpen(id);
const count0=h=>(Object.assign(document.createElement('div'),{innerHTML:h}).textContent.match(/\S+/g)||[]).length;
const e=document.createElement('div'),vk=navigator.virtualKeyboard,vv=window.visualViewport;e.id='editor';
e.innerHTML=`<div class="eh"><button id="e_back" aria-label="Selesai">✓</button><small id="e_state">${count0(c.html)} kata • tersimpan</small><button id="e_undo" title="Undo" aria-label="Undo" disabled></button><button id="e_rel" title="Relasi" aria-label="Relasi"></button></div><div class="ewrap"><div class="sizer"><div class="paper pg"><h2>${esc(c.title)}</h2><div class="ebody" contenteditable="true" data-ph="Mulai menulis…">${c.html}</div></div></div></div><div id="etool"></div>`;
document.body.append(e);const $e=s=>e.querySelector(s),b=$e('.ebody'),paper=$e('.paper'),wrap=$e('.ewrap'),sizer=$e('.sizer'),tool=$e('#etool');
let last_=geo(project),timer,range,sel=null,scale=1,plus=false,lt,pt=12,openPanel='';
const count=t=>(t.match(/\S+/g)||[]).length;c.hi=Math.max(c.hi||0,count(b.innerText));
const html=()=>{const x=b.cloneNode(true);x.querySelectorAll('.gapf').forEach(n=>n.remove());x.querySelectorAll('hr.pb').forEach(h=>h.style.height='');return x.innerHTML};
const save=()=>{clearTimeout(timer);c.html=html();c.words=count(b.innerText);if(c.words>c.hi){atlaWords(c.words-c.hi);c.hi=c.words}return put('chapters',c).then(()=>$e('#e_state').textContent=c.words+' kata • tersimpan')};
// own history: 5 steps, caret restored by character offset
const hist=[];let stamp=0;
const caret=()=>{const s=getSelection();if(!s.rangeCount||!b.contains(s.anchorNode))return 0;const r=document.createRange();r.selectNodeContents(b);r.setEnd(s.anchorNode,s.anchorOffset);return r.toString().length};
const snap=force=>{if(!force&&Date.now()-stamp<900)return;stamp=Date.now();const h=html();if(hist.at(-1)?.h===h)return;hist.push({h,c:caret()});if(hist.length>5)hist.shift();$e('#e_undo').disabled=false};
const undo=()=>{const x=hist.pop();if(!x)return;b.innerHTML=x.h;sel=null;stamp=0;let n=x.c;const w=document.createTreeWalker(b,4);let t;while((t=w.nextNode())){if(n<=t.length){getSelection().collapse(t,n);break}n-=t.length}$e('#e_undo').disabled=!hist.length;dirty()};
// Only remove page spacers adjacent to the caret/selection so earlier pages don't collapse and jump!
const removeNearGaps=()=>{const s=getSelection();if(!s.rangeCount||!b.contains(s.anchorNode))return;if(!s.isCollapsed){const r=s.getRangeAt(0);b.querySelectorAll('.gapf').forEach(n=>{if(r.intersectsNode(n))n.remove()});return}let node=s.anchorNode;if(node.nodeType===3){if(s.anchorOffset>0)return;while(node&&node!==b&&!node.previousSibling)node=node.parentNode}let prev=node===b?b.childNodes[s.anchorOffset-1]:node?.previousSibling;while(prev&&prev.classList?.contains('gapf')){const rm=prev;prev=prev.previousSibling;rm.remove()}if(prev&&prev.lastChild?.classList?.contains('gapf')){while(prev.lastChild?.classList?.contains('gapf'))prev.lastChild.remove()}};
b.addEventListener('beforeinput',v=>{if(v.inputType==='historyUndo'){v.preventDefault();return undo()}snap(v.inputType!=='insertText');if(/Paste/.test(v.inputType))b.querySelectorAll('.gapf').forEach(n=>n.remove());else if(/^delete/.test(v.inputType)||!getSelection().isCollapsed)removeNearGaps()});
b.querySelectorAll('[contenteditable]').forEach(n=>n.removeAttribute('contenteditable'));b.querySelectorAll('[style*=user-select]').forEach(n=>n.style.userSelect='');
// Convert any old non-editable .mtab spans into normal editable EM spaces (3em = 1.27cm, MS Word tab stop)
b.querySelectorAll('.mtab').forEach(n=>n.replaceWith(document.createTextNode('\u2003\u2003\u2003')));
const dirty=()=>{$e('#e_state').textContent='Menyimpan…';clearTimeout(timer);timer=setTimeout(save,600);later(180)};
const later=(ms=120)=>{clearTimeout(lt);lt=setTimeout(layout,ms)};
const caretY=()=>{const s=getSelection();if(!s.rangeCount||document.activeElement!==b||!b.contains(s.anchorNode))return null;const r=s.getRangeAt(0).cloneRange();r.collapse(true);const rect=r.getClientRects()[0]||r.getBoundingClientRect();if(!rect||(!rect.height&&!rect.top))return null;return rect.top-wrap.getBoundingClientRect().top};
function layout(){if(!e.isConnected||paper.querySelector('.mhd[contenteditable=true]'))return;const G=geo(project),{o,W,H,T,B,L,R,CH}=G,GAP=T+B+18,STEP=CH+GAP;last_={...G,STEP};const top=wrap.scrollTop,cy0=caretY();Object.assign(paper.style,{width:W+'px',padding:`${T}px ${R}px ${B}px ${L}px`});
 b.querySelectorAll('.gapf').forEach(n=>n.remove());paper.querySelectorAll('.gband,.mhd,.mft').forEach(n=>n.remove());b.querySelectorAll('hr.pb').forEach(h=>{h.style.height='0px';if(h.parentNode!==b){const blk=h.closest('.ebody > *');if(blk&&blk!==h){const rng=document.createRange();rng.setStartAfter(h);rng.setEndAfter(blk.lastChild||h);const frag=rng.extractContents();blk.after(h);if(frag.textContent.trim()||frag.querySelector('img,table,hr,br')){const dv=document.createElement('div');dv.append(frag);h.after(dv)}}}});
 const y=n=>n.offsetTop+(n.offsetParent===b?b.offsetTop:0)-T;let pages=1;
 const gap=(n,at,zh)=>{const a=document.createElement('i'),z=document.createElement('i');a.className=z.className='gapf';a.contentEditable=z.contentEditable='false';a.style.height=at+'px';z.style.cssText=`width:100%;height:${zh}px`;/^(IMG|TABLE|HR)$/.test(n.tagName)?n.before(a,z):last?last.after(a,z):n.prepend(a,z);last=z};
 let last;
 for(const n of [...b.children]){if(n.matches('img[data-wrap=behind],img[data-wrap=front]'))continue;if(n.matches('hr.pb')){const ny=Math.max(0,y(n)),cur=Math.max(pages,Math.floor(ny/STEP)+1),h=Math.min(STEP,Math.max(0,cur*STEP-ny));n.style.height=h+'px';pages=cur+1;last=null;continue}
  last=null;let bound=pages*CH+(pages-1)*GAP;const lh=parseFloat(getComputedStyle(n).lineHeight)||24;while(y(n)+n.offsetHeight>bound&&pages<500){const whole=/^(IMG|TABLE)$/.test(n.tagName);const raw=Math.max(0,bound-(last?bound-STEP+GAP:y(n)));const at=whole?0:Math.max(0,Math.floor(raw/lh)*lh);const zh=GAP+(raw-at);gap(n,at,zh);pages++;bound+=STEP}}
 paper.style.height=T+pages*STEP-GAP+B+'px';
 for(let p=0;p<pages;p++){const t=p*STEP;paper.insertAdjacentHTML('beforeend',marks(G,project,p,L,t,'m')+(p<pages-1?`<div class="gband" style="top:${t+H}px;height:${STEP-H}px"></div>`:''))}
 b.querySelectorAll('img[data-wrap=behind],img[data-wrap=front]').forEach(i=>{i.style.left=i.dataset.x+'px';i.style.top=(+i.dataset.p*STEP+ +i.dataset.y-(b.offsetTop-T))+'px'});
 b.querySelectorAll('img[data-wrap=tight],img[data-wrap=through]').forEach(i=>{i.style.shapeOutside=`url(${i.src})`;i.style.shapeMargin=i.dataset.wrap==='tight'?'6px':'0px'});
 scale=Math.min(1.4,(wrap.clientWidth-16)/W)||1;paper.style.transform=`scale(${scale})`;sizer.style.width=W*scale+'px';sizer.style.height=paper.offsetHeight*scale+'px';
 if(cy0!==null){const cy1=caretY();if(cy1!==null&&Math.abs(cy1-cy0)>2)wrap.scrollTop=top+(cy1-cy0);else wrap.scrollTop=top}else wrap.scrollTop=top;
 mark();showCaret()}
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
function bar(){tool.innerHTML=`<button data-k="plus" class="${plus?'open':''}" aria-label="plus">${I.plus}</button>`+(plus?['img','cam','table']:['bold','italic','underline','hl','align','font','lay']).map(k=>`<button data-k="${k}" aria-label="${k}">${k==='align'?AL[al][1]:I[k]}</button>`).join('');state();if(plus){const x=tool.firstChild;x.classList.remove('open');x.offsetWidth;x.classList.add('open')}}
const marked=r=>[...b.querySelectorAll('[style*="255, 224, 102"],[style*="ffe066" i]')].filter(n=>r.intersectsNode(n));
function state(){const s=getSelection(),on={font:openPanel==='font',lay:openPanel==='lay'};if(s.rangeCount&&b.contains(s.anchorNode)){for(const k of['bold','italic','underline'])on[k]=document.queryCommandState(k);on.hl=!!marked(s.getRangeAt(0)).length}tool.querySelectorAll('[data-k]').forEach(x=>x.classList.toggle('on',!!on[x.dataset.k]))}
bar();tool.onpointerdown=v=>v.preventDefault();
tool.onclick=v=>{const k=v.target.closest('button')?.dataset.k;if(!k)return;if(k==='plus'){plus=!plus;bar();const x=tool.firstChild;if(!plus){x.classList.add('open');x.offsetWidth;x.classList.remove('open')}return}
 if(k==='lay'){if(openPanel==='lay')return closePanel();return showLayout('main')}
 if(k==='font'){if(openPanel==='font')return closePanel();return showFont()}
 if(k==='img'||k==='cam'){plus=false;bar();return pick(k==='cam')}
 if(k==='table'){const m=/(\d+)\D+(\d+)/.exec(prompt('Baris x Kolom','3x3')||'');plus=false;bar();if(m)insert(`<table><tbody>${`<tr>${'<td><br></td>'.repeat(Math.min(8,+m[2]))}</tr>`.repeat(Math.min(30,+m[1]))}</tbody></table><div><br></div>`);return}
 restore();snap(1);if(k==='align'){al=(al+1)%4;const val=['left','center','right','justify'][al];document.execCommand('styleWithCSS',false,true);document.execCommand(AL[al][0]);const s=getSelection();if(s.rangeCount&&b.contains(s.anchorNode)){const topBlk=n=>{while(n&&n!==b&&n.parentNode!==b)n=n.parentNode;return n&&n!==b&&n.nodeType===1?n:null};const r=s.getRangeAt(0),a=topBlk(r.startContainer),z=topBlk(r.endContainer);if(a&&z){let cur=a;while(cur){if(!cur.classList.contains('gapf')&&!cur.matches('hr.pb')){cur.style.textAlign=val;cur.removeAttribute('align');cur.querySelectorAll?.('[style*="text-align"]').forEach(ch=>ch.style.textAlign='')}if(cur===z)break;cur=cur.nextSibling}}}bar()}else if(k==='hl'){const s=getSelection();if(!s.rangeCount)return;const r=s.getRangeAt(0);
  if(marked(r).length){if(!r.collapsed)document.execCommand('hiliteColor',false,'transparent');if(r.collapsed)marked(r).forEach(n=>n.style.backgroundColor='')}else document.execCommand('hiliteColor',false,'#ffe066')}else document.execCommand(k);dirty();state()};
const keep=()=>{const s=getSelection();if(s.rangeCount&&b.contains(s.anchorNode))range=s.getRangeAt(0).cloneRange();if(e.isConnected)state()};document.addEventListener('selectionchange',keep);
// Ghost blinking caret shown while Layout/Font panel blurs the editor
const showCaret=()=>{paper.querySelector('#ecaret')?.remove();if(!openPanel||!range||!b.contains(range.startContainer))return;try{const rc=range.cloneRange();rc.collapse(true);const r=rc.getClientRects()[0]||rc.getBoundingClientRect(),pr=paper.getBoundingClientRect();if(!r||(!r.height&&!r.top))return;const dot=document.createElement('i');dot.id='ecaret';dot.style.cssText=`left:${(r.left-pr.left)/scale}px;top:${(r.top-pr.top)/scale}px;height:${Math.max(16,r.height/scale)}px`;paper.append(dot)}catch(err){}};
// Smooth bottom sheet helper for Layout & Font panels
let panelTimer;
function closePanel(){clearTimeout(panelTimer);openPanel='';paper.querySelector('#ecaret')?.remove();state();const old=e.querySelector('.epanel');if(!old)return;old.classList.remove('open');panelTimer=setTimeout(()=>old.remove(),280)}
function mountPanel(el,kind){clearTimeout(panelTimer);const old=e.querySelector('.epanel');const reuse=old&&old.id===el.id;if(old&&!reuse)old.remove();openPanel=kind;state();showCaret();if(reuse){old.innerHTML=el.innerHTML;return old}e.insertBefore(el,tool);void el.offsetHeight;requestAnimationFrame(()=>{el.classList.add('open');setTimeout(showCaret,60)});return el}
// Font & Formatting panel: Size, Font Family, Color, Highlight, Bullets, Numbering
let ptSet=0,curFont='Georgia';const sized=()=>{if(ptSet)b.querySelectorAll('font[size="7"]').forEach(f=>{f.removeAttribute('size');f.style.fontSize=ptSet+'pt'})};
const applyPt=val=>{pt=Math.max(8,Math.min(36,Math.round((parseFloat(val)||12)*2)/2));ptSet=pt;restore();snap(1);document.execCommand('styleWithCSS',false,false);document.execCommand('fontSize',false,'7');sized();dirty();const p=$e('#fnt');if(p){const bg=p.querySelector('.pbadge');if(bg)bg.textContent=pt+' pt';const ni=p.querySelector('input[type=number]');if(ni)ni.value=pt;const ri=p.querySelector('input[type=range]');if(ri)ri.value=pt;p.querySelectorAll('.fgrid button').forEach(btn=>btn.classList.toggle('on',+btn.dataset.pt===pt))}};
const applyFont=(name,stack)=>{curFont=name;restore();snap(1);document.execCommand('styleWithCSS',false,true);document.execCommand('fontName',false,stack);project.font=name;put('projects',project);dirty();showFont('main')};
const applyList=prefix=>{restore();snap(1);const s=getSelection();if(!s.rangeCount)return;const txt=s.getRangeAt(0).toString();if(prefix){const lines=txt.split('\n');const out=lines.map((l,i)=>prefix(i+1)+l.replace(/^([•◦▪◆➤✓]\s+|\d+[.)]\s+|[ivxIVX]+\.\s+|[a-zA-Z][.)]\s+)/,'')).join('\n');document.execCommand('insertText',false,out)}else{const out=txt.replace(/^([•◦▪◆➤✓]\s+|\d+[.)]\s+|[ivxIVX]+\.\s+|[a-zA-Z][.)]\s+)/gm,'');document.execCommand('insertText',false,out)}dirty()};
function showFont(view='main'){b.blur();const el=document.createElement('div');el.id='fnt';el.className='epanel';
 const titles={main:'Font',size:'Font Size',family:'Font Family',color:'Font Color',hl:'Highlight',bullets:'Bullets',nums:'Numbering'};
 let body='',hdr='';
 if(view==='main'){
  const fmt=k=>document.queryCommandState(k)?'on':'';
  const hlIco='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z"/></svg>';
  const colIco='<span style="display:grid;place-items:center;line-height:1;font-weight:700;font-size:15px">A<i style="display:block;width:16px;height:3px;background:#e53935;margin-top:1px;border-radius:1px"></i></span>';
  body=`<div class="ftop"><button class="ffname" data-view="family" style="font-family:${esc(curFont)}">${esc(curFont)}</button><button class="ffsize" data-view="size">${pt}</button></div>`+
   `<div class="fmtbar"><button data-cmd="bold" class="${fmt('bold')}"><b>B</b></button><button data-cmd="italic" class="${fmt('italic')}"><i>I</i></button><button data-cmd="underline" class="${fmt('underline')}"><u>U</u></button><button data-cmd="strikeThrough" class="${fmt('strikeThrough')}"><s>ab</s></button></div>`+
   `<button class="frow" data-view="hl"><span class="ficon">${hlIco}</span><span>Highlight</span><span class="fsep"></span><span>›</span></button>`+
   `<button class="frow" data-view="color"><span class="ficon">${colIco}</span><span>Font Color</span><span class="fsep"></span><span>›</span></button>`+
   `<button class="frow" data-view="bullets"><span class="ficon">•</span><span>Bullets</span><span class="fsep"></span><span>›</span></button>`+
   `<button class="frow" data-view="nums"><span class="ficon" style="font-size:12px;font-weight:700">1.</span><span>Numbering</span><span class="fsep"></span><span>›</span></button>`;
 }else if(view==='size'){
  hdr=`<div class="phdr"><button data-v="main">‹ Font Size</button><span class="pbadge">${pt} pt</span></div>`;
  body=`<div class="fstep"><button data-d="-1" aria-label="Perkecil">−</button><input type="number" min="8" max="36" step="0.5" value="${pt}" inputmode="decimal"><input type="range" min="8" max="36" step="1" value="${pt}"><button data-d="1" aria-label="Perbesar">+</button></div>`+
   `<div class="fgrid">${FSIZES.map(n=>`<button data-pt="${n}" class="${pt===n?'on':''}">${n}</button>`).join('')}</div>`;
 }else if(view==='family'){
  hdr=`<div class="phdr"><button data-v="main">‹ Font</button><span class="pbadge">${esc(curFont)}</span></div>`;
  body=Object.entries(FONTS).map(([cat,list])=>`<div class="fcat">${cat}</div>`+list.map(([n,st])=>`<button class="frow" data-fn="${esc(n)}" data-st="${esc(st)}"><span style="font-family:${st};font-size:15px">${esc(n)}</span><small>${curFont===n?'✓':''}</small></button>`).join('')).join('');
 }else if(view==='color'){
  hdr=`<div class="phdr"><button data-v="main">‹ Font Color</button></div>`;
  body=`<div class="cgrid">${FCOLORS.map(c=>`<button class="csw" data-col="${c}" style="background:${c}" aria-label="${c}"></button>`).join('')}<label style="display:inline-flex;align-items:center;gap:6px;font-size:12px">Custom <input type="color" id="fColPick" value="#96573a" style="width:40px;height:32px;border:0;padding:0"></label></div><button class="frow" data-col="">Reset warna default</button>`;
 }else if(view==='hl'){
  hdr=`<div class="phdr"><button data-v="main">‹ Highlight</button></div>`;
  body=`<div class="cgrid">${HLCOLORS.map(c=>`<button class="csw" data-hl="${c}" style="background:${c}" aria-label="${c}"></button>`).join('')}</div><button class="frow" data-hl="transparent">Hapus highlight</button>`;
 }else if(view==='bullets'){
  hdr=`<div class="phdr"><button data-v="main">‹ Bullets</button></div>`;
  body=`<div class="lgrid">${BULLETS.map(([k,lbl,ch])=>`<button data-bul="${esc(ch)}">${lbl}</button>`).join('')}</div>`;
 }else if(view==='nums'){
  hdr=`<div class="phdr"><button data-v="main">‹ Numbering</button></div>`;
  body=`<div class="lgrid">${NUMS.map(([k,lbl])=>`<button data-num="${k}">${lbl}</button>`).join('')}</div>`;
 }
 el.innerHTML=hdr+body;
 const p=mountPanel(el,'font');
 p.onclick=v=>{const t=v.target.closest('button');if(!t)return;
  if(t.dataset.v==='close')return closePanel();
  if(t.dataset.v==='main')return showFont('main');
  if(t.dataset.view)return showFont(t.dataset.view);
  if(t.dataset.pt)return applyPt(t.dataset.pt);
  if(t.dataset.d)return applyPt(pt+ +t.dataset.d);
  if(t.dataset.cmd){restore();snap(1);document.execCommand(t.dataset.cmd);dirty();return showFont('main')}
  if(t.dataset.fn)return applyFont(t.dataset.fn,t.dataset.st);
  if('col'in t.dataset){restore();snap(1);document.execCommand('styleWithCSS',false,true);document.execCommand('foreColor',false,t.dataset.col||'inherit');dirty();return closePanel()}
  if(t.dataset.hl){restore();snap(1);document.execCommand('styleWithCSS',false,true);document.execCommand('hiliteColor',false,t.dataset.hl);dirty();return closePanel()}
  if('bul'in t.dataset){const ch=t.dataset.bul;applyList(ch?()=>ch:null);return closePanel()}
  if(t.dataset.num){const f=NUMS.find(x=>x[0]===t.dataset.num)?.[2];applyList(f||null);return closePanel()}};
 const rg=p.querySelector('input[type=range]');if(rg)rg.oninput=v=>applyPt(v.target.value);
 const nb=p.querySelector('input[type=number]');if(nb)nb.onchange=v=>applyPt(v.target.value);
 const cp=p.querySelector('#fColPick');if(cp)cp.onchange=v=>{restore();snap(1);document.execCommand('styleWithCSS',false,true);document.execCommand('foreColor',false,v.target.value);dirty()}}
// Plain editable EM spaces (3em = 48px = 1.27cm, exact MS Word default tab stop) — never blocks cursor or backspace
const TAB='\u2003\u2003\u2003';
const insertTab=(replaceRange)=>{const s=getSelection();if(!s.rangeCount)return;if(replaceRange){s.removeAllRanges();s.addRange(replaceRange)}document.execCommand('insertText',false,TAB);if(s.rangeCount)range=s.getRangeAt(0).cloneRange()};
b.addEventListener('keydown',v=>{if(v.key==='Tab'){v.preventDefault();snap(1);insertTab();dirty()}});
b.oninput=ev=>{sized();if(ev.inputType!=='deleteContentBackward'&&ev.inputType!=='deleteContentForward'){const s=getSelection();if(s.rangeCount&&s.isCollapsed&&b.contains(s.anchorNode)){const n=s.anchorNode,off=s.anchorOffset;if(n.nodeType===3&&off>=3&&/^[ \u00a0]{3}$/.test(n.data.slice(off-3,off))){const r=document.createRange();r.setStart(n,off-3);r.setEnd(n,off);snap(1);insertTab(r)}}}dirty()};
// Layout panel: Margins, Size, and Breaks only, with reference-style icons
function showLayout(view){b.blur();if(!view)return closePanel();const el=document.createElement('div');el.id='lay';el.className='epanel';const o=geo(project).o;
 const num=(k,n)=>`<label>${n} (cm)<input type="number" step="0.1" min="0" data-n="${k}" value="${o[k]}"></label>`;
 const row=(v,icon,t,sub)=>`<button class="lrow" data-v="${v}"><span class="lic">${icon}</span><span class="ltxt">${t}${sub?`<small>${sub}</small>`:''}</span><span class="chev">›</span></button>`;
 const titles={main:'Layout',margin:'Margins',size:'Size',break:'Breaks'};
 const pbCount=b.querySelectorAll('hr.pb').length;
 el.innerHTML=`<div class="phdr"><button data-v="${view==='main'?'close':'main'}">${view==='main'?I.x:'‹'} ${titles[view]}</button><span class="pbadge">${esc(o.preset)}</span></div>`+({
  main:row('margin',I.layMargin,'Margins',`${o.t} / ${o.b} / ${o.l} / ${o.r} cm`)+row('size',I.laySize,'Size',`${o.w} × ${o.h} cm`)+row('break',I.layBreak,'Breaks',pbCount?`${pbCount} page break`:'Sisipkan pemisah halaman'),
  margin:num('t','Top')+num('b','Bottom')+num('l','Left')+num('r','Right'),
  size:Object.entries(PRE).map(([k,v])=>`<button class="lrow ${o.preset===k?'on':''}" data-p="${k}"><span class="lic">${I.laySize}</span><span class="ltxt">${esc(v.label)}<small>${v.w} × ${v.h} cm</small></span><span class="chev">${o.preset===k?'✓':''}</span></button>`).join('')+'<div style="padding:8px 0 0;font-size:12px;color:var(--muted)">Custom Size</div>'+num('w','Lebar')+num('h','Tinggi'),
  break:row('addpb',I.layBreak,'Page Break','Pindahkan teks setelah kursor ke halaman baru')+row('addpg',I.layPage,'Add Page','Tambahkan 1 halaman kosong baru')+(pbCount?row('rmpb',I.x,'Hapus Page Break terakhir',`Tersedia ${pbCount} page break`):'')
 })[view];
 const p=mountPanel(el,'lay');
 const set=v=>{project.layout={...geo(project).o,...v};put('projects',project);layout();const badge=p.querySelector('.pbadge');if(badge)badge.textContent=project.layout.preset};
 p.onclick=v=>{const t=v.target.closest('button');if(!t)return;if(t.dataset.p){const pv=PRE[t.dataset.p];set({preset:t.dataset.p,w:pv.w,h:pv.h,t:pv.t,b:pv.b,l:pv.l,r:pv.r});return showLayout('size')}
  const d=t.dataset.v;if(d==='close')return closePanel();
  if(d==='addpb'){b.querySelectorAll('.gapf').forEach(n=>n.remove());insert('<hr class="pb"><div><br></div>');layout();return showLayout('break')}
  if(d==='addpg'){b.querySelectorAll('.gapf').forEach(n=>n.remove());insert('<hr class="pb"><div class="blankpg"><br></div><hr class="pb"><div><br></div>');layout();return showLayout('break')}
  if(d==='rmpb'){const pbs=b.querySelectorAll('hr.pb');const last=pbs[pbs.length-1];if(last){snap(1);last.remove();dirty();layout()}return showLayout('break')}
  showLayout(d)};
 p.oninput=v=>{const t=v.target,k=t.dataset.n;if(!k)return;const val=parseFloat(t.value);if(t.value===''||Number.isNaN(val)||(/^[wh]$/.test(k)&&val<8))return;set({[k]:val,...(/^[tblrwh]$/.test(k)?{preset:'Custom'}:{})})}}
b.addEventListener('focus',()=>{if(openPanel)closePanel()});
// Undo & Relations blueprint overlay
$e('#e_undo').innerHTML=I.undo;$e('#e_rel').innerHTML=I.rel;$e('#e_undo').onclick=undo;
const relBack=document.createElement('div');relBack.id='relback';
const rel=document.createElement('div');rel.id='rel';
e.append(relBack,rel);
let rgv='chars',rfokus=null,rcamKey='',rcam={x:0,y:0,k:1},rlive={},rT={},rraf=0,rpaint=()=>{};
const rkick=()=>{if(!rraf)rraf=requestAnimationFrame(rtick)};
const rtick=()=>{rraf=0;let busy=false;for(const id in rT){const p=rlive[id],t=rT[id];if(!p||!t)continue;for(const[c,v]of[['x','vx'],['y','vy']]){p[v]=(p[v]+(t[c]-p[c])*.15)*.72;p[c]+=p[v];if(Math.abs(p[v])+Math.abs(t[c]-p[c])>.4)busy=true}}rpaint();if(busy&&rel.classList.contains('open'))rkick()};
// Stop pinch-zoom/wheel inside #rel from affecting the page behind it
['gesturestart','gesturechange','gestureend'].forEach(ev=>rel.addEventListener(ev,x=>{x.preventDefault();x.stopPropagation()},{passive:false}));
rel.addEventListener('touchmove',x=>{if(x.touches.length>1){x.preventDefault();x.stopPropagation()}},{passive:false});
relBack.addEventListener('touchmove',x=>{x.preventDefault()},{passive:false});
function renderRel(){
 if(rfokus&&!byId(rfokus))rfokus=null;
 const all=data.flatMap(a=>(a.relations||[]).filter(r=>byId(r.to)).map(r=>({a:a.id,b:r.to,t:r.type,c:r.color})));
 const near=id=>[...new Set([...all.filter(e=>e.a===id||e.b===id).flatMap(e=>[e.a,e.b]),...(byId(id)?.links||[]),...data.filter(x=>(x.links||[]).includes(id)).map(x=>x.id)])].filter(i=>i!==id&&byId(i));
 const plot=rgv==='plot'&&!rfokus,pk=plot?'pos2':rgv==='chars'?'pos':'pos_'+rgv;let ids,edges;
 if(rfokus){const n=near(rfokus);ids=[rfokus,...n];const R=Math.max(150,n.length*18);rT={[rfokus]:{x:0,y:0}};n.forEach((i,k)=>{const a=k/n.length*6.283-1.57;rT[i]={x:Math.cos(a)*R,y:Math.sin(a)*R*1.15}});
  edges=all.filter(e=>(e.a===rfokus||e.b===rfokus));n.filter(i=>!edges.some(e=>e.a===i||e.b===i)).forEach(i=>edges.push({a:rfokus,b:i}))}
 else{const of=t=>data.filter(x=>x.type===t).map(x=>x.id);
  ids=rgv==='all'?data.map(x=>x.id):rgv==='chars'?[...new Set([...of('characters'),...all.flatMap(e=>[e.a,e.b]).filter(i=>['characters','groups'].includes(byId(i)?.type))])]:of(plot?'events':rgv);
  if(rgv==='places'||rgv==='lore')ids=[...new Set([...ids,...ids.flatMap(near).filter(i=>byId(i)?.type==='groups')])];
  const S=new Set(ids),pair=(a,b)=>a<b?a+'|'+b:b+'|'+a;
  edges=plot?ids.slice(1).map((b,k)=>({a:ids[k],b})):all.filter(e=>S.has(e.a)&&S.has(e.b));
  const seen=new Set(edges.map(e=>pair(e.a,e.b))),web=!plot;
  if(web)ids.forEach(i=>(byId(i)?.links||[]).forEach(j=>{if(j!==i&&S.has(j)&&!seen.has(pair(i,j))){seen.add(pair(i,j));edges.push({a:i,b:j})}}));
  rT={};ids.forEach((i,k)=>{const a=k/Math.max(1,ids.length)*6.283-1.57,R=Math.max(140,ids.length*22);rT[i]=plot?{x:k%2?45:-45,y:k*120}:{x:Math.cos(a)*R,y:Math.sin(a)*R*1.2}});
  if(web&&rgv!=='chars')spread(ids,edges,rT);ids.forEach(i=>{const s=byId(i)?.[pk];if(s)rT[i]={...s}})}
 ids.forEach(i=>rlive[i]=rlive[i]||{x:rT[i].x,y:rT[i].y,vx:0,vy:0});
 rel.innerHTML=`<div class="rhdr"><h3>Relasi</h3><button data-z="out" aria-label="Zoom out">−</button><button class="rz" data-z="reset" title="Reset zoom">${Math.round(rcam.k*100)}%</button><button data-z="in" aria-label="Zoom in">+</button><button data-z="tidy" title="Rapikan">⟳</button><button data-z="close" aria-label="Tutup">×</button></div>`+
  `<div class="rchips">${rfokus?'<button class="on" data-unfocus>← Semua</button>':[['chars','Tokoh'],['groups','Organisasi'],['places','Tempat'],['lore','Sistem'],['plot','Alur'],['all','Semua']].map(([k,v])=>`<button class="${rgv===k?'on':''}" data-cat="${k}">${v}</button>`).join('')}</div>`+
  `<div class="rel-stage"><svg><defs><clipPath id="rcp"><circle r="27"/></clipPath></defs><g><g>${edges.map((e,k)=>`<g class="e" data-k="${k}" style="color:${esc(e.c||RT[e.t]||'#7a90a6')};opacity:${e.t?1:.6}"><path/><path class="hit"/><text>${esc(e.t||'')}</text></g>`).join('')}</g>${ids.map(i=>{const x=byId(i);if(!x)return'';const p=x.type==='characters'||i==='mosa'||x.photo;return`<g class="n" data-id="${i}" style="color:${x.type==='groups'?esc(orgColor(x)):TY[x.type]?.[1]||'#4a7c9c'}">${p?`<circle r="29"/><image href="${esc(x.photo||ph(x.gender))}" x="-27" y="-27" width="54" height="54" preserveAspectRatio="xMidYMid slice" clip-path="url(#rcp)"/>`:`<path d="${TY[x.type]?.[2]||''}"/>`}<text y="${p?46:34}">${esc(x.name.length>22?x.name.slice(0,21)+'…':x.name)}</text></g>`}).join('')}</g></svg></div>`+
  `<div class="rfoot"><div class="rleg">${Object.values(TY).map(([n,c,d])=>`<span style="color:${c}"><svg viewBox="-22 -22 44 44"><path d="${d}"/></svg>${n}</span>`).join('')}</div><span class="rhint">Ketuk 2× node: kartu</span></div>`;
 const svg=rel.querySelector('.rel-stage svg'),world=svg.querySelector('defs+g'),W=svg.clientWidth||340,H=svg.clientHeight||420,key=rgv+rfokus;
 const fitCam=()=>{if(!ids.length){rcam={x:0,y:0,k:1};return}const xs=ids.map(i=>rT[i].x),ys=ids.map(i=>rT[i].y),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);rcam=plot?{x:0,y:50-H/2,k:.95}:{k:Math.min(1.15,W/(x1-x0+110),H/(y1-y0+130))||1};if(!plot){rcam.x=-(x0+x1)/2*rcam.k;rcam.y=-(y0+y1)/2*rcam.k}};
 if(key!==rcamKey||!isFinite(rcam.x)){rcamKey=key;fitCam()}
 const ns=[...svg.querySelectorAll('.n')],es=[...svg.querySelectorAll('.e')],zbtn=rel.querySelector('.rz');
 rpaint=()=>{if(!svg.isConnected)return;world.setAttribute('transform',`translate(${W/2+rcam.x} ${H/2+rcam.y}) scale(${rcam.k})`);if(zbtn)zbtn.textContent=Math.round(rcam.k*100)+'%';
  ns.forEach(g=>{const p=rlive[g.dataset.id];if(p)g.setAttribute('transform',`translate(${p.x} ${p.y})`)});
  es.forEach((g,k)=>{const ed=edges[k],A=rlive[ed.a],B=rlive[ed.b];if(!A||!B)return;const dx=B.x-A.x,dy=B.y-A.y,L=Math.hypot(dx,dy)||1,o=ed.t?38:0,C={x:(A.x+B.x)/2-dy/L*o,y:(A.y+B.y)/2+dx/L*o},to=(P,d)=>{const x=C.x-P.x,y=C.y-P.y,l=Math.hypot(x,y)||1;return{x:P.x+x/l*d,y:P.y+y/l*d,ux:-x/l,uy:-y/l}},S=to(A,31),E=to(B,33),ax=E.x-E.ux*9,ay=E.y-E.uy*9;
   const d=`M${S.x} ${S.y}Q${C.x} ${C.y} ${E.x} ${E.y}`+(!ed.t?'':`M${ax-E.uy*5} ${ay+E.ux*5}L${E.x} ${E.y}L${ax+E.uy*5} ${ay-E.ux*5}`);
   g.firstChild.setAttribute('d',d);g.children[1].setAttribute('d',d);const t=g.lastChild;t.setAttribute('x',(S.x+2*C.x+E.x)/4);t.setAttribute('y',(S.y+2*C.y+E.y)/4+4)})};
 const zoom=(f,cx=W/2,cy=H/2)=>{const k=Math.max(.25,Math.min(3,rcam.k*f)),r=k/rcam.k,px=cx-W/2,py=cy-H/2;rcam={k,x:px-(px-rcam.x)*r,y:py-(py-rcam.y)*r};rpaint()};
 rel.querySelector('.rhdr').onclick=v=>{const z=v.target.closest('button')?.dataset.z;if(!z)return;if(z==='close')return toggleRel(false);if(z==='in')return zoom(1.25);if(z==='out')return zoom(.8);if(z==='reset'){fitCam();return rpaint()}if(z==='tidy'){ids.forEach(i=>{const obj=byId(i);if(obj)delete obj[pk]});save();rcamKey='';renderRel()}};
 rel.querySelector('.rchips').onclick=v=>{const bt=v.target.closest('button');if(!bt)return;if('unfocus'in bt.dataset){rfokus=null;return renderRel()}if(bt.dataset.cat){rgv=bt.dataset.cat;rfokus=null;renderRel()}};
 svg.onwheel=v=>{v.preventDefault();v.stopPropagation();const r=svg.getBoundingClientRect();zoom(v.deltaY<0?1.15:.87,v.clientX-r.left,v.clientY-r.top)};
 const P=new Map();let hit=null,moved=0;
 svg.onpointerdown=v=>{v.stopPropagation();svg.setPointerCapture(v.pointerId);P.set(v.pointerId,[v.clientX,v.clientY]);if(P.size===1){moved=0;hit=v.target.closest('.n,.e')}else{hit=null;moved=99}};
 svg.onpointermove=v=>{v.stopPropagation();const a=P.get(v.pointerId);if(!a)return;const n=[v.clientX,v.clientY],dx=n[0]-a[0],dy=n[1]-a[1];
  if(P.size>1){const q=[...P].find(([i])=>i!==v.pointerId)[1],d=p=>Math.hypot(p[0]-q[0],p[1]-q[1]),r=svg.getBoundingClientRect();zoom(d(n)/(d(a)||1),(n[0]+q[0])/2-r.left,(n[1]+q[1])/2-r.top)}
  else{moved+=Math.abs(dx)+Math.abs(dy);if(hit?.matches('.n')){if(moved>8){const i=hit.dataset.id;rT[i].x+=dx/rcam.k;rT[i].y+=dy/rcam.k;Object.assign(rlive[i],rT[i],{vx:0,vy:0})}}else{rcam.x+=dx;rcam.y+=dy}rpaint()}P.set(v.pointerId,n)};
 svg.onpointercancel=v=>P.delete(v.pointerId);
 svg.onpointerup=v=>{v.stopPropagation();P.delete(v.pointerId);if(P.size)return;if(!hit){if(moved<=8&&rfokus){rfokus=null;renderRel()}return}const i=hit.dataset.id;
  if(moved<=8){if(i){if(i===rfokus){const n=byId(i);if(n&&(n.type==='characters'||n.type==='places'||n.bio||i==='mosa'))showCard(i);else if(n)detail(i)}else{rfokus=i;renderRel()}}}
  else if(i&&!rfokus&&byId(i)){byId(i)[pk]={...rT[i]};save()}hit=null};
 rpaint();rkick()}
function toggleRel(force){const open=typeof force==='boolean'?force:!rel.classList.contains('open');rel.classList.toggle('open',open);relBack.classList.toggle('open',open);if(open){b.blur();closePanel();requestAnimationFrame(()=>renderRel())}}
$e('#e_rel').onclick=()=>toggleRel();
relBack.onclick=()=>toggleRel(false);
b.onpaste=v=>{v.preventDefault();snap(1);b.querySelectorAll('.gapf').forEach(n=>n.remove());const t=v.clipboardData.getData('text/plain');c.hi+=count(t);document.execCommand('insertText',false,t);dirty();later(30)};
b.onclick=v=>{document.getElementById('wmenu')?.remove();sel=v.target.tagName==='IMG'?v.target:null;if(sel)b.blur();mark()};
// behind-text pictures sit under the text, so a long press on the spot selects them
b.oncontextmenu=v=>{const i=document.elementsFromPoint(v.clientX,v.clientY).find(n=>n.tagName==='IMG'&&b.contains(n));if(i){v.preventDefault();sel=i;mark()}};
paper.ondblclick=v=>{const top=(v.clientY-paper.getBoundingClientRect().top)/scale;const h=v.target.closest('.mhd')||(top%last_.STEP<last_.T&&paper.querySelectorAll('.mhd')[Math.floor(top/last_.STEP)]);if(!h)return;h.contentEditable='true';h.focus();
 h.onblur=()=>{h.contentEditable='false';project.header=h.textContent.trim().slice(0,80);put('projects',project);layout()};h.onkeydown=k=>{if(k.key==='Enter'){k.preventDefault();h.blur()}}};
wrap.onscroll=()=>{if(sel)mark()};
// Safe keyboard fitting with smooth transition and bottom clearance above keyboard
let maxH=Math.max(innerHeight,vv?.height||0),lastTop=-1,lastH=-1;
const fit=()=>{if(!e.isConnected)return;const top=vv?Math.max(0,Math.round(vv.offsetTop)):0;let h=vv?vv.height:innerHeight;const r=vk?.boundingRect;if(r&&r.height>0&&r.y>100&&r.y+r.height<=innerHeight+4)h=Math.min(h,r.y-top);if(h>maxH)maxH=h;const kbOpen=maxH-h>100;e.classList.toggle('kb',kbOpen);const targetH=Math.max(160,Math.round(h)-(kbOpen?12:0));if(top!==lastTop||targetH!==lastH){lastTop=top;lastH=targetH;e.style.top=top+'px';e.style.bottom='auto';e.style.height=targetH+'px'}};
vv?.addEventListener('resize',fit);vv?.addEventListener('scroll',fit);window.addEventListener('resize',fit);const poll=setInterval(fit,300);fit();
const ro=new ResizeObserver(()=>{later(120);if(document.activeElement===b){const s=getSelection();if(s.rangeCount){const r=s.getRangeAt(0).getBoundingClientRect(),w=wrap.getBoundingClientRect();if(r.bottom>w.bottom-8)wrap.scrollTop+=r.bottom-w.bottom+40}}});ro.observe(wrap);
const hide=()=>{if(document.visibilityState==='hidden')save()};document.addEventListener('visibilitychange',hide);document.fonts.ready.then(layout);layout();
let popped=false;const onPop=()=>{if(!e.isConnected)return;window._atlasNavAt=Date.now();popped=true;$e('#e_back').click()};history.pushState({atlas:'editor'},'');addEventListener('popstate',onPop);
$e('#e_back').onclick=async()=>{window._atlasNavAt=Date.now();removeEventListener('popstate',onPop);await save();ro.disconnect();cancelAnimationFrame(rraf);document.removeEventListener('selectionchange',keep);document.removeEventListener('visibilitychange',hide);clearInterval(poll);vv?.removeEventListener('resize',fit);vv?.removeEventListener('scroll',fit);window.removeEventListener('resize',fit);document.getElementById('itool')?.remove();document.getElementById('wmenu')?.remove();e.remove();if(!popped&&history.state?.atlas==='editor')history.back();bookPage();afterEdit&&afterEdit()}};
const marks=(G,p,i,x,top,k)=>{const{o,CW,H,HD,FD,T}=G,cls=k==='m'?['mhd','mft']:['rpn','rpn'],css=`left:${x}px;width:${CW}px;`,al=o.num==='outside'?(i%2?'left':'right'):o.num;
 return(o.header?`<div class="${cls[0]}" style="${css}top:${top+HD}px;text-align:center">${esc(p?.header||'')}</div>`:'')+(o.footer&&o.num!=='none'?`<div class="${cls[1]}" style="${css}top:${top+H-FD-20}px;text-align:${al};font-style:normal">${i+1}</div>`:'')};
let readerPid;const oldReader=openReader;openReader=function(pid,...r){readerPid=pid;return oldReader(pid,...r)};
window.atlasPages=async pid=>geo(await get('projects',pid||readerPid));
window.atlasMarks=(f,total,G,p,step,two)=>{f.querySelectorAll('.rpn').forEach(n=>n.remove());for(let i=0;i<total;i++){const x=two?Math.floor(i/2)*step+(i%2)*(G.CW+2*G.L):i*step;f.insertAdjacentHTML('beforeend',marks(G,p,i,x,-G.T,'r'))}f.querySelectorAll('img[data-p]').forEach(m=>{if(/behind|front/.test(m.dataset.wrap)){m.style.left=+m.dataset.p*step+ +m.dataset.x+'px';m.style.top=m.dataset.y+'px'}})};
})();
