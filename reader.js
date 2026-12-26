const isComic=p=>/Manga|Webtoon/.test(p.type),tags=h=>h.match(/<img[^>]*>/g)||[];

// Comic page reward tracking
let comicPageSubmittedHashes=[]; // track page hashes already rewarded for Bit

async function recordComicPageReward(pageHash){
  // Check if already rewarded
  if(comicPageSubmittedHashes.includes(pageHash))return 0;

  comicPageSubmittedHashes.push(pageHash);

  // Use the manuskrip.js Phase 1 reward system
  // We'll call the global function if available, otherwise use localStorage fallback
  const existingRewards=JSON.parse(localStorage.getItem('comic_page_rewards')||'[]');
  const alreadyGiven=existingRewards.some(r=>r.hash===pageHash);
  if(alreadyGiven)return 0;

  // Award 50 Bit per eligible page
  const newBalance=Math.max(0,(localStorage.getItem('bitBalance')||0)-(-50));
  localStorage.setItem('bitBalance',newBalance);

  // Record the reward
  existingRewards.push({hash:pageHash,time:Date.now(),bit:50});
  localStorage.setItem('comic_page_rewards',JSON.stringify(existingRewards));

  // Update UI
  document.getElementById('bitAmount').textContent=newBalance;

  return 50;
}
let afterEdit=null,audio=null;
const muted=()=>{try{return !!localStorage.getItem('sa_mute')}catch(e){return false}};
function rustle(){if(muted())return;try{audio=audio||new AudioContext();audio.resume();const dur=.55,r=audio.sampleRate,buf=audio.createBuffer(1,r*dur,r),a=buf.getChannelData(0);let g=0;for(let i=0;i<a.length;i++){const t=i/a.length;if(i%240===0)g=.25+Math.random()**2;a[i]=(Math.random()*2-1)*g*Math.sin(Math.PI*t)**1.4*(t>.8?1.6:1)}
const src=audio.createBufferSource(),f=audio.createBiquadFilter(),vol=audio.createGain(),now=audio.currentTime;src.buffer=buf;f.type='bandpass';f.Q.value=.6;f.frequency.setValueAtTime(1400,now);f.frequency.exponentialRampToValueAtTime(4500,now+dur);vol.gain.value=.45;src.connect(f).connect(vol).connect(audio.destination);src.start()}catch(e){}}
async function openReader(pid,at){
const p=await get('projects',pid),ch=await chaptersOf(pid);if(!ch.length)return alert('Belum ada chapter.');
const comic=isComic(p),key='sa_read_'+pid;let s={};try{s=JSON.parse(localStorage.getItem(key))||{}}catch(e){}
const modes=comic?{scroll:'Scroll',ltr:'Geser: kiri → kanan',rtl:'Geser: kanan → kiri'}:{book:'Mode buku',scroll:'Scroll'};
let mode=modes[s.mode]?s.mode:comic?(p.type==='Webtoon'?'scroll':'rtl'):'book',ci=Math.min(at??s.c??0,ch.length-1),pi=at===undefined||at===s.c?s.p||0:0,n=1,busy=false,step=0;
const R=document.createElement('div');R.id='reader';R.innerHTML=`<div class="rt"><button id="rx">✕</button><select id="rc">${ch.map((c,i)=>`<option value="${i}">${esc(c.title)}</option>`).join('')}</select><select id="rm">${Object.entries(modes).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select><button id="re">✎ Edit</button></div><div id="rv"></div><div class="rb"><button id="rl">‹</button><span id="rn"></span><button id="rs" aria-label="Suara kertas"></button><button id="rr">›</button></div>`;document.body.append(R);
const v=$('rv'),label=()=>{$('rn').textContent=!comic&&mode==='scroll'?esc(ch[ci].title):`${pi+1} / ${n}`;try{localStorage.setItem(key,JSON.stringify({mode,c:ci,p:pi}))}catch(e){}};
const speaker=()=>{$('rs').innerHTML=`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 9h4l5-4v14l-5-4H4z${muted()?'M16 9l5 6M21 9l-5 6':'M16 9q3 3 0 6M19 6q5 6 0 12'}"/></svg>`};
const show=(f,i)=>f.style.transform=`translateX(${-i*step}px)`;
function draw(){const c=ch[ci];$('rs').hidden=mode!=='book';speaker();v.className=mode;$('rc').value=ci;$('rm').value=mode;
if(comic){const t=tags(c.html);v.innerHTML=t.length?t.map(i=>`<div class="pv">${i}</div>`).join(''):'<p class="empty">Chapter ini belum ada halaman.</p>';n=t.length||1;pi=Math.min(pi,n-1);v.children[pi]?.scrollIntoView({block:'start',inline:'start'})}
else if(mode==='scroll'){v.innerHTML=`<article><h2>${esc(c.title)}</h2>${c.html}</article>`;n=1;v.scrollTop=pi}
else{v.innerHTML=`<div class="sheet"><div class="flow"><h2>${esc(c.title)}</h2>${c.html}</div></div>`;const sh=v.firstChild,f=sh.firstChild;step=sh.clientWidth;f.style.width=step-52+'px';f.style.columnWidth=(v.clientWidth>v.clientHeight?(step-104)/2:step-52)+'px';
const fit=()=>{if(!f.isConnected)return;n=Math.max(1,Math.round((f.scrollWidth+52)/step));pi=Math.min(pi,n-1);show(f,pi);label()};fit();f.querySelectorAll('img').forEach(i=>i.onload=fit);return}
label()}
const chap=d=>{if(!ch[ci+d])return;ci+=d;pi=d<0&&mode!=='scroll'?1e9:0;draw()};
function peel(d,top){const t=pi+d,base=v.firstChild,leaf=base.cloneNode(true);leaf.classList.add('leaf');show(leaf.firstChild,d>0?pi:t);show(base.firstChild,d>0?t:pi);v.append(leaf);
const W=base.clientWidth,H=base.clientHeight,C=[W,top?0:H],mix=(a,c)=>`style="stop-color:color-mix(in srgb,var(--sheet) ${a}%,${c})"`;
v.insertAdjacentHTML('beforeend',`<svg class="curl" style="left:${base.offsetLeft}px;top:${base.offsetTop}px" width="${W}" height="${H}"><defs><linearGradient id="gf" gradientUnits="userSpaceOnUse"><stop offset="0" ${mix(68,'#000')}/><stop offset=".14" ${mix(70,'#fff')}/><stop offset=".55" ${mix(100,'#000')}/><stop offset="1" ${mix(82,'#000')}/></linearGradient><linearGradient id="gs" gradientUnits="userSpaceOnUse"><stop offset="0" stop-opacity=".4"/><stop offset="1" stop-opacity="0"/></linearGradient></defs><polygon fill="url(#gs)"/><polygon class="fl" fill="url(#gf)"/></svg>`);
const svg=v.lastChild,[sh,fl]=svg.querySelectorAll('polygon'),[gf,gs]=svg.querySelectorAll('linearGradient'),lift=H*.22;let q=d>0?0:1;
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
const resize=()=>mode==='book'&&draw(),close=()=>{removeEventListener('resize',resize);removeEventListener('popstate',close);R.remove();then&&then()};let then=null;$('re').onclick=()=>{const id=ch[ci].id,k=ci;then=()=>{afterEdit=()=>{afterEdit=null;openReader(pid,k)};openEditor(id)};history.back()};
addEventListener('resize',resize);history.pushState({},'');addEventListener('popstate',close);$('rx').onclick=()=>history.back();draw()}
function openPages(c){const box=document.createElement('div');box.id='pages';document.body.append(box);const list=tags(c.html),save=()=>{c.html=list.join('');c.words=0;return put('chapters',c)};
const draw=()=>{box.innerHTML=`<div class="rt"><button data-a="x">← Selesai</button><b>${esc(c.title)}</b><small>${list.length} halaman</small></div><div class="grid">${list.map((h,i)=>`<figure>${h}<figcaption><button data-a="l" data-i="${i}">‹</button>${i+1}<button data-a="r" data-i="${i}">›</button><button data-a="d" data-i="${i}">×</button></figcaption></figure>`).join('')}<label>＋ Gambar / ZIP<input type="file" multiple accept="image/*,.zip" hidden></label></div>`;
box.querySelector('input').onchange=async e=>{try{let get_=[];for(const f of [...e.target.files].sort(natural)){if(/\.zip$/i.test(f.name)){const z=await unzip(f);for(const name of [...z.keys()].filter(k=>IMG.test(k)&&!k.startsWith('__MACOSX')).sort((a,b)=>natural({name:a},{name:b})))get_.push(z.get(name))}else get_.push(async()=>f)}
for(const g of get_){list.push(`<img loading="lazy" src="${await shrink(await g(),1600)}" alt="">`);box.querySelector('small').textContent=list.length+' halaman'}}catch(err){if(err)alert(err.message)}await save();draw()}};
box.onclick=async e=>{const d=e.target.closest('button')?.dataset;if(!d?.a)return;const i=+d.i;if(d.a==='x'){await save();box.remove();bookPage();afterEdit&&afterEdit();return}if(d.a==='d'){if(!confirm('Hapus halaman ini?'))return;list.splice(i,1)}else{const j=i+(d.a==='l'?-1:1);if(!list[j])return;[list[i],list[j]]=[list[j],list[i]]}await save();draw()};draw()}
