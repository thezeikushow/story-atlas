// Fixed paper sizes: text is laid out at the same pixel size on every device, then only scaled.
const PAPER={A5:[420,600],A4:[595,840]},PX=44,PY=40;
document.head.insertAdjacentHTML('beforeend',`<style>
.pg{font:14px/20px 'Noto Serif',Georgia,serif;text-align:left;-webkit-text-size-adjust:none;text-size-adjust:none;overflow-wrap:break-word;orphans:1;widows:1;font-kerning:none}
.pg h2{font:700 20px/40px 'Noto Serif',Georgia,serif;margin:0 0 20px}.pg p,.pg div,.pg ul,.pg ol{margin:0}.pg img{display:block;max-width:100%;max-height:480px;margin:0 auto}
.pg hr.pb{border:0;margin:0;height:0;break-after:column}#rv .pg hr.pb{border:0!important;margin:0!important;padding:0!important;height:0!important;break-after:column;page-break-after:always;break-before:avoid}.pg .blankpg{min-height:1px}
#rv .bkstage{position:absolute;transform-origin:0 0}
#editor .ebar{overflow-x:auto}#editor .ebar>*{white-space:nowrap;flex:none}#rv .bkstage>.sheet{inset:0;padding:${PY}px ${PX}px;box-sizing:border-box}
#rv .bkstage.two::after{content:'';position:absolute;left:50%;top:0;bottom:0;width:36px;margin-left:-18px;pointer-events:none;background:linear-gradient(90deg,transparent,#0002,transparent)}
#editor .ewrap{flex:1;min-height:0;overflow:auto;background:#0001;padding:8px}#editor .sizer{margin:auto;position:relative}
#editor .paper{position:relative;transform-origin:0 0;background:var(--sheet);box-sizing:border-box;padding:${PY}px ${PX}px;box-shadow:0 1px 8px #0003}
#editor .paper .ebody{padding:0;margin:0;max-width:none;width:100%;overflow:visible;flex:none;font:inherit}
#editor .paper hr.pb{height:0;break-after:auto}
.pline{position:absolute;left:0;right:0;border-top:2px dashed #8887;pointer-events:none;font:11px sans-serif;color:#888;text-align:right;padding-right:6px;user-select:none}
#reader .rt{position:fixed;top:0;left:0;right:0;z-index:5;background:color-mix(in srgb,var(--bg) 92%,transparent);backdrop-filter:blur(8px);border-bottom:1px solid var(--line);padding:calc(6px + env(safe-area-inset-top)) 10px 6px;gap:8px;min-height:54px;transition:opacity .2s ease,transform .2s ease}
#reader .rt-mid{flex:1;min-width:0;display:grid;line-height:1.2}
#reader .rt-mid b{font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--ink)}
#reader .rt-mid small{font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--muted)}
#reader .rt-btn{width:38px;height:38px;padding:0;border-radius:50%;display:grid;place-items:center;background:var(--sheet);border:1px solid var(--line);color:var(--ink);flex:none}
#reader .rb{position:fixed;bottom:0;left:0;right:0;z-index:5;flex-direction:column;gap:8px;padding:8px 12px calc(10px + env(safe-area-inset-bottom));background:color-mix(in srgb,var(--bg) 92%,transparent);backdrop-filter:blur(8px);border-top:1px solid var(--line);transition:opacity .2s ease,transform .2s ease}
#rv{width:100%;height:100%}
#rv.scroll article{padding-top:76px;padding-bottom:120px}
#rv.scroll .pv:first-child{padding-top:60px}
#rv.scroll .pv:last-child{padding-bottom:110px}
#rv .pv img{transform-origin:center center;transition:transform .16s ease-out;touch-action:pan-y pinch-zoom}
#reader .rb-prog{display:flex;align-items:center;gap:10px;width:100%;font-size:12px;color:var(--muted);font-variant-numeric:tabular-nums}
#reader .rb-prog[hidden]{display:none}
#reader .rb-track{flex:1;height:5px;border-radius:999px;background:var(--line);overflow:hidden}
#reader .rb-fill{height:100%;border-radius:999px;background:var(--accent);transition:width .25s ease}
#reader .rb-row{display:flex;align-items:center;gap:8px;width:100%}
#reader .rb-nav{width:46px;height:46px;padding:0;border-radius:14px;background:var(--sheet);border:1px solid var(--line);color:var(--ink);font-size:22px;line-height:1;display:grid;place-items:center;flex:none}
#reader .rb-nav[hidden]{display:none}
#reader .rb-nav:disabled{opacity:.35}
#reader .rb-next{flex:1;height:46px;padding:0 16px;border-radius:14px;display:flex;align-items:center;justify-content:center;gap:8px;font-size:14px;font-weight:700;background:linear-gradient(120deg,var(--accent),color-mix(in srgb,var(--accent) 80%,#fff 20%));color:var(--sheet);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#reader .rb-next.last{background:var(--sheet);border:1px solid var(--line);color:var(--muted);font-weight:600}
#reader .rb-next:disabled{opacity:.75}
#reader.full .rt,#reader.full .rb{visibility:hidden;opacity:0;pointer-events:none}
#rv.fit-h img{height:100%!important;width:auto!important;max-width:100%!important;object-fit:contain}
#rv.fit-o img{width:auto!important;height:auto!important;max-width:none!important}
#rset-back{position:fixed;inset:0;z-index:20;background:#0007;backdrop-filter:blur(3px);opacity:0;pointer-events:none;transition:opacity .22s ease}
#rset-back.open{opacity:1;pointer-events:auto}
#rset{position:fixed;left:0;right:0;bottom:0;z-index:21;background:var(--sheet);color:var(--ink);border-top:1px solid var(--line);border-radius:20px 20px 0 0;padding:10px 18px calc(18px + env(safe-area-inset-bottom));box-shadow:0 -10px 34px #0006;transform:translateY(102%);transition:transform .28s cubic-bezier(.22,1,.36,1);max-height:78vh;overflow-y:auto}
#rset.open{transform:translateY(0)}
#rset .rs-grab{width:40px;height:4px;border-radius:999px;background:var(--line);margin:0 auto 10px}
#rset .rs-hdr{display:flex;align-items:center;gap:10px;margin-bottom:12px}
#rset .rs-hdr h3{margin:0 auto 0 0;font-size:17px}
#rset .rs-hdr button{padding:6px 10px;font-size:13px;color:var(--muted)}
#rset .rs-lbl{font-size:12px;font-weight:600;color:var(--muted);margin:12px 0 6px}
#rset .rs-row{display:flex;flex-wrap:wrap;gap:8px}
#rset .rs-chip{padding:9px 14px;border-radius:12px;border:1px solid var(--line);background:var(--bg);color:var(--ink);font-size:13px;font-weight:600}
#rset .rs-chip.on{background:var(--accent);border-color:var(--accent);color:var(--sheet)}
#rset .rs-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}
#rset .rs-card{display:grid;justify-items:center;gap:4px;padding:12px 8px;border-radius:14px;border:1px solid var(--line);background:var(--bg);color:var(--ink);font-size:13px;font-weight:600}
#rset .rs-card.on{background:var(--accent);border-color:var(--accent);color:var(--sheet)}
</style>`);
const isComic=p=>/Manga|Webtoon/.test(p.type),tags=h=>h.match(/<img[^>]*>/g)||[];
const rIsEn=()=>{try{const l=localStorage.getItem('sa_lang')||localStorage.getItem('atria_lang')||'';if(l)return l==='en'}catch(e){}return /^en/i.test(document.documentElement.lang||'')};
let afterEdit=null,audio=null;
const muted=()=>{try{return !!localStorage.getItem('sa_mute')}catch(e){return false}};
function rustle(){if(muted())return;try{audio=audio||new AudioContext();if(audio.state==='suspended')audio.resume();const dur=.3,r=audio.sampleRate,len=Math.floor(r*dur),buf=audio.createBuffer(1,len,r),a=buf.getChannelData(0);let b0=0,b1=0,b2=0;for(let i=0;i<len;i++){const t=i/len,w=Math.random()*2-1;b0=.99765*b0+w*.099046;b1=.963*b1+w*.2965164;b2=.57*b2+w*1.0526913;const pink=(b0+b1+b2+w*.1848)*.16;const lift=Math.sin(Math.PI*Math.min(1,t/.78))**1.6;const land=t>.62?Math.sin(Math.PI*(t-.62)/.38)**2*.28:0;a[i]=pink*(lift*.85+land)}
const src=audio.createBufferSource(),bp=audio.createBiquadFilter(),lp=audio.createBiquadFilter(),vol=audio.createGain(),now=audio.currentTime;src.buffer=buf;bp.type='bandpass';bp.Q.value=.55;bp.frequency.setValueAtTime(520,now);bp.frequency.exponentialRampToValueAtTime(1350,now+dur*.45);bp.frequency.exponentialRampToValueAtTime(480,now+dur);lp.type='lowpass';lp.frequency.setValueAtTime(2100,now);vol.gain.setValueAtTime(.0001,now);vol.gain.linearRampToValueAtTime(.28,now+dur*.28);vol.gain.exponentialRampToValueAtTime(.0001,now+dur);src.connect(bp).connect(lp).connect(vol).connect(audio.destination);src.start(now)}catch(e){}}
async function openReader(pid,at){
const p=await get('projects',pid),ch=await chaptersOf(pid);if(!ch.length)return alert(rIsEn()?'No chapters yet.':'Belum ada chapter.');
const en=rIsEn(),comic=isComic(p),key='sa_read_'+pid;let s={};try{s=JSON.parse(localStorage.getItem(key))||{}}catch(e){}
const defMode=comic?(p.type==='Webtoon'?'scroll':'rtl'):'book';
const validModes=comic?['scroll','ltr','rtl']:['book','scroll'];
let mode=validModes.includes(s.mode)?s.mode:defMode;
let imgFit=s.fit||'w';
let ci=Math.min(at??s.c??0,ch.length-1),pi=at===undefined||at===s.c?s.p||0:0,n=1,busy=false,step=0;
const icEdit='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z"/></svg>';
const icMore='<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><circle cx="12" cy="5" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="12" cy="19" r="1.8"/></svg>';
const R=document.createElement('div');R.id='reader';
R.innerHTML=`<div class="rt"><button class="rt-btn" id="rx" aria-label="Back">←</button><div class="rt-mid"><b>${esc(p.title)}</b><small id="rch"></small></div><button class="rt-btn" id="re" aria-label="Edit">${icEdit}</button><button class="rt-btn" id="rmore" aria-label="Settings">${icMore}</button></div><div id="rv"></div><div class="rb"><div class="rb-prog" id="rprog"><span id="rn"></span><div class="rb-track"><div class="rb-fill" id="rfill"></div></div></div><div class="rb-row"><button class="rb-nav" id="rl" aria-label="Prev">‹</button><button class="rb-next" id="rnext"></button><button class="rb-nav" id="rr" aria-label="Next">›</button></div></div>`;
document.body.append(R);
let total=1,spread=1,pageAt=pi;
const v=$('rv');
const label=()=>{
 const paged=mode==='book'||(comic&&mode!=='scroll');
 $('rprog').hidden=!paged;
 $('rl').hidden=!paged;
 $('rr').hidden=!paged;
 if(paged){
  const curTxt=mode==='book'&&!comic&&spread===2?`${pi*2+1}–${Math.min(pi*2+2,total)} / ${total}`:`${pi+1} / ${n}`;
  $('rn').textContent=curTxt;
  const pct=n>0?Math.max(0,Math.min(100,((pi+1)/n)*100)):100;
  $('rfill').style.width=pct+'%';
 }
 $('rch').textContent=ch[ci]?.title||'';
 const nxt=ch[ci+1],nb=$('rnext');
 if(nxt){
  nb.classList.remove('last');nb.disabled=false;
  nb.innerHTML=`<span style="display:inline-flex;align-items:center;gap:6px">▶ ${en?'Continue to':'Lanjutkan ke'} ${esc(nxt.title)}</span>`;
 }else{
  nb.classList.add('last');nb.disabled=true;
  nb.innerHTML=`<span>⚑ ${en?'Last Chapter':'Chapter Terakhir'}</span>`;
 }
 try{localStorage.setItem(key,JSON.stringify({mode,fit:imgFit,c:ci,p:mode==='book'&&!comic?pi*spread:pi}))}catch(e){}
};
const show=(f,i)=>f.style.transform=`translateX(${-i*step}px)`;
function draw(){const c=ch[ci];v.className=mode+(comic&&imgFit!=='w'?' fit-'+imgFit:'');
if(comic){const t=tags(c.html);v.innerHTML=t.length?t.map(i=>`<div class="pv">${i}</div>`).join(''):`<p class="empty">${en?'No pages in this chapter.':'Chapter ini belum ada halaman.'}</p>`;n=t.length||1;pi=Math.min(pi,n-1);v.children[pi]?.scrollIntoView({block:'start',inline:'start'})}
else if(mode==='scroll'){v.innerHTML=`<article><h2>${esc(c.title)}</h2>${c.html}</article>`;n=1;v.scrollTop=pi}
else{const G=atlasGeo(p),{W,H,T,B,L,R,CW}=G,two=v.clientWidth>v.clientHeight&&v.clientWidth>=700,per=two?2:1;v.innerHTML=`<div class="bkstage${two?' two':''}"><div class="sheet"><div class="flow pg"><h2>${esc(c.title)}</h2>${c.html}</div></div>`;const st=v.firstChild,sh=st.firstChild,f=sh.firstChild,k=two?Math.min((v.clientWidth-24)/(W*2),(v.clientHeight-20)/H):Math.min((v.clientWidth-16)/W,(v.clientHeight-24)/H),bx=(v.clientWidth-W*per*k)/2,by=(v.clientHeight-H*k)/2;
st.style.cssText=`width:${W*per}px;height:${H}px;left:${bx}px;top:${by}px;transform:scale(${k})`;st.dataset.baseK=k;st.dataset.baseX=bx;st.dataset.baseY=by;zScale=1;zX=0;zY=0;const gap=two?2*L:L+R,padL=two?R:L;step=per*(CW+gap);
sh.style.padding=`${T}px 0 ${B}px ${padL}px`;
f.style.cssText=`position:relative;width:${per*CW+(per-1)*gap}px;height:${H-T-B}px;column-width:${CW}px;column-gap:${gap}px;column-fill:auto`;
if(pageAt!==null){pi=Math.floor(pageAt/per);pageAt=null}
const fit=()=>{if(!f.isConnected)return;f.querySelectorAll('.rpn').forEach(x=>x.remove());total=Math.max(1,Math.round((f.scrollWidth+gap)/(CW+gap)));atlasMarks(f,total,G,p,two?step:CW+gap,two);n=Math.ceil(total/per);pi=Math.min(pi,n-1);spread=per;show(f,pi);label()};fit();document.fonts.ready.then(fit);f.querySelectorAll('img').forEach(i=>i.onload=fit);return}
label()}
const chap=d=>{if(!ch[ci+d])return;ci+=d;pi=d<0&&mode!=='scroll'?1e9:0;draw()};
// Settings bottom sheet
const openSettings=()=>{
 document.getElementById('rset')?.remove();document.getElementById('rset-back')?.remove();
 const bk=document.createElement('div');bk.id='rset-back';
 const sh=document.createElement('div');sh.id='rset';
 const render=()=>{
  const isSlide=comic&&mode!=='scroll';
  sh.innerHTML=`<div class="rs-grab"></div><div class="rs-hdr"><h3>${en?'Reading Settings':'Pengaturan Baca'}</h3><button id="rsReset">${en?'Reset':'Reset'}</button><button id="rsClose" aria-label="Close">✕</button></div>`+
   (comic?`<div class="rs-lbl">${en?'Display':'Tampilan'}</div><div class="rs-row"><button class="rs-chip${imgFit==='w'?' on':''}" data-fit="w">Fit to Width</button><button class="rs-chip${imgFit==='h'?' on':''}" data-fit="h">Fit to Height</button><button class="rs-chip${imgFit==='o'?' on':''}" data-fit="o">Original Size</button></div>`:'')+
   `<div class="rs-lbl">${en?'Reading Mode':'Mode Baca'}</div><div class="rs-grid">`+
   (comic
    ?`<button class="rs-card${mode==='scroll'?' on':''}" data-mode="scroll"><span>↕</span><span>Scroll</span></button><button class="rs-card${mode!=='scroll'?' on':''}" data-mode="rtl"><span>↔</span><span>${en?'Slide':'Mode geser'}</span></button>`
    :`<button class="rs-card${mode==='book'?' on':''}" data-mode="book"><span>📖</span><span>${en?'Book Mode':'Mode buku'}</span></button><button class="rs-card${mode==='scroll'?' on':''}" data-mode="scroll"><span>↕</span><span>Scroll</span></button>`)+
   `</div>`+
   (isSlide?`<div class="rs-lbl">${en?'Reading Direction':'Arah Baca'}</div><div class="rs-row"><button class="rs-chip${mode==='ltr'?' on':''}" data-dir="ltr">${en?'Left → Right':'Kiri → Kanan'}</button><button class="rs-chip${mode==='rtl'?' on':''}" data-dir="rtl">${en?'Right → Left':'Kanan → Kiri'}</button></div>`:'')+
   (!comic&&mode==='book'?`<div class="rs-lbl">${en?'Audio':'Audio'}</div><div class="rs-row"><button class="rs-chip${!muted()?' on':''}" id="rsMute">${muted()?(en?'Page sound: Off':'Suara kertas: Mati'):(en?'Page sound: On':'Suara kertas: Aktif')}</button></div>`:'');
 };
 const close=()=>{bk.classList.remove('open');sh.classList.remove('open');setTimeout(()=>{bk.remove();sh.remove()},280)};
 render();document.body.append(bk,sh);void sh.offsetHeight;requestAnimationFrame(()=>{bk.classList.add('open');sh.classList.add('open')});
 bk.onclick=close;
 sh.onclick=e=>{
  const t=e.target.closest('button');if(!t)return;
  if(t.id==='rsClose')return close();
  if(t.id==='rsReset'){mode=defMode;imgFit='w';if(!comic)pi=0;draw();return render()}
  if(t.id==='rsMute'){try{localStorage.setItem('sa_mute',muted()?'':'1')}catch(err){}rustle();return render()}
  if(t.dataset.fit){imgFit=t.dataset.fit;draw();return render()}
  if(t.dataset.mode){mode=t.dataset.mode;if(!comic)pi=0;draw();return render()}
  if(t.dataset.dir){mode=t.dataset.dir;draw();return render()}
 };
};
// Landscape spread: a 2D page curl around the spine. The book itself never moves.
function flip(d){const t=pi+d,host=v.firstChild,base=host.firstChild,W=base.clientWidth/2,H=base.clientHeight,back=d<0;
const half=(page,right)=>{const box=document.createElement('div'),c=base.cloneNode(true),cs=getComputedStyle(base),pad=cs.padding;box.style.cssText=`position:absolute;top:0;left:${right?W:0}px;width:${W}px;height:${H}px;overflow:hidden;background:var(--sheet);z-index:2`;c.style.cssText=`position:absolute;top:0;bottom:auto;right:auto;left:${right?-W:0}px;width:${2*W}px;height:${H}px;margin:0;box-shadow:none;box-sizing:border-box;padding:${pad}`;show(c.firstChild,page);box.append(c);return box};
const still=half(pi,back),cur=half(pi,!back),flap=half(t,back),wrap=document.createElement('div'),shade=document.createElement('i');
shade.style.cssText='position:absolute;inset:0;pointer-events:none';flap.append(shade);wrap.style.cssText=`position:absolute;inset:0;z-index:5;pointer-events:none;filter:drop-shadow(${back?6:-6}px 4px 10px #0005)`;wrap.append(flap);
const nums=[...host.querySelectorAll('.rpn')];nums.forEach(n=>n.style.visibility='hidden');show(base.firstChild,t);host.append(still,cur,wrap);let q=back?1:0;
const set=p=>{q=p;const k=Math.max(.001,Math.min(1,back?1-p:p)),x=W*(1-k),f=W-x,bow=Math.sin(Math.PI*k),e=Math.min(f*.5,34*bow),sag=22*bow;
 cur.style.width=x+'px';cur.style.left=(back?W-x:W)+'px';cur.firstChild.style.left=(back?x-W:-W)+'px';
 flap.style.left=(back?W-x:W+x-f)+'px';flap.style.width=f+'px';flap.style.height=H+sag+'px';flap.firstChild.style.left=(back?f-2*W:0)+'px';
 flap.style.clipPath=back?`path('M0 0 Q${f/2} ${sag/2} ${f-e} ${sag} Q${f+e} ${H/2} ${f-e} ${H+sag} Q${f/2} ${H} 0 ${H} Z')`:`path('M${e} ${sag} Q${f/2} ${sag/2} ${f} 0 L${f} ${H} Q${f/2} ${H} ${e} ${H+sag} Q${-e} ${H/2} ${e} ${sag} Z')`;
 const a=.12+.2*bow;shade.style.background=`linear-gradient(${back?270:90}deg,rgba(0,0,0,${a/2}),rgba(255,255,255,${a}) 22%,rgba(0,0,0,0) 60%,rgba(0,0,0,${a}))`};set(q);
return{set,finish(ok){const to=(d>0)===ok?1:0,from=q,dur=200+700*Math.abs(to-from),t0=performance.now();const tick=now=>{const k=Math.max(0,Math.min(1,(now-t0)/dur));set(from+(to-from)*(k<.5?4*k*k*k:1-(2-2*k)**3/2));if(k<1)return requestAnimationFrame(tick);if(ok)pi=t;show(base.firstChild,pi);still.remove();cur.remove();wrap.remove();nums.forEach(n=>n.style.visibility='');busy=false;label()};requestAnimationFrame(tick)}}}
function peel(d,top){if(spread===2)return flip(d);const t=pi+d,host=v.firstChild,base=host.firstChild,leaf=base.cloneNode(true);leaf.classList.add('leaf');show(leaf.firstChild,d>0?pi:t);show(base.firstChild,d>0?t:pi);host.append(leaf);
const W=base.clientWidth,H=base.clientHeight,C=[W,top?0:H],mix=(a,c)=>`style="stop-color:color-mix(in srgb,var(--sheet) ${a}%,${c})"`;
host.insertAdjacentHTML('beforeend',`<svg class="curl" style="left:${base.offsetLeft}px;top:${base.offsetTop}px" width="${W}" height="${H}"><defs><linearGradient id="gf" gradientUnits="userSpaceOnUse"><stop offset="0" ${mix(68,'#000')}/><stop offset=".14" ${mix(70,'#fff')}/><stop offset=".55" ${mix(100,'#000')}/><stop offset="1" ${mix(82,'#000')}/></linearGradient><linearGradient id="gs" gradientUnits="userSpaceOnUse"><stop offset="0" stop-opacity=".4"/><stop offset="1" stop-opacity="0"/></linearGradient></defs><polygon fill="url(#gs)"/><polygon class="fl" fill="url(#gf)"/></svg>`);
const svg=host.lastChild,[sh,fl]=svg.querySelectorAll('polygon'),[gf,gs]=svg.querySelectorAll('linearGradient'),lift=H*.22;let q=d>0?0:1;
const line=(g,a,b,c,e)=>{g.setAttribute('x1',a);g.setAttribute('y1',b);g.setAttribute('x2',c);g.setAttribute('y2',e)};
const set=p=>{q=p;const P=[W*(1-2*p),C[1]+(top?1:-1)*lift*Math.sin(Math.PI*p)],dx=C[0]-P[0],dy=C[1]-P[1],L=Math.hypot(dx,dy);if(L<1){leaf.style.clipPath='';sh.setAttribute('points','');fl.setAttribute('points','');return}
const nx=dx/L,ny=dy/L,mx=(C[0]+P[0])/2,my=(C[1]+P[1])/2,side=([x,y])=>(x-mx)*nx+(y-my)*ny,R=[[0,0],[W,0],[W,H],[0,H]];
const cutR=sg=>{const o=[];R.forEach((a,i)=>{const b=R[(i+1)%4],sa=side(a)*sg,sb=side(b)*sg;if(sa<=0)o.push(a);if(sa*sb<0){const k=sa/(sa-sb);o.push([a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k])}});return o};
const keep=cutR(1),gone=cutR(-1),len=Math.max(40,L/2);leaf.style.clipPath=keep.length>2?`polygon(${keep.map(a=>a[0]+'px '+a[1]+'px')})`:'polygon(0 0,0 0,0 0)';
sh.setAttribute('points',gone);fl.setAttribute('points',gone.map(a=>{const k=2*side(a);return[a[0]-k*nx,a[1]-k*ny]}));line(gf,mx,my,mx-nx*len,my-ny*len);line(gs,mx,my,mx+nx*60,my+ny*60)};
set(q);
return{set,finish(ok){const to=(d>0)===ok?1:0,from=q,dur=100+700*Math.abs(to-from),t0=performance.now();const tick=now=>{const k=Math.max(0,Math.min(1,(now-t0)/dur));set(from+(to-from)*(k<.5?2*k*k:1-(2-2*k)**2/2));if(k<1)return requestAnimationFrame(tick);if(ok)pi=t;show(base.firstChild,pi);leaf.remove();svg.remove();busy=false;label()};requestAnimationFrame(tick)}}}
function turn(d){if(busy)return;const t=pi+d;if(mode==='scroll'||t<0||t>=n)return chap(d);
if(comic)return v.children[t].scrollIntoView({behavior:'smooth',block:'nearest',inline:'start'});
busy=true;rustle();peel(d,false).finish(true)}
let zScale=1,zX=0,zY=0,zImg=null,pinch0=null,pan0=null,lastTap=0;
const applyBookZoom=()=>{const st=v.querySelector('.bkstage');if(!st)return;const bk=parseFloat(st.dataset.baseK)||1;st.style.transform=`translate(${zX}px,${zY}px) scale(${bk*zScale})`;st.style.transition=pinch0||pan0?'none':'transform .2s ease-out'};
const applyImgZoom=(img)=>{if(!img)return;img.style.transition=pinch0||pan0?'none':'transform .18s ease-out';img.style.transform=zScale>1.01?`translate(${zX}px,${zY}px) scale(${zScale})`:'';img.style.position=zScale>1.01?'relative':'';img.style.zIndex=zScale>1.01?'3':''};
const resetZoom=()=>{zScale=1;zX=0;zY=0;if(mode==='book'&&!comic)applyBookZoom();else if(zImg){applyImgZoom(zImg);zImg=null}};
const dist2=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);
v.onscroll=()=>{if(mode==='book')return;if(!comic)pi=v.scrollTop;else if(mode==='scroll'){const i=[...v.children].findIndex(e=>e.offsetTop+e.offsetHeight>v.scrollTop+v.offsetTop+60);if(i>=0)pi=i}else pi=Math.round(Math.abs(v.scrollLeft)/v.clientWidth);label()};
v.onclick=e=>{if(zScale>1.03)return;const x=e.clientX/innerWidth,back=mode==='rtl'?x>.67:x<.33,next=mode==='rtl'?x<.33:x>.67;if(mode!=='scroll'&&(back||next))turn(next?1:-1);else R.classList.toggle('full')};
let tx=null,ty=0,drag=null;
v.ontouchstart=e=>{
 if(e.touches.length===2){
  drag=null;tx=null;
  const img=comic?e.target.closest('.pv img'):null;
  if(comic&&!img)return;
  if(comic&&zImg&&zImg!==img){zScale=1;zX=0;zY=0;applyImgZoom(zImg)}
  zImg=img||null;
  const mx=(e.touches[0].clientX+e.touches[1].clientX)/2,my=(e.touches[0].clientY+e.touches[1].clientY)/2;
  pinch0={d:dist2(e.touches)||1,s:zScale,mx,my,x:zX,y:zY};
  return;
 }
 if(e.touches.length===1){
  const now=Date.now(),img=comic?e.target.closest('.pv img'):null;
  if(now-lastTap<280&&(mode==='book'||img)){lastTap=0;if(zScale>1.02){e.preventDefault();resetZoom();return}}
  lastTap=now;
  if(zScale>1.02&&(mode==='book'||(comic&&img))){
   if(comic)zImg=img;
   pan0={x:e.touches[0].clientX-zX,y:e.touches[0].clientY-zY};
   return;
  }
  if(mode==='book'&&!busy){tx=e.touches[0].clientX;ty=e.touches[0].clientY}
 }
};
v.ontouchmove=e=>{
 if(pinch0&&e.touches.length===2){
  e.preventDefault();
  const nextS=Math.max(1,Math.min(3.5,pinch0.s*(dist2(e.touches)/pinch0.d)));
  if(mode==='book'&&!comic){
   const st=v.querySelector('.bkstage');
   const bx=parseFloat(st?.dataset.baseX)||0,by=parseFloat(st?.dataset.baseY)||0;
   const vr=v.getBoundingClientRect();
   const fx=pinch0.mx-vr.left-bx,fy=pinch0.my-vr.top-by;
   const r=nextS/pinch0.s;
   zX=fx-(fx-pinch0.x)*r;
   zY=fy-(fy-pinch0.y)*r;
   zScale=nextS;
   if(zScale<=1.02){zX=0;zY=0}
   applyBookZoom();
  }else{
   zScale=nextS;
   if(zScale<=1.02){zX=0;zY=0}
   applyImgZoom(zImg);
  }
  return;
 }
 if(pan0&&e.touches.length===1&&zScale>1.02){
  e.preventDefault();
  zX=e.touches[0].clientX-pan0.x;
  zY=e.touches[0].clientY-pan0.y;
  if(mode==='book'&&!comic)applyBookZoom();else applyImgZoom(zImg);
  return;
 }
 if(tx===null||mode!=='book'||zScale>1.02)return;
 const dx=e.touches[0].clientX-tx;if(!drag){const d=dx<0?1:-1;if(Math.abs(dx)<12||busy||pi+d<0||pi+d>=n)return;busy=true;drag={d,k:0,h:peel(d,ty<innerHeight/2)}}e.preventDefault();drag.k=Math.max(0,Math.min(1,-drag.d*dx/(v.clientWidth*.9)));drag.h.set(drag.d>0?drag.k:1-drag.k)};
v.ontouchend=v.ontouchcancel=e=>{
 if(pinch0&&e.touches.length<2){pinch0=null;if(zScale<=1.03)resetZoom();return}
 if(pan0){pan0=null;return}
 if(tx===null||mode!=='book')return;const dx=e.changedTouches[0].clientX-tx;tx=null;if(drag){e.preventDefault();const g=drag,ok=e.type==='touchend'&&g.k>.22;drag=null;if(ok)rustle();g.h.finish(ok)}else if(Math.abs(dx)>50&&zScale<=1.02){e.preventDefault();chap(dx<0?1:-1)}};
$('rl').onclick=()=>turn(mode==='rtl'?1:-1);$('rr').onclick=()=>turn(mode==='rtl'?-1:1);$('rnext').onclick=()=>chap(1);$('rmore').onclick=openSettings;
const resize=()=>{if(mode==='book'&&!comic){pageAt=pi*spread;draw()}},close=()=>{window._atlasNavAt=Date.now();removeEventListener('resize',resize);removeEventListener('popstate',close);document.getElementById('rset')?.remove();document.getElementById('rset-back')?.remove();R.remove();if(then)then();else if(page==='book'&&typeof bookPage==='function')bookPage()};let then=null;$('re').onclick=()=>{const id=ch[ci].id,k=ci;then=()=>{afterEdit=()=>{afterEdit=null;openReader(pid,k)};openEditor(id)};close()};
addEventListener('resize',resize);history.pushState({atlas:'reader'},'');addEventListener('popstate',close);$('rx').onclick=()=>{if(history.state?.atlas==='reader')history.back();else close()};draw()}
function openPages(c){const box=document.createElement('div');box.id='pages';document.body.append(box);const list=tags(c.html),save=()=>{c.html=list.join('');c.words=0;return put('chapters',c)};
const draw=()=>{box.innerHTML=`<div class="rt"><button data-a="x">← Selesai</button><b>${esc(c.title)}</b><small>${list.length} halaman</small></div><div class="grid">${list.map((h,i)=>`<figure>${h}<figcaption><button data-a="l" data-i="${i}">‹</button>${i+1}<button data-a="r" data-i="${i}">›</button><button data-a="d" data-i="${i}">×</button></figcaption></figure>`).join('')}<label>＋ Gambar / ZIP<input type="file" multiple accept="image/*,.zip" hidden></label></div>`;
box.querySelector('input').onchange=async e=>{try{let get_=[];for(const f of [...e.target.files].sort(natural)){if(/\.zip$/i.test(f.name)){const z=await unzip(f);for(const name of [...z.keys()].filter(k=>IMG.test(k)&&!k.startsWith('__MACOSX')).sort((a,b)=>natural({name:a},{name:b})))get_.push(z.get(name))}else get_.push(async()=>f)}
for(const g of get_){const f=await g(),h=await shrink(f,1600);list.push(`<img loading="lazy" src="${h}" alt="">`);try{const buf=await f.arrayBuffer(),hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',buf))].map(x=>x.toString(16).padStart(2,'0')).join('');window.atriaComicPage&&window.atriaComicPage(hash)}catch(err){}box.querySelector('small').textContent=list.length+' halaman'}}catch(err){if(err)alert(err.message)}await save();draw()}};
box.onclick=async e=>{const d=e.target.closest('button')?.dataset;if(!d?.a)return;const i=+d.i;if(d.a==='x'){await save();box.remove();bookPage();afterEdit&&afterEdit();return}if(d.a==='d'){if(!confirm('Hapus halaman ini?'))return;list.splice(i,1)}else{const j=i+(d.a==='l'?-1:1);if(!list[j])return;[list[i],list[j]]=[list[j],list[i]]}await save();draw()};draw()}
