(()=>{
const KEY='atlas_onboard',$=s=>document.querySelector(s);
const get=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return{}}};
let S=get(),ev=null,root=null,raf=0;
const put=p=>{Object.assign(S,p);try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ev=e});
document.head.insertAdjacentHTML('beforeend',`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Caveat:wght@600&family=Great+Vibes&family=Cormorant:wght@400;500&display=swap" crossorigin><style>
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
.ob button:disabled{opacity:.4}.ob-art{width:110px;height:110px;border-radius:24px;margin-bottom:20px;animation:obfloat 6s ease-in-out infinite}
.ob-in{animation:obin .6s ease}.ob-out{opacity:0;transition:opacity .45s}.ob-tour{pointer-events:none}.ob-hole{position:fixed;box-shadow:0 0 0 200vmax #000b}
.ob-note{position:fixed;width:max-content;max-width:min(250px,78vw);white-space:pre-line;text-align:center;color:#fff;font:600 24px/1.15 Caveat,'Dancing Script',cursive;text-shadow:0 0 3px #000,0 0 6px #000,0 0 12px #000;opacity:0;transition:opacity .25s}
.ob-note u{display:block;margin-top:10px;font-size:21px;pointer-events:none;cursor:pointer;padding:4px}
.ob-note.on{opacity:1}.ob-note.on u{pointer-events:auto}
.ob-hole.dim{background:#000a}.ob-note.pill{background:#000d;border-radius:14px;padding:4px 12px}
#giftLetter{position:fixed;inset:0;z-index:390;background:#000a;display:flex;overflow:auto;padding:16px 16px 110px}
#glCard{margin:auto;width:100%;max-width:330px;background:#fbf9f5;color:#2f2a26;text-align:center;padding:26px 22px;box-shadow:0 18px 50px #0008;font:15px/1.5 Cormorant,Georgia,serif;animation:obin .5s ease}
#glCard h2{letter-spacing:.3em;font:500 30px Cormorant,Georgia,serif;margin:0}#glCard small{letter-spacing:.3em}
.gl-name{font:400 40px/1.3 'Great Vibes',cursive;margin-bottom:6px;overflow-wrap:anywhere}
.gl-sign{display:flex;justify-content:center;align-items:center;gap:14px;margin-top:14px}.gl-sign span{display:block;font:400 26px 'Great Vibes',cursive}.gl-sign b{letter-spacing:.25em}
#glStamp{width:68px;height:68px;padding:4px;background:transparent;border:1.5px solid #8a7d70;border-radius:0}
#glStamp img{width:100%;border-radius:50%;opacity:.85;animation:glstamp .35s ease-in}@keyframes glstamp{from{transform:scale(2.2);opacity:0}}
.ob-arrow{position:fixed;inset:0;width:100%;height:100%;fill:none;stroke:#fff;stroke-width:2.5;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 0 3px #000);opacity:0;transition:opacity .25s}.ob-arrow.on{opacity:1}
@keyframes obin{from{opacity:0;transform:translateY(10px)}}@keyframes obfloat{50%{transform:translateY(-6px)}}
@media(prefers-reduced-motion:reduce){.ob *{animation:none!important;transition:none!important}}
</style>`);
function clear(){document.body.classList.remove('ob-on');cancelAnimationFrame(raf);root?.remove();root=null}
function screen(html,acts){clear();document.body.classList.add('ob-on');root=document.createElement('div');root.className='ob ob-full';root.setAttribute('role','dialog');root.innerHTML=`<div class="ob-box">${html}</div>`;bind(acts);document.body.append(root)}
function bind(acts){root.onclick=e=>{e.stopPropagation();const b=e.target.closest('[data-a]');if(b)acts[b.dataset.a]?.(b)}}
const btn=(a,t,p)=>`<button data-a="${a}" class="${p?'primary':''}">${t}</button>`;

function welcome(){screen(`<img class="ob-art" src="icon-192.png" alt="Atlas"><h2>Welcome to Atlas</h2><p>Your ideas deserve a world of their own. Let's build yours.</p><div class="ob-row" style="justify-content:center">${btn('go','Get Started',1)}</div>`,{go:()=>setup(0),skip:()=>{put({stage:'done'});clear()}})}
function language(pick){const lb=(v,t)=>`<button data-a="set" data-v="${v}" aria-pressed="${pick===v}">${t}</button>`;
screen(`<div class="ob-cards">${lb('en','EN')}${lb('id','ID')}</div><div class="ob-row" style="justify-content:center"><button data-a="ok" class="primary" ${pick?'':'disabled'}>Confirm</button></div>`,{
set:b=>language(b.dataset.v),ok:()=>{try{localStorage.setItem('atria_lang',pick)}catch(e){}document.documentElement.lang=pick;welcome();render()}})}
const TYPES=['Novel','Manga','Comic','Webtoon','Screenplay','Script','Short Story','Worldbuilding','Academic Writing / Thesis','Other'];
function setup(n){put({stage:'setup',step:n});S.types=S.types||[];
const nav=next=>`<div class="ob-row">${btn('back','Back')}<span>${n===1||n===2?btn('skip','Skip'):''} ${btn('next',next,1)}</span></div>`;
const field=(label,key,max)=>`<input id="obv" aria-label="${label}" placeholder="${label}" maxlength="${max}" value="${esc(S[key]||'')}">`;
const keys=['nick','name','motto'],pages=[
['Mau dipanggil apa?','Biar Atria tahu cara menyapamu.',()=>field('Nama panggilan','nick',24)],
['Give your world a name.','Every great creation starts somewhere. What should we call your project?',()=>field('Project Name','name',24)],
["What's your vision?",'Give your project a short motto that represents its spirit.',()=>field('Project Motto','motto',80)],
['Choose your creative direction.','You can select multiple options.',()=>`<div class="ob-cards">${TYPES.map(t=>`<button data-a="pick" data-v="${t}" aria-pressed="${S.types.includes(t)}">${t}</button>`).join('')}</div>`],
['Ready to begin?','Here is your world.',()=>`<h3>${esc(S.name||'Atlas')}</h3><p>${esc(S.motto||'No motto yet')}</p><p class="muted">${esc(S.types.map(t=>window.AtriaI18n?AtriaI18n.tr(t,localStorage.atria_lang):t).join(', '))}</p>`]];
const[h,d,body]=pages[n];
const sync=()=>{const x=root.querySelector('[data-a=next]');x.disabled=(n===0&&!$('#obv').value.trim())||(n===3&&!S.types.length)};
const keep=()=>{const v=$('#obv');if(v)put({[keys[n]]:v.value.trim()})};
screen(`<h2>${h}</h2><p>${d}</p>${body()}${nav(n===4?'Start Your World':'Continue')}`,{
back:()=>{keep();n?setup(n-1):welcome()},
skip:()=>{put({[keys[n]]:''});setup(n+1)},
next:()=>{keep();if(n===0&&S.nick.trim().toLowerCase()==='mikuahh'){put({stage:'done'});clear();return render()}if(n<4)return setup(n+1);start()},
pick:b=>{const t=b.dataset.v,on=!S.types.includes(t);put({types:on?[...S.types,t]:S.types.filter(x=>x!==t)});b.setAttribute('aria-pressed',on);sync()}});
sync();$('#obv')?.addEventListener('input',()=>{keep();sync()})}
function start(){try{const h=JSON.parse(localStorage.getItem('sa_home'))||{},p={...h};if(!h.title&&S.name)p.title=S.name;if(!h.motto&&S.motto)p.motto=S.motto;localStorage.setItem('sa_home',JSON.stringify(p))}catch(e){}tour(0)}

const go=p=>{page=p;render()};
const nav=p=>`#nav [data-page=${p}]`;
const pick=(k,t)=>byId(S[k])?S[k]:data.find(x=>x.type===t)?.id;
let cur=null,box=null,typed=0;
addEventListener('input',()=>typed=Date.now(),true);
const ready=id=>{const i=$(id);return i&&i.value.trim()&&Date.now()-typed>1100};
const BIO='Partner kerjamu yang siap membantu mengatur, mencatat, dan memantau setiap progres agar semua tetap terarah.';
async function autofill(type,name){const me=cur;me.typing=1;document.activeElement?.blur();
const write=async(q,v,ms)=>{const i=$(q);if(!i)return;for(let n=1;n<=v.length;n++){i.value=v.slice(0,n);await new Promise(r=>setTimeout(r,ms))}};
await write('#fn',name,70);if(type==='characters'){const g=$('#fg');if(g)g.value='female';await write('#fsummary',localStorage.atria_lang==='en'?'Your work partner, ready to help organize, record, and track every bit of progress so everything stays on course.':BIO,12);put({auto:1})}me.typing=0;me.filled=1}
const toPage=(p,t,enter)=>({enter,path:()=>[[nav(p),t]],done:()=>page===p});
const create=(k,type,name,pg,ask,menu,add)=>({pg,type,base:()=>data.filter(x=>x.type===type).length,
done:m=>{const l=data.filter(x=>x.type===type);if(l.length>m.base){const x=l[l.length-1];put({[k]:x.id});
if(type==='characters'&&S.auto&&x.name==='Atria'){x.photo='atria-profile.png';x.half='atria-half.png';x.gender='female';save();put({auto:0})}return true}},
path:m=>m.typing?[['#fn','Sebentar, diisiin ya...',null,{lock:1}]]:[...(type==='places'&&(m.filled||ready('#fn'))&&$(tick())&&!$(tick()).checked?[[tick(),'Centang dia,\nbiar mereka terhubung']]:[]),(m.filled||ready('#fn'))?['#modal button.primary','Simpan, biar resmi jadi\nbagian duniamu']:['#fn',ask,['atau pakai nama '+name,()=>autofill(type,name)]],['#addBtn',add],['#fab summary',menu]]});
const tick=()=>`#pick input[value="${pick('cid','characters')}"]`;
const marker=()=>`#main g.m[data-id="${pick('pid','places')}"]`,lock='#main .toolbar button';
const STEPS=[
{pg:'home',ok:'#modal button.primary',path:()=>{const k=null;return[['#modal','Kasih judul dan motto duniamu.\nUdah pas? Tap Confirm',k],['#setTitle','Ganti judulnya di sini',k],['#themeBtn','Ini rumahmu.\nBuka roda giginya, yuk',k]]},done:m=>m.hit},
toPage('map','Sekarang, intip petamu'),
{pg:'map',ok:'#modal button.primary',path:()=>{const up=!!mapCfg().img;return[['#h_mapfile',up?'Petamu udah terpasang!':'Upload petamu di sini',null,{hi:['#modal'],ms:0,pad:1,over:'^#modal',next:['#modal button.primary',up?'Tap Confirm':'Belum punya?\nTap Confirm aja',0,'#modal button.primary']}],['#mapBtn','Upload map-mu sendiri di sini'],['#fab summary','Punya peta impian?\nBuka ini dulu']]},done:m=>m.hit},
create('cid','characters','Atria','map','Siapa nama tokoh pertamamu?','Duniamu masih sepi nih.\nKita isi, yuk','Lahirkan tokoh baru di sini'),
toPage('graph','Lihat dia di sini',()=>{gv='chars';fokus=null}),
{pg:'graph',path:()=>[['#veil .tc','Ini kartunya.\nTutup lewat panah kalau udah'],[`#main g.n[data-id="${pick('cid','characters')}"]`,fokus===pick('cid','characters')?'Sekali lagi!':'Kenalan dulu, tap dia']],done:m=>{if($('#veil'))m.seen=1;else return m.seen||!pick('cid','characters')}},
toPage('home','Pulang dulu, yuk'),
{pg:'home',ok:'#modal button.primary',need:()=>[...document.querySelectorAll('.h_cast')].some(e=>e.value===pick('cid','characters')),path:m=>[$('.h_cast')&&!m.s.need()?['.h_cast','Pilih tokohmu di sini']:['#modal button.primary','Tap Confirm'],['#setCast','Ganti karakter utamamu di sini'],['#themeBtn','Ini rumahmu.\nBuka roda giginya, yuk']],done:m=>m.hit},
{pg:'home',path:()=>[['#main .duo','Tada- karaktermu ada di halaman utama',null,{lock:1}]],done:m=>Date.now()-(m.t=m.t||Date.now())>5000},
create('pid','places','Atlas','graph','Mau dinamain apa\ntempat pertamamu?','Tokohmu butuh tempat tinggal','Bangun tempat baru di sini'),
{pg:'graph',enter:()=>{gv='chars';fokus=pick('cid','characters');if(page==='graph')render()},path:()=>page==='graph'?[[`#main g.n[data-id="${pick('cid','characters')}"]`,'Lihat, mereka udah terhubung',null,{hi:['#main',nav('map')],next:[nav('map'),'ketuk untuk melanjutkan']}]]:[[nav('graph'),'Cek, mereka udah nyambung?']],done:()=>page==='map'},
{pg:'map',path:()=>[[`.inv button[onclick="build('${pick('pid','places')}')"]`,'Taruh dia di peta'],['button.build','Tempat barumu nunggu di sini']],done:()=>!pick('pid','places')||!!byId(pick('pid','places')).map},
{pg:'map',enter:()=>{drag=false;mapPage()},path:()=>[['#veil .kinds','Pilih kategori sesukamu',null,{hi:['#veil'],next:['#veil [data-x]','ketuk untuk melanjutkan']}],[marker(),'Tap namanya']],done:m=>m.ready2&&!$('#veil')},
{pg:'map',path:()=>[[lock,'Mau pindah rumah?\nBuka gemboknya']],done:()=>drag},
{pg:'map',enter:()=>{if(!drag){drag=true;mapPage()}},path:()=>[['#main .atlas','Geser tempatmu sesukamu',null,{hi:[lock,'#main .atlas'],next:[lock,'Udah pas?\nKunci di sini']}]],done:()=>!drag},
toPage('book','Ceritamu ditulis di sini'),
{pg:'book',ok:'#m_save',path:()=>[isWelcome()?['#m_save','Simpan naskahmu']:['#m_title','Ketik "Welcome"\njadi judulnya'],['#mmenu button','Mulai naskah baru'],['#fab summary','Buka lembar kosongmu']],done:m=>m.hit},
{pg:'book',path:()=>[chapterStep()],done:()=>S.written&&!$('#editor')&&!$('#reader')&&/atria welcome note$/i.test($('.chap .t b')?.textContent.trim()||'')},
toPage('studio','Ada yang nunggu kamu'),
{pg:'studio',intro:1},
{pg:'studio',enter:()=>{window.atlasWelcomeGift?.();render()},path:()=>[['#glStamp','Tap kotaknya\nbuat stempel',null,{hi:['#giftLetter'],below:'#glCard'}],[giftBox,'Klaim hadiah',null,{hi:['#main']}]],done:()=>!window.atlasWelcomeGiftPending?.()}];
// Delivery box hitbox inside the room canvas (same numbers as onRoomTap).
function giftBox(){const c=$('#room');if(!c||!shown(c))return null;const r=c.getBoundingClientRect(),kx=r.width/AtriaArt.W,ky=r.height/AtriaArt.H;return{el:c,rect:new DOMRect(r.left+94*kx,r.top+114*ky,38*kx,26*ky)}}
function intro(n){cur=null;cancelAnimationFrame(raf);box=null;reset();
screen(`<img class="ob-art" src="icon-192.png" alt=""><h2>Meet Atria</h2><p>Your digital partner who helps track your work and keeps you company while you create.</p>${btn('go','Continue on',1)}`,{go:()=>{const el=root;el.classList.add('ob-out');setTimeout(()=>{if(root===el)tour(n+1)},450)}});root.classList.add('ob-in')}
const isWelcome=()=>$('#m_title')?.value.trim().toLowerCase()==='welcome';
function chapterStep(){
if($('#editor')){if(S.written)return['#e_back','Udah jadi.\nTap Selesai'];atriaWrite();return['#editor .eh b','Atria lagi nulis buat kamu...',null,{hi:['#editor'],lock:1}]}
if($('#reader'))return S.written?['#reader','Geser ke kiri\nbuat balik halaman',null,{dim:1,ms:5000,next:['#rx','Tutup di sini',1]}]:['#re','Tap edit,\nAtria mau nulis'];
if($('.chap .t')){if(!S.written)return['.chap .t','Buka Chapter 1'];const named=!/chapter 1$/i.test($('.chap .t b').textContent.trim());return['[onclick^="renameCh("]',named?'Hampir! Namanya harus\n"Atria welcome note"':'Tap pensil, ganti namanya jadi\n"Atria welcome note"']}
return['[onclick^="addCh("]','Tambah chapter pertamamu']}
let writing=null;
async function atriaWrite(){const b=$('#editor .ebody');if(!b||writing===b)return;writing=b;b.contentEditable='false';b.blur();
const words=(await(await fetch('atria_welcome_note.txt')).text()).trim().split(/(?<=\s)/),reward=window.atlaWords;window.atlaWords=()=>{};let start;
const step=t=>{if(!b.isConnected){writing=null;window.atlaWords=reward;return}start=start||t;const k=Math.min(1,(t-start)/5000);
b.innerHTML=words.slice(0,Math.ceil(k*words.length)).join('').split(/\r?\n/).map(l=>`<div>${esc(l)||'<br>'}</div>`).join('');b.scrollTop=b.scrollHeight;
if(k<1)return requestAnimationFrame(step);b.dispatchEvent(new Event('input'));setTimeout(()=>{window.atlaWords=reward;put({written:1})},900)};requestAnimationFrame(step)}
function letter(){if($('#giftLetter'))return;const v=document.createElement('div');v.id='giftLetter';
v.innerHTML=`<div id="glCard"><h2>WELCOME</h2><small>TO</small><div class="gl-name">${esc(S.nick||'Partner')}</div><p>I'm here to help you organize your work, track your progress, and keep every plan on course.</p><p>Let's grow and achieve more together. Here's a little gift from me to start our journey!</p><div class="gl-sign"><button id="glStamp" aria-label="Stempel"></button><div><span>with love</span><b>ATRIA</b></div></div></div>`;
document.body.append(v);const b=v.querySelector('#glStamp');b.onclick=()=>{if(b.firstChild)return;b.innerHTML='<img src="icon-192.png" alt="">';setTimeout(()=>{v.remove();window.atlasClaimGift()},1300)}}
const openDeliv=AtriaUI.openDelivery;AtriaUI.openDelivery=function(){return window.atlasWelcomeGiftPending?.()?letter():openDeliv.apply(this,arguments)};
function reset(){$('#modal').style.paddingBottom='';closeModal();if(typeof closeCard==='function')closeCard();$('#fab').open=false;const p=$('#setPanel');if(p){p.hidden=true;p.classList.remove('open')}}
const shown=e=>{const r=e.getBoundingClientRect();return r.width&&r.height&&(e.checkVisibility?.()??true)};
const vis=q=>{const e=$(q);return e&&shown(e)?e:null};
const locate=q=>{if(typeof q==='function')return q();const e=vis(q);return e&&{el:e,rect:e.getBoundingClientRect()}};
const find=()=>{for(const p of cur.s.path(cur)){const t=locate(p[0]);if(t)return[t,p]}};
const inside=(r,e)=>e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;
function guard(e){if(!cur||e.target.closest?.('.ob-note'))return;const f=find();if(!f)return;const[t,[sel,,,o]]=f,m=cur;
let ok;
if(typeof sel==='function')ok=t.el===e.target&&inside(t.rect,e);
else{const allow=[t.el.closest('g.n')||t.el.closest('label')||t.el,$('#modal'),...(o?.hi||[]).map($),!o&&$('#veil')];ok=allow.some(a=>a?.contains(e.target));
if(o?.next&&!m.ready2&&(e.target.closest(o.next[0])||e.target.id==='veil'))ok=false;
if(o?.next&&m.ready2&&e.target.closest(o.next[0]))ok=true}
if(o?.lock)ok=false;if(m.s.need&&e.target.closest(m.s.ok)&&!m.s.need())ok=false;if(sel==='#m_title'||sel==='#m_save'){if(e.target.closest('#m_save')&&!isWelcome())ok=false}
if(ok){if(e.type==='click'&&m.s.ok&&e.target.closest(m.s.ok)){m.freeze=1;setTimeout(()=>{m.hit=1;m.freeze=0},500)};return}
e.preventDefault();e.stopPropagation()}
addEventListener('touchmove',e=>{if(document.body.classList.contains('ob-on')&&e.touches.length>1)e.preventDefault()},{passive:false,capture:true});
['click','pointerdown'].forEach(t=>document.addEventListener(t,guard,true));
function end(){cur=null;box=null;cancelAnimationFrame(raf);reset();clear()}
function tour(n){if(n>=STEPS.length){end();drag=false;return finish()}
const s=STEPS[n],first=!cur;if(s.intro){put({stage:'tour',step:n});if(first&&page!==s.pg)go(s.pg);return intro(n)}reset();put({stage:'tour',step:n});s.enter?.();if(first&&s.pg&&page!==s.pg)go(s.pg);
if(!root?.classList.contains('ob-tour')){clear();root=document.createElement('div');root.className='ob ob-tour';root.innerHTML='<div class="ob-hole"></div><svg class="ob-arrow"><path/></svg><div class="ob-note"></div><svg class="ob-arrow"><path/></svg><div class="ob-note"></div>';document.body.append(root);document.body.classList.add('ob-on')}
const me=cur={s,n};me.base=s.base?.();
const hole=root.querySelector('.ob-hole'),[a,b]=[...root.querySelectorAll('.ob-note')].map(note=>({note,svg:note.previousSibling,key:'',since:0}));
let last=performance.now(),lost=last,leaving=false,seen=0;
const hide=p=>{p.note.classList.remove('on');p.svg.classList.remove('on')};hide(a);hide(b);
cancelAnimationFrame(raf);
(function frame(now){if(cur!==me)return;const dt=Math.min(.032,Math.max(0,(now||last)-last)/1000);last=now||last;
if(!leaving&&s.done(me)){leaving=true;hide(a);hide(b);setTimeout(()=>cur===me&&tour(n+1),350)}
const t=$('#ft');if(s.type&&t&&!t.dataset.ob){t.value=s.type;t.dataset.ob=1}
let f=!leaving&&!me.freeze&&find();
if(f){const id=String(f[1][0]);if(id!==me.to){me.to=id;me.at=last}if(me.on&&me.on!==id&&last-me.at<220){f=null;lost=last}else me.on=id}
if(f){lost=last;const[tg,[sel,text,alt,o]]=f;
if(sel!=='#room'&&typeof sel==='string'&&tg.el.id!=='modal'&&!tg.el.dataset.ob&&(tg.rect.bottom>innerHeight-8||tg.rect.top<0)){tg.el.dataset.ob=1;tg.el.scrollIntoView({block:'center'})}
const rs=o?.hi?o.hi.map(vis).filter(Boolean).map(e=>e.getBoundingClientRect()):[tg.rect],W=innerWidth,H=innerHeight;
const l=Math.min(...rs.map(r=>r.left)),u=Math.min(...rs.map(r=>r.top));
const goal=[l-6,u-6,Math.max(...rs.map(r=>r.right))-l+12,Math.max(...rs.map(r=>r.bottom))-u+12];
box=box||{v:[0,0,0,0],x:[0,0,W,H]};goal.forEach((g,i)=>{box.v[i]+=((g-box.x[i])*120-box.v[i]*22)*dt;box.x[i]+=box.v[i]*dt});
const[x,y,w,h]=box.x;Object.assign(hole.style,{left:x+'px',top:y+'px',width:Math.max(0,w)+'px',height:Math.max(0,h)+'px',borderRadius:Math.max(12,Math.min(28,Math.min(w,h)/2))+'px'});
const age=o?.dim?last-(me.dimAt=me.dimAt||last):0;hole.classList.toggle('dim',!!o?.dim&&age<3000);
if(o?.dim&&age>=3000)hide(a);else{draw(a,tg,text,alt,last,o?.over||o?.below);if(o?.pad)$('#modal').style.paddingBottom='150px';if(o?.dim)a.svg.classList.remove('on')}
const nx=o?.next&&locate(o.next[0]);
if(nx){seen=seen||last;if(last-seen>=(o.ms??3000)){me.ready2=1;draw(b,nx,o.next[1],null,last,o.next[3],o.next[2])}}else{seen=0;hide(b);b.key=''}}
else if(!leaving){hide(a);hide(b);if(last-lost>6000){leaving=true;tour(n+1);return}}
raf=requestAnimationFrame(frame)})();
function draw(p,{el,rect:r},text,alt,now,under,side){p.note.classList.toggle('pill',!!side);const{note,svg}=p,W=innerWidth,H=innerHeight;
if(p.key!==text){p.key=text;p.since=now;hide(p)}
if(now-p.since>260&&!note.classList.contains('on')){note.textContent=text;if(alt){const k=document.createElement('u');k.textContent=alt[0];k.onclick=ev=>{ev.stopPropagation();alt[1]()};note.append(k)}note.classList.add('on');svg.classList.add('on')}
const nw=note.offsetWidth,nh=note.offsetHeight;if(side){const y=r.top+r.height/2,x=r.right+40;note.style.left=x+'px';note.style.top=Math.max(4,y-nh/2)+'px';svg.firstChild.setAttribute('d',`M${x-6} ${y} Q${x-20} ${y+12} ${r.right+4} ${y} m9 -1 l-9 1 l5 8`);return}
const cx=r.left+r.width/2,up=r.top,down=H-r.bottom,big=Math.max(up,down)<nh+40;
const top=under?.[0]==='^'&&$(under.slice(1)),pop=!top&&under&&$(under),above=!!top||!pop&&(big||(el.closest('#modal')?up>nh+40:el.closest('#veil')?down<nh+40:up>down));
const gap=Math.min(64,Math.max(24,(above?up:down)-nh-12));
const x0=Math.max(12,Math.min(W-nw-12,cx-nw/2+(cx<W/2?55:-55)));
const y0=Math.max(10,Math.min(H-nh-10,top?top.getBoundingClientRect().top-nh-36:pop?pop.getBoundingClientRect().bottom+(pop===el?56:18):big?r.top+r.height*(el.id==='reader'?.68:.2):above?up-gap-nh:r.bottom+gap));
note.style.left=x0+'px';note.style.top=y0+'px';
const x1=x0+nw/2,y1=above?y0+nh+4:y0-4,x2=Math.max(r.left+8,Math.min(r.right-8,cx)),y2=big&&!pop?r.top+r.height/2:above?r.top-10:r.bottom+10;
const d=svg.firstChild;
if(above?y2>y1+10:y1>y2+10){const mx=(x1+x2)/2+(x1<x2?-34:34),my=(y1+y2)/2,an=Math.atan2(y2-my,x2-mx),tip=q=>`${x2-13*Math.cos(an+q)} ${y2-13*Math.sin(an+q)}`;
d.setAttribute('d',`M${x1} ${y1} Q${mx} ${my} ${x2} ${y2} M${tip(.5)} L${x2} ${y2} L${tip(-.5)}`)}else d.setAttribute('d','')}}
function finish(){put({stage:'done'});screen(`<h2>Your World Awaits.</h2><p>Your map is ready, your ideas have a home, and your journey starts here. There's so much more to discover.</p>${btn('go','Explore Atlas',1)}<p class="muted">You can always explore Atlas at your own pace.</p>`,{go:()=>{clear();install()}})}
const installed=()=>navigator.standalone||matchMedia('(display-mode: standalone),(display-mode: fullscreen)').matches;
function install(){if(installed()||S.noInstall)return;screen(`<h2>Take Atlas With You</h2><p>Keep your creative world just one tap away. Add Atlas to your home screen for a more app-like experience.</p><p>All files are stored locally on your device. No data is uploaded at all.</p><p><b>Your Work, Your World.</b></p><p id="obh" class="muted"></p><div class="ob-row" style="justify-content:center">${btn('yes','Install Atlas',1)}${btn('no','Maybe Later')}</div>`,{
no:()=>{put({noInstall:true});clear()},
yes:async b=>{for(let i=0;i<30&&!(ev||window.atlasInstall);i++)await new Promise(r=>setTimeout(r,100));ev=ev||window.atlasInstall;if(ev){const e=ev;ev=window.atlasInstall=null;e.prompt();await e.userChoice;put({noInstall:true});clear()}else{$('#obh').textContent='Open your browser menu (⋮ or the Share button) and choose “Add to Home screen”.';b.hidden=true}}})}

const replay=document.createElement('button');replay.textContent='Atlas tour';
replay.onclick=()=>{$('#fab').open=false;tour(S.stage==='skipped'?S.step||0:0)};$('#amenu').append(replay);
if(!S.stage){if(localStorage.getItem('sa_story_atlas')||localStorage.getItem('sa_home'))put({stage:'done'});else language()}
else if(S.stage==='setup')setup(S.step||0);else if(S.stage==='tour')tour(S.step||0);
})();
