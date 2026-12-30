(()=>{
const KEY='atlas_onboard',$=s=>document.querySelector(s);
const get=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return{}}};
let S=get(),ev=null,root=null,raf=0;
const put=p=>{Object.assign(S,p);try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ev=e});
document.head.insertAdjacentHTML('beforeend',`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Caveat:wght@600&display=swap" crossorigin><style>
body.ob-on #bakBar{display:none!important}
.ob{position:fixed;inset:0;z-index:400}.ob *{box-sizing:border-box}
.ob-full{background:var(--bg);overflow:auto;display:flex;padding:calc(24px + env(safe-area-inset-top)) 22px calc(24px + env(safe-area-inset-bottom))}
.ob-box{margin:auto;width:100%;max-width:440px;text-align:center;animation:obin .4s ease}
.ob h2{font-size:28px;margin-bottom:8px}.ob input{width:100%;margin:14px 0}
.ob button{min-height:44px;border-radius:10px}.ob button.primary{padding-inline:22px}
.ob-row{display:flex;justify-content:space-between;gap:8px;margin-top:16px;flex-wrap:wrap}
.ob-cards{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:14px}
.ob-cards button{border:1px solid var(--line);background:var(--sheet);transition:.2s}
.ob-cards button[aria-pressed=true]{border-color:var(--accent);box-shadow:inset 0 0 0 1px var(--accent);transform:scale(1.02)}
.ob-art{width:110px;height:110px;border-radius:24px;margin-bottom:20px;animation:obfloat 6s ease-in-out infinite}
.ob-tour{pointer-events:none}.ob-hole{position:fixed;box-shadow:0 0 0 200vmax #000b}
.ob-note{position:fixed;width:max-content;max-width:min(250px,78vw);white-space:pre-line;text-align:center;color:#fff;font:600 24px/1.15 Caveat,'Dancing Script',cursive;text-shadow:0 1px 4px #000;opacity:0;transition:opacity .25s}
.ob-note u{display:block;margin-top:10px;font-size:21px;pointer-events:none;cursor:pointer;padding:4px}
.ob-note.on{opacity:1}.ob-note.on u{pointer-events:auto}
.ob-arrow{position:fixed;inset:0;width:100%;height:100%;fill:none;stroke:#fff;stroke-width:2.5;stroke-linecap:round;stroke-linejoin:round;opacity:0;transition:opacity .25s}.ob-arrow.on{opacity:1}
@keyframes obin{from{opacity:0;transform:translateY(10px)}}@keyframes obfloat{50%{transform:translateY(-6px)}}
@media(prefers-reduced-motion:reduce){.ob *{animation:none!important;transition:none!important}}
</style>`);
function clear(){document.body.classList.remove('ob-on');cancelAnimationFrame(raf);root?.remove();root=null}
function screen(html,acts){clear();document.body.classList.add('ob-on');root=document.createElement('div');root.className='ob ob-full';root.setAttribute('role','dialog');root.innerHTML=`<div class="ob-box">${html}</div>`;bind(acts);document.body.append(root)}
function bind(acts){root.onclick=e=>{e.stopPropagation();const b=e.target.closest('[data-a]');if(b)acts[b.dataset.a]?.(b)}}
const btn=(a,t,p)=>`<button data-a="${a}" class="${p?'primary':''}">${t}</button>`;

function welcome(){screen(`<img class="ob-art" src="icon-192.png" alt="Atlas"><h2>Welcome to Atlas</h2><p>Your ideas deserve a world of their own. Let's build yours.</p><div class="ob-row" style="justify-content:center">${btn('go','Get Started',1)}</div>`,{go:()=>setup(0),skip:()=>{put({stage:'done'});clear()}})}
const TYPES=['Novel','Manga','Comic','Webtoon','Screenplay','Script','Short Story','Worldbuilding','Academic Writing / Thesis','Other'];
function setup(n){put({stage:'setup',step:n});S.types=S.types||[];
const nav=next=>`<div class="ob-row">${btn('back','Back')}${btn('next',next,1)}</div>`;
const pages=[
['Give your world a name.','Every great creation starts somewhere. What should we call your project?',`<input id="obv" aria-label="Project Name" placeholder="Project Name" maxlength="24" value="${esc(S.name||'')}">`],
["What's your vision?",'Give your project a short motto that represents its spirit.',`<input id="obv" aria-label="Project Motto" placeholder="Project Motto" maxlength="80" value="${esc(S.motto||'')}">`],
['Choose your creative direction.','What kind of project are you working on? You can select multiple options.',`<div class="ob-cards">${TYPES.map(t=>`<button data-a="pick" aria-pressed="${S.types.includes(t)}">${t}</button>`).join('')}</div>`],
['Ready to begin?','Here is your world.',`<h3>${esc(S.name||'Atlas')}</h3><p>${esc(S.motto||'No motto yet')}</p><p class="muted">${esc(S.types.join(', ')||'No direction chosen')}</p>`]];
const[h,d,body]=pages[n];
const keep=()=>{const v=$('#obv');if(v)put({[n?'motto':'name']:v.value.trim()})};
screen(`<h2>${h}</h2><p>${d}</p>${body}${nav(n===3?'Start Your World':'Continue')}`,{
back:()=>{keep();n?setup(n-1):welcome()},
next:()=>{keep();if(n<3)return setup(n+1);start()},
pick:b=>{const t=b.textContent,on=!S.types.includes(t);put({types:on?[...S.types,t]:S.types.filter(x=>x!==t)});b.setAttribute('aria-pressed',on)}});
$('#obv')?.addEventListener('input',keep)}
function start(){try{const h=JSON.parse(localStorage.getItem('sa_home'))||{},p={...h};if(!h.title&&S.name)p.title=S.name;if(!h.motto&&S.motto)p.motto=S.motto;localStorage.setItem('sa_home',JSON.stringify(p))}catch(e){}tour(0)}

const go=p=>{page=p;render()};
const nav=p=>`#nav [data-page=${p}]`;
const pick=(k,t)=>byId(S[k])?S[k]:data.find(x=>x.type===t)?.id;
let cur=null,box=null,typed=0;
addEventListener('input',()=>typed=Date.now(),true);
const ready=id=>{const i=$(id);return i&&i.value.trim()&&Date.now()-typed>1100};
function make(k,type,name){let x=data.find(y=>y.type===type&&y.name===name);if(!x){x={id:slug(name),name,type,status:'provisional',summary:'',details:'',tags:[],links:[]};data.push(x);save()}put({[k]:x.id});cur.made=1;closeModal();render()}
const toPage=(p,t,enter)=>({enter,path:()=>[[nav(p),t]],done:()=>page===p});
const create=(k,type,name,pg,ask,menu,add)=>({pg,type,base:()=>data.filter(x=>x.type===type).length,
done:m=>{const l=data.filter(x=>x.type===type);if(l.length>m.base){put({[k]:l[l.length-1].id});return true}return m.made},
path:()=>[ready('#fn')?['#modal button.primary','Simpan, biar resmi jadi\nbagian duniamu']:['#fn',ask,['atau pakai nama '+name,()=>make(k,type,name)]],['#addBtn',add],['#fab summary',menu]]});
const marker=()=>`#main g.m[data-id="${pick('pid','places')}"]`,lock='#main .toolbar button';
const STEPS=[
{pg:'home',ok:'#modal button.primary',path:()=>[['#modal','Kasih judul dan motto duniamu.\nUdah pas? Tap Confirm'],['#setTitle','Ganti judulnya di sini'],['#themeBtn','Ini rumahmu.\nBuka roda giginya, yuk']],done:m=>m.hit},
toPage('map','Sekarang, intip petamu'),
{pg:'map',ok:'#modal button.primary',path:()=>[['#modal button.primary','Belum punya map?\nTap Confirm, pakai yang bawaan dulu'],['#mapBtn','Upload map-mu sendiri di sini'],['#fab summary','Punya peta impian?\nBuka ini dulu']],done:m=>m.hit},
create('cid','characters','Atria','map','Siapa nama tokoh pertamamu?','Duniamu masih sepi nih.\nKita isi, yuk','Lahirkan tokoh baru di sini'),
toPage('graph','Lihat dia di sini',()=>{gv='chars';fokus=null}),
{pg:'graph',path:()=>[['#veil .tc','Ini kartunya.\nTutup lewat panah kalau udah'],[`#main g.n[data-id="${pick('cid','characters')}"] circle`,fokus===pick('cid','characters')?'Sekali lagi!':'Kenalan dulu, tap dia']],done:m=>{if($('#veil'))m.seen=1;else return m.seen||!pick('cid','characters')}},
create('pid','places','Atlas','graph','Mau dinamain apa\ntempat pertamamu?','Tokohmu butuh tempat tinggal','Bangun tempat baru di sini'),
toPage('map','Balik ke peta, yuk'),
{pg:'map',path:()=>[[`.inv button[onclick="build('${pick('pid','places')}')"]`,'Taruh dia di peta'],['button.build','Tempat barumu nunggu di sini']],done:()=>!pick('pid','places')||!!byId(pick('pid','places')).map},
{pg:'map',enter:()=>{drag=false;mapPage()},ok:'#veil .kinds button',path:()=>[['#veil .kinds','Tempat macam apa ini?\nPilih ikonnya'],[marker(),'Tap namanya']],done:m=>m.hit},
{pg:'map',path:()=>[[lock,'Mau pindah rumah?\nBuka gemboknya']],done:()=>drag},
{pg:'map',enter:()=>{if(!drag){drag=true;mapPage()}},more:[lock,'#main .atlas'],base:()=>JSON.stringify(byId(pick('pid','places'))?.map),path:m=>[JSON.stringify(byId(pick('pid','places'))?.map)!==m.base?[lock,'Udah betah di situ?\nKunci lagi']:['#main .atlas','Geser sesukamu']],done:()=>!drag},
toPage('book','Ceritamu ditulis di sini'),
{pg:'book',ok:'#m_save',path:()=>[ready('#m_title')?['#m_save','Simpan naskahmu']:['#m_title','Judul ceritamu apa?',['atau pakai judul Atlas',()=>{$('#m_title').value='Atlas';cur.hit=1;$('#m_save').click()}]],['#mmenu button','Mulai naskah baru'],['#fab summary','Buka lembar kosongmu']],done:m=>m.hit},
toPage('home','Pulang sebentar'),
{pg:'home',ok:'#modal button',path:()=>[['#modal .modalhead button','Cadangan disimpan dari sini, kapan aja.\nTutup dulu, yuk'],['#exportBtn','Save data buat cadangan,\nInsert data buat balikin'],['#fab summary','Duniamu berharga.\nIni cara jaganya']],done:m=>m.hit},
toPage('studio','Ada yang nunggu kamu'),
{pg:'studio',enter:()=>{S.gift=window.atlasWelcomeGift?.()},path:m=>{if(!$('#sigPad')&&S.gift&&Date.now()-(m.opened||0)>1500){m.opened=Date.now();setTimeout(()=>cur===m&&AtriaUI.openDelivery(S.gift),500)}return[['#sigPad','Hadiah kecil buatmu.\nTanda tangan di sini']]},done:()=>!window.atlasWelcomeGiftPending?.()}];
function reset(){closeModal();if(typeof closeCard==='function')closeCard();$('#fab').open=false;const p=$('#setPanel');if(p){p.hidden=true;p.classList.remove('open')}}
const shown=e=>{const r=e.getBoundingClientRect();return r.width&&r.height&&(e.checkVisibility?.()??true)};
const vis=q=>{const e=$(q);return e&&shown(e)?e:null};
const find=()=>{for(const p of cur.s.path(cur)){const e=vis(p[0]);if(e)return[e,p]}};
function guard(e){if(!cur||e.target.closest?.('.ob-note'))return;const f=find();if(!f)return;
const allow=[f[0].closest('g.n')||f[0],$('#modal'),$('#veil'),...(cur.s.more||[]).map($)];
if(!e.target.closest?.('#delivClose')&&allow.some(a=>a?.contains(e.target))){const m=cur;if(e.type==='click'&&m.s.ok&&e.target.closest(m.s.ok))setTimeout(()=>m.hit=1,500);return}
e.preventDefault();e.stopPropagation()}
['click','pointerdown'].forEach(t=>document.addEventListener(t,guard,true));
function end(){cur=null;box=null;cancelAnimationFrame(raf);reset();clear()}
function tour(n){if(n>=STEPS.length){end();drag=false;return finish()}
const s=STEPS[n],first=!cur;reset();put({stage:'tour',step:n});s.enter?.();if(first&&s.pg&&page!==s.pg)go(s.pg);
if(!root?.classList.contains('ob-tour')){clear();root=document.createElement('div');root.className='ob ob-tour';root.innerHTML='<div class="ob-hole"></div><svg class="ob-arrow"><path/></svg><div class="ob-note"></div>';document.body.append(root);document.body.classList.add('ob-on')}
const me=cur={s,n};me.base=s.base?.();
const hole=root.querySelector('.ob-hole'),note=root.querySelector('.ob-note'),svg=root.querySelector('.ob-arrow'),path=svg.firstChild;
let key='',since=0,last=performance.now(),lost=last,leaving=false;
const hide=()=>{note.classList.remove('on');svg.classList.remove('on')};hide();
cancelAnimationFrame(raf);
(function frame(now){if(cur!==me)return;const dt=Math.min(.032,Math.max(0,(now||last)-last)/1000);last=now||last;
if(!leaving&&s.done(me)){leaving=true;hide();setTimeout(()=>cur===me&&tour(n+1),350)}
const t=$('#ft');if(s.type&&t&&!t.dataset.ob){t.value=s.type;t.dataset.ob=1}
const f=!leaving&&find();
if(f){lost=last;const[el,[sel,text,alt]]=f,r=el.getBoundingClientRect(),W=innerWidth,H=innerHeight;
const goal=[r.left-6,r.top-6,r.width+12,r.height+12];
box=box||{v:[0,0,0,0],x:[0,0,W,H]};goal.forEach((g,i)=>{box.v[i]+=((g-box.x[i])*120-box.v[i]*22)*dt;box.x[i]+=box.v[i]*dt});
const[x,y,w,h]=box.x;Object.assign(hole.style,{left:x+'px',top:y+'px',width:Math.max(0,w)+'px',height:Math.max(0,h)+'px',borderRadius:Math.max(12,Math.min(28,Math.min(w,h)/2))+'px'});
const k=sel+text;if(k!==key){key=k;since=last;hide()}
if(last-since>260&&!note.classList.contains('on')){note.textContent=text;if(alt){const a=document.createElement('u');a.textContent=alt[0];a.onclick=ev=>{ev.stopPropagation();alt[1]()};note.append(a)}note.classList.add('on');svg.classList.add('on')}
const nw=note.offsetWidth,nh=note.offsetHeight,cx=r.left+r.width/2,up=r.top,down=H-r.bottom;
const above=el.closest('#modal')?up>nh+40:up>down;
const gap=Math.min(64,Math.max(24,(above?up:down)-nh-12));
const nx=Math.max(12,Math.min(W-nw-12,cx-nw/2+(cx<W/2?55:-55)));
const ny=Math.max(10,Math.min(H-nh-10,above?up-gap-nh:r.bottom+gap));
note.style.left=nx+'px';note.style.top=ny+'px';
const x1=nx+nw/2,y1=above?ny+nh+4:ny-4,x2=Math.max(r.left+8,Math.min(r.right-8,cx)),y2=above?r.top-12:r.bottom+12;
if(above?y2>y1+10:y1>y2+10){const bend=x1<x2?-34:34,mx=(x1+x2)/2+bend,my=(y1+y2)/2,a=Math.atan2(y2-my,x2-mx),tip=d=>`${x2-13*Math.cos(a+d)} ${y2-13*Math.sin(a+d)}`;
path.setAttribute('d',`M${x1} ${y1} Q${mx} ${my} ${x2} ${y2} M${tip(.5)} L${x2} ${y2} L${tip(-.5)}`)}else path.setAttribute('d','')}
else if(!leaving){hide();if(last-lost>6000){leaving=true;tour(n+1);return}}
raf=requestAnimationFrame(frame)})()}
function finish(){put({stage:'done'});screen(`<h2>Your World Awaits.</h2><p>Your map is ready, your ideas have a home, and your journey starts here. There's so much more to discover.</p>${btn('go','Explore Atlas',1)}<p class="muted">You can always explore Atlas at your own pace.</p>`,{go:()=>{clear();install()}})}
const installed=()=>navigator.standalone||matchMedia('(display-mode: standalone),(display-mode: fullscreen)').matches;
function install(){if(installed()||S.noInstall)return;screen(`<h2>Take Atlas With You</h2><p>Keep your creative world just one tap away. Add Atlas to your home screen for a more app-like experience.</p><p>Semua file tersimpan lokal di perangkatmu. Tidak ada data yang diunggah sama sekali.</p><p><b>Your Work, Your World.</b></p><p id="obh" class="muted"></p><div class="ob-row" style="justify-content:center">${btn('yes','Install Atlas',1)}${btn('no','Maybe Later')}</div>`,{
no:()=>{put({noInstall:true});clear()},
yes:async b=>{if(ev){const e=ev;ev=null;e.prompt();await e.userChoice;put({noInstall:true});clear()}else{$('#obh').textContent='Open your browser menu (⋮ or the Share button) and choose “Add to Home screen”.';b.hidden=true}}})}

const replay=document.createElement('button');replay.textContent='Atlas tour';
replay.onclick=()=>{$('#fab').open=false;tour(S.stage==='skipped'?S.step||0:0)};$('#amenu').append(replay);
if(!S.stage){if(localStorage.getItem('sa_story_atlas')||localStorage.getItem('sa_home'))put({stage:'done'});else welcome()}
else if(S.stage==='setup')setup(S.step||0);else if(S.stage==='tour')tour(S.step||0);
})();
