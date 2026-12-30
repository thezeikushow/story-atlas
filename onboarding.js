(()=>{
const KEY='atlas_onboard',$=s=>document.querySelector(s);
const get=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return{}}};
let S=get(),ev=null,root=null,raf=0;
const put=p=>{Object.assign(S,p);try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ev=e});
document.head.insertAdjacentHTML('beforeend',`<style>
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
.ob-hole{position:fixed;border:2px solid var(--accent);border-radius:12px;box-shadow:0 0 0 200vmax #000a;pointer-events:none;transition:all .4s cubic-bezier(.4,0,.2,1)}
.ob-block{position:fixed;inset:0}
.ob-tip{position:fixed;transition:top .4s;left:12px;right:12px;margin:auto;max-width:420px;max-height:45vh;overflow:auto;background:var(--sheet);color:var(--ink);border:1px solid var(--line);border-radius:14px;padding:14px 16px}
.ob-tip p{margin:4px 0}.ob-bar{height:3px;background:var(--line)}.ob-bar i{display:block;height:100%;background:var(--accent)}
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
const nav=p=>`#nav [data-page=${p}]`,add=['#modal','#addBtn','#fab summary'],lockBtn=['#main .toolbar button'];
const count=t=>data.filter(x=>x.type===t).length;
const pick=(k,t)=>byId(S[k])?S[k]:data.find(x=>x.type===t)?.id;
function make(k,type,name){let x=data.find(y=>y.type===type&&y.name===name);if(!x){x={id:slug(name),name,type,status:'provisional',summary:'',details:'',tags:[],links:[]};data.push(x);save()}put({[k]:x.id})}
const toPage=(p,text)=>({pg:null,text,sel:()=>[nav(p)],done:()=>page===p,must:1});
const create=(k,type,name,pg,text)=>({pg,text,sel:()=>add,alt:['Pakai nama '+name,()=>make(k,type,name)],base:()=>count(type),done:n=>{const l=data.filter(x=>x.type===type);if(l.length>n){put({[k]:l[l.length-1].id});return true}},must:1,type});
const mark=()=>[`#main g.m[data-id="${pick('pid','places')}"]`];
const STEPS=[
{opt:1,ok:1,pg:'home',text:'Di Beranda, kamu bisa ganti judul dan motto. Tap ⚙ lalu Change title.',sel:()=>['#modal','#setTitle','#themeBtn']},
toPage('map','Tap Peta.'),
{opt:1,pg:'map',text:'Mau pakai peta sendiri? Tap ⋯ lalu Upload map.',sel:()=>['#modal','#mapBtn','#fab summary']},
create('cid','characters','Atria','map','Buat karakter pertamamu: ⋯ → Entri baru → isi nama → Simpan.'),
{...toPage('graph','Tap Relasi.'),enter:()=>{gv='chars';fokus=null}},
{pg:'graph',enter:()=>{gv='chars'},text:'Tap karaktermu 2×, lihat card-nya, lalu tutup (←).',sel:()=>['#veil .tc',`#main g.n[data-id="${pick('cid','characters')}"]`],done:()=>{if($('#veil'))cur.seen=1;else return !!cur.seen},must:1},
create('pid','places','Atlas','graph','Sekarang buat tempat: ⋯ → Entri baru → isi nama → Simpan.'),
toPage('map','Tap Peta.'),
{pg:'map',text:'Taruh tempatmu di peta: tap ikon palu, lalu Build.',sel:()=>[`.inv button[onclick="build('${pick('pid','places')}')"]`,'button.build',...mark()],done:()=>!!byId(pick('pid','places'))?.map,must:1},
{pg:'map',enter:()=>{drag=false;mapPage()},text:'Tap nama tempatmu.',sel:()=>['#veil .tc',...mark()],done:()=>!!$('#veil'),must:1,keep:1},
{opt:1,pg:'map',text:'Ganti kategori tempat lewat ikon-ikon ini.',base:()=>byId(pick('pid','places'))?.map?.icon,done:i=>byId(pick('pid','places'))?.map?.icon!==i,sel:()=>['#veil .kinds',...mark()]},
{pg:'map',text:'Tap gembok untuk Unlock.',sel:()=>lockBtn,done:()=>drag,must:1},
{pg:'map',enter:()=>{if(!drag){drag=true;mapPage()}},text:'Geser tempatmu sampai puas, lalu tap gembok untuk Lock.',sel:()=>['#main .atlas'],more:'#main .toolbar button',done:()=>!drag,must:1},
toPage('book','Tap Manuskrip.'),
{opt:1,ok:1,pg:'book',text:'Tap ⋯ untuk buat manuskrip baru atau import dokumen.',sel:()=>['#modal','#mmenu','#fab summary']},
toPage('home','Tap Beranda.'),
{opt:1,ok:1,any:1,pg:'home',text:'Tap ⋯. Save data untuk backup, Insert data untuk memulihkan.',sel:()=>['#modal','#amenu','#fab summary']},
toPage('studio','Tap Atria.'),
{pg:'studio',enter:()=>{const id=window.atlasWelcomeGift?.();if(id)setTimeout(()=>AtriaUI.openDelivery(id),400)},text:'Ada hadiah welcome buat kamu! Tanda tangan untuk menerimanya.',sel:()=>['#sigPad','#delivVeil','#main'],done:()=>!$('#delivVeil #sigPad')&&!window.atlasWelcomeGiftPending(),must:1}];
let cur=null,sized=null;
function unsize(){if(sized){sized.style.maxHeight=sized.style.height='';sized=null}}
function reset(){unsize();closeModal();if(typeof closeCard==='function')closeCard();$('#fab').open=false;const p=$('#setPanel');if(p){p.hidden=true;p.classList.remove('open')}}
const shown=e=>{const r=e.getBoundingClientRect();return r.width&&r.height&&(e.checkVisibility?.()??true)};
const find=()=>{for(const q of cur.s.sel()){const e=$(q);if(e&&shown(e))return e}};
function guard(e){if(!cur||root?.querySelector('.ob-tip')?.contains(e.target))return;const el=find();const m=cur.s.more&&$(cur.s.more);if((el&&el.contains(e.target))||m?.contains(e.target)){
if(cur.s.ok&&e.type==='click'&&e.target.closest('#modal button.primary')){const me=cur;setTimeout(()=>{if(cur===me&&(me.s.any||!shown($('#modal'))))tour(me.n+1)},600)}return}e.preventDefault();e.stopPropagation()}
['click','pointerdown'].forEach(t=>document.addEventListener(t,guard,true));
function end(){cur=null;reset();clear()}
function tour(n,jump){if(n>=STEPS.length){end();drag=false;return finish()}
const s=STEPS[n],keep=cur?.s.keep;if(!keep)reset();else unsize();put({stage:'tour',step:n});
if(s.enter)s.enter();if((jump||!cur)&&s.pg&&page!==s.pg)go(s.pg);
if(!root?.classList.contains('ob-tour')){clear();root=document.createElement('div');root.className='ob ob-tour';root.style.pointerEvents='none';document.body.classList.add('ob-on');root.innerHTML='<div class="ob-hole"></div><div class="ob-tip" role="dialog" style="pointer-events:auto"></div>';document.body.append(root)}
const base=s.base?.(),was=s.done?.(base),me=cur={s,n};
const tip=root.querySelector('.ob-tip'),hole=root.querySelector('.ob-hole');
const main=(was&&s.must&&!s.alt)||s.opt?btn('next','Lanjut',1):s.alt?btn('alt',s.alt[0],1):'';
tip.innerHTML=`<div class="ob-bar"><i style="width:${(n+1)/STEPS.length*100}%"></i></div><p>${s.text}</p><div class="ob-row"><span>${n?btn('prev','Kembali'):''}${main}</span></div>`;
bind({skip:()=>{put({stage:'skipped'});end();drag=false;render()},prev:()=>tour(n-1,true),next:()=>tour(n+1),alt:()=>{s.alt[1]();render();tour(n+1)}});
cancelAnimationFrame(raf);let typed=false,leaving=false;
(function place(){if(cur!==me)return;
if(s.type){const t=$('#ft');if(t&&!typed&&shown(t)){t.value=s.type;typed=true}if(!t||!shown(t))typed=false}
if(!leaving&&!was&&s.done?.(base)){leaving=true;setTimeout(()=>cur===me&&tour(n+1),250)}
const el=find(),H=innerHeight,h=tip.offsetHeight;
if(el){if(el.matches('#modal,.atlas')){const room=H-h-(el.id?24:el.getBoundingClientRect().top+20)+'px';sized=el;el.style.maxHeight=room;if(el.id)el.style.overflow='auto';else el.style.height=room}
const r=el.getBoundingClientRect(),t=r.top-4,b=r.bottom+4;
Object.assign(hole.style,{top:t+'px',left:Math.max(2,r.left-4)+'px',width:Math.min(innerWidth-4,r.width+8)+'px',height:r.height+8+'px'});
tip.style.top=(H-b>=h+14?b+10:t>=h+14?t-h-10:el.id==='modal'?8:H-h-8)+'px'}
raf=requestAnimationFrame(place)})()}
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
