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
</style>`);
const isComic=p=>/Manga|Webtoon/.test(p.type),tags=h=>h.match(/<img[^>]*>/g)||[];
let afterEdit=null,audio=null;
const muted=()=>{try{return !!localStorage.getItem('sa_mute')}catch(e){return false}};
function rustle(){if(muted())return;try{audio=audio||new AudioContext();if(audio.state==='suspended')audio.resume();const dur=.3,r=audio.sampleRate,len=Math.floor(r*dur),buf=audio.createBuffer(1,len,r),a=buf.getChannelData(0);let b0=0,b1=0,b2=0;for(let i=0;i<len;i++){const t=i/len,w=Math.random()*2-1;b0=.99765*b0+w*.099046;b1=.963*b1+w*.2965164;b2=.57*b2+w*1.0526913;const pink=(b0+b1+b2+w*.1848)*.16;const lift=Math.sin(Math.PI*Math.min(1,t/.78))**1.6;const land=t>.62?Math.sin(Math.PI*(t-.62)/.38)**2*.28:0;a[i]=pink*(lift*.85+land)}
const src=audio.createBufferSource(),bp=audio.createBiquadFilter(),lp=audio.createBiquadFilter(),vol=audio.createGain(),now=audio.currentTime;src.buffer=buf;bp.type='bandpass';bp.Q.value=.55;bp.frequency.setValueAtTime(520,now);bp.frequency.exponentialRampToValueAtTime(1350,now+dur*.45);bp.frequency.exponentialRampToValueAtTime(480,now+dur);lp.type='lowpass';lp.frequency.setValueAtTime(2100,now);vol.gain.setValueAtTime(.0001,now);vol.gain.linearRampToValueAtTime(.28,now+dur*.28);vol.gain.exponentialRampToValueAtTime(.0001,now+dur);src.connect(bp).connect(lp).connect(vol).connect(audio.destination);src.start(now)}catch(e){}}
async function openReader(pid,at){
const p=await get('projects',pid),ch=await chaptersOf(pid);if(!ch.length)return alert('Belum ada chapter.');
const comic=isComic(p),key='sa_read_'+pid;let s={};try{s=JSON.parse(localStorage.getItem(key))||{}}catch(e){}
const modes=comic?{scroll:'Scroll',ltr:'Geser: kiri → kanan',rtl:'Geser: kanan → kiri'}:{book:'Mode buku',scroll:'Scroll'};
let mode=modes[s.mode]?s.mode:comic?(p.type==='Webtoon'?'scroll':'rtl'):'book',ci=Math.min(at??s.c??0,ch.length-1),pi=at===undefined||at===s.c?s.p||0:0,n=1,busy=false,step=0;
const R=document.createElement('div');R.id='reader';R.innerHTML=`<div class="rt"><button id="rx">✕</button><select id="rc">${ch.map((c,i)=>`<option value="${i}">${esc(c.title)}</option>`).join('')}</select><select id="rm">${Object.entries(modes).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select><button id="re">✎ Edit</button></div><div id="rv"></div><div class="rb"><button id="rl">‹</button><span id="rn"></span><button id="rs" aria-label="Suara kertas"></button><button id="rr">›</button></div>`;document.body.append(R);
let total=1,spread=1,pageAt=pi;
const v=$('rv'),label=()=>{$('rn').textContent=!comic&&mode==='scroll'?esc(ch[ci].title):mode==='book'&&!comic&&spread===2?`${pi*2+1}–${Math.min(pi*2+2,total)} / ${total}`:`${pi+1} / ${n}`;try{localStorage.setItem(key,JSON.stringify({mode,c:ci,p:mode==='book'&&!comic?pi*spread:pi}))}catch(e){}};
const speaker=()=>{$('rs').innerHTML=`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 9h4l5-4v14l-5-4H4z${muted()?'M16 9l5 6M21 9l-5 6':'M16 9q3 3 0 6M19 6q5 6 0 12'}"/></svg>`};
const show=(f,i)=>f.style.transform=`translateX(${-i*step}px)`;
function draw(){const c=ch[ci];$('rs').hidden=mode!=='book';speaker();v.className=mode;$('rc').value=ci;$('rm').value=mode;
if(comic){const t=tags(c.html);v.innerHTML=t.length?t.map(i=>`<div class="pv">${i}</div>`).join(''):'<p class="empty">Chapter ini belum ada halaman.</p>';n=t.length||1;pi=Math.min(pi,n-1);v.children[pi]?.scrollIntoView({block:'start',inline:'start'})}
else if(mode==='scroll'){v.innerHTML=`<article><h2>${esc(c.title)}</h2>${c.html}</article>`;n=1;v.scrollTop=pi}
else{const G=atlasGeo(p),{W,H,T,B,L,R,CW}=G,two=v.clientWidth>v.clientHeight&&v.clientWidth>=700,per=two?2:1;v.innerHTML=`<div class="bkstage${two?' two':''}"><div class="sheet"><div class="flow pg"><h2>${esc(c.title)}</h2>${c.html}</div></div>`;const st=v.firstChild,sh=st.firstChild,f=sh.firstChild,k=Math.min((v.clientWidth-16)/(W*per),(v.clientHeight-12)/H);
st.style.cssText=`width:${W*per}px;height:${H}px;left:${(v.clientWidth-W*per*k)/2}px;top:${(v.clientHeight-H*k)/2}px;transform:scale(${k})`;const gap=two?2*L:L+R,padL=two?R:L;step=per*(CW+gap);
sh.style.padding=`${T}px 0 ${B}px ${padL}px`;
f.style.cssText=`position:relative;width:${per*CW+(per-1)*gap}px;height:${H-T-B}px;column-width:${CW}px;column-gap:${gap}px;column-fill:auto`;
if(pageAt!==null){pi=Math.floor(pageAt/per);pageAt=null}
const fit=()=>{if(!f.isConnected)return;f.querySelectorAll('.rpn').forEach(x=>x.remove());total=Math.max(1,Math.round((f.scrollWidth+gap)/(CW+gap)));atlasMarks(f,total,G,p,two?step:CW+gap,two);n=Math.ceil(total/per);pi=Math.min(pi,n-1);spread=per;show(f,pi);label()};fit();document.fonts.ready.then(fit);f.querySelectorAll('img').forEach(i=>i.onload=fit);return}
label()}
const chap=d=>{if(!ch[ci+d])return;ci+=d;pi=d<0&&mode!=='scroll'?1e9:0;draw()};
// Landscape spread: a 2D page curl around the spine. The book itself never moves.
function flip(d){const t=pi+d,host=v.firstChild,base=host.firstChild,W=base.clientWidth/2,H=base.clientHeight,back=d<0;
const half=(page,right)=>{const box=document.createElement('div'),c=base.cloneNode(true),cs=getComputedStyle(base),pad=cs.padding;box.style.cssText=`position:absolute;top:0;left:${right?W:0}px;width:${W}px;height:${H}px;overflow:hidden;background:var(--sheet);z-index:2`;c.style.cssText=`position:absolute;top:0;bottom:auto;right:auto;left:${right?-W:0}px;width:${2*W}px;height:${H}px;margin:0;box-shadow:none;box-sizing:border-box;padding:${pad}`;show(c.firstChild,page);box.append(c);return box};
const still=half(pi,back),cur=half(pi,!back),flap=half(t,back),wrap=document.createElement('div'),shade=document.createElement('i');
shade.style.cssText='position:absolute;inset:0;pointer-events:none';flap.append(shade);wrap.style.cssText=`position:absolute;inset:0;z-index:5;pointer-events:none;filter:drop-shadow(${back?6:-6}px 4px 10px #0005)`;wrap.append(flap);
const nums=[...host.querySelectorAll('.rpn')];nums.forEach(n=>n.style.visibility='hidden');show(base.firstChild,t);host.append(still,cur,wrap);let q=back?1:0;
const set=p=>{q=p;const k=Math.max(.001,Math.min(1,back?1-p:p)),x=W*(1-k),f=W-x,bow=Math.sin(Math.PI*k),e=Math.min(f*.5,34*bow),sag=22*bow;
 cur.style.width=x+'px';cur.style.left=(back?W-x:W)+'px';cur.firstChild.style.left=(back?x-W:-W)+'px';
 flap.style.left=(back?W-x:W+x-f)+'px';flap.style.width=f+'px';flap.style.height=H+sag+'px';flap.firstChild.style.left=(back?f-2*W:0)+'px';
 // free edge bows outwards and dips, like a lifting sheet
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
v.onscroll=()=>{if(mode==='book')return;if(!comic)pi=v.scrollTop;else if(mode==='scroll'){const i=[...v.children].findIndex(e=>e.offsetTop+e.offsetHeight>v.scrollTop+v.offsetTop+60);if(i>=0)pi=i}else pi=Math.round(Math.abs(v.scrollLeft)/v.clientWidth);label()};
v.onclick=e=>{const x=e.clientX/innerWidth,back=mode==='rtl'?x>.67:x<.33,next=mode==='rtl'?x<.33:x>.67;if(mode!=='scroll'&&(back||next))turn(next?1:-1);else R.classList.toggle('full')};
let tx=null,ty=0,drag=null;
v.ontouchstart=e=>{if(mode==='book'&&!busy&&e.touches.length===1){tx=e.touches[0].clientX;ty=e.touches[0].clientY}};
v.ontouchmove=e=>{if(tx===null||mode!=='book')return;const dx=e.touches[0].clientX-tx;if(!drag){const d=dx<0?1:-1;if(Math.abs(dx)<12||busy||pi+d<0||pi+d>=n)return;busy=true;drag={d,k:0,h:peel(d,ty<innerHeight/2)}}e.preventDefault();drag.k=Math.max(0,Math.min(1,-drag.d*dx/(v.clientWidth*.9)));drag.h.set(drag.d>0?drag.k:1-drag.k)};
v.ontouchend=v.ontouchcancel=e=>{if(tx===null||mode!=='book')return;const dx=e.changedTouches[0].clientX-tx;tx=null;if(drag){e.preventDefault();const g=drag,ok=e.type==='touchend'&&g.k>.22;drag=null;if(ok)rustle();g.h.finish(ok)}else if(Math.abs(dx)>50){e.preventDefault();chap(dx<0?1:-1)}};
$('rs').onclick=()=>{try{localStorage.setItem('sa_mute',muted()?'':'1')}catch(e){}speaker();rustle()};$('rl').onclick=()=>turn(mode==='rtl'?1:-1);$('rr').onclick=()=>turn(mode==='rtl'?-1:1);$('rc').onchange=e=>{ci=+e.target.value;pi=0;draw()};$('rm').onchange=e=>{mode=e.target.value;if(!comic)pi=0;draw()};
const resize=()=>{if(mode==='book'&&!comic){pageAt=pi*spread;draw()}},close=()=>{removeEventListener('resize',resize);removeEventListener('popstate',close);R.remove();if(then)then();else if(page==='book'&&typeof bookPage==='function')bookPage()};let then=null;$('re').onclick=()=>{const id=ch[ci].id,k=ci;then=()=>{afterEdit=()=>{afterEdit=null;openReader(pid,k)};openEditor(id)};history.back()};
addEventListener('resize',resize);history.pushState({},'');addEventListener('popstate',close);$('rx').onclick=()=>history.back();draw()}
function openPages(c){const box=document.createElement('div');box.id='pages';document.body.append(box);const list=tags(c.html),save=()=>{c.html=list.join('');c.words=0;return put('chapters',c)};
const draw=()=>{box.innerHTML=`<div class="rt"><button data-a="x">← Selesai</button><b>${esc(c.title)}</b><small>${list.length} halaman</small></div><div class="grid">${list.map((h,i)=>`<figure>${h}<figcaption><button data-a="l" data-i="${i}">‹</button>${i+1}<button data-a="r" data-i="${i}">›</button><button data-a="d" data-i="${i}">×</button></figcaption></figure>`).join('')}<label>＋ Gambar / ZIP<input type="file" multiple accept="image/*,.zip" hidden></label></div>`;
box.querySelector('input').onchange=async e=>{try{let get_=[];for(const f of [...e.target.files].sort(natural)){if(/\.zip$/i.test(f.name)){const z=await unzip(f);for(const name of [...z.keys()].filter(k=>IMG.test(k)&&!k.startsWith('__MACOSX')).sort((a,b)=>natural({name:a},{name:b})))get_.push(z.get(name))}else get_.push(async()=>f)}
for(const g of get_){const f=await g(),h=await shrink(f,1600);list.push(`<img loading="lazy" src="${h}" alt="">`);try{const buf=await f.arrayBuffer(),hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',buf))].map(x=>x.toString(16).padStart(2,'0')).join('');window.atriaComicPage&&window.atriaComicPage(hash)}catch(err){}box.querySelector('small').textContent=list.length+' halaman'}}catch(err){if(err)alert(err.message)}await save();draw()}};
box.onclick=async e=>{const d=e.target.closest('button')?.dataset;if(!d?.a)return;const i=+d.i;if(d.a==='x'){await save();box.remove();bookPage();afterEdit&&afterEdit();return}if(d.a==='d'){if(!confirm('Hapus halaman ini?'))return;list.splice(i,1)}else{const j=i+(d.a==='l'?-1:1);if(!list[j])return;[list[i],list[j]]=[list[j],list[i]]}await save();draw()};draw()}
