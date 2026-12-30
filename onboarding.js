(()=>{
const KEY='atlas_onboard',$=s=>document.querySelector(s);
const get=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return{}}};
let S=get(),ev=null,root=null,raf=0;
const put=p=>{Object.assign(S,p);try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ev=e});
document.head.insertAdjacentHTML('beforeend',`<style>
.ob{position:fixed;inset:0;z-index:400}.ob *{box-sizing:border-box}
.ob-full{background:var(--bg);overflow:auto;display:flex;padding:calc(24px + env(safe-area-inset-top)) 22px calc(24px + env(safe-area-inset-bottom))}
.ob-box{margin:auto;width:100%;max-width:440px;text-align:center;animation:obin .4s ease}
.ob h2{font-size:28px;margin-bottom:8px}.ob input{width:100%;margin:14px 0}
.ob button{min-height:44px;border-radius:10px}.ob button.primary{padding-inline:22px}
.ob-row{display:flex;justify-content:space-between;gap:8px;margin-top:16px;flex-wrap:wrap}
.ob-cards{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:14px}
.ob-cards button{border:1px solid var(--line);background:var(--sheet);transition:.2s}
.ob-cards button[aria-pressed=true]{border-color:var(--accent);box-shadow:inset 0 0 0 1px var(--accent);transform:scale(1.02)}
.ob-art{height:110px;border:1px dashed var(--muted);border-radius:12px;display:grid;place-items:center;color:var(--muted);margin-bottom:20px;animation:obfloat 6s ease-in-out infinite}
.ob-hole{position:fixed;border:2px solid var(--accent);border-radius:12px;box-shadow:0 0 0 200vmax #000a;pointer-events:none;transition:all .25s}
.ob-block{position:fixed;inset:0}
.ob-tip{position:fixed;left:12px;right:12px;margin:auto;max-width:420px;max-height:45vh;overflow:auto;background:var(--sheet);color:var(--ink);border:1px solid var(--line);border-radius:14px;padding:14px 16px}
.ob-tip p{margin:4px 0}.ob-bar{height:3px;background:var(--line)}.ob-bar i{display:block;height:100%;background:var(--accent)}
@keyframes obin{from{opacity:0;transform:translateY(10px)}}@keyframes obfloat{50%{transform:translateY(-6px)}}
@media(prefers-reduced-motion:reduce){.ob *{animation:none!important;transition:none!important}}
</style>`);
function clear(){cancelAnimationFrame(raf);root?.remove();root=null}
function screen(html,acts){clear();root=document.createElement('div');root.className='ob ob-full';root.setAttribute('role','dialog');root.innerHTML=`<div class="ob-box">${html}</div>`;bind(acts);document.body.append(root)}
function bind(acts){root.onclick=e=>{e.stopPropagation();const b=e.target.closest('[data-a]');if(b)acts[b.dataset.a]?.(b)}}
const btn=(a,t,p)=>`<button data-a="${a}" class="${p?'primary':''}">${t}</button>`;

function welcome(){screen(`<div class="ob-art">Welcome artwork placeholder</div><h2>Welcome to Atlas</h2><p>Your ideas deserve a world of their own. Let's build yours.</p><div class="ob-row" style="justify-content:center">${btn('go','Get Started',1)}${btn('skip','Skip')}</div>`,{go:()=>setup(0),skip:()=>{put({stage:'done'});clear()}})}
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

const go=p=>{page=p;render()},menu=()=>{$('#fab').open=true};
const entry=type=>{go(type);form();const t=$('#ft');if(t){t.value=type;t.dispatchEvent(new Event('change'))}};
const STEPS=[
['Welcome to Your Atlas','Atlas keeps your story world in one place. Beranda is home, Peta the map, Relasi connections, Data your entries, Manuskrip your writing, Atria your studio.','#nav',()=>go('home')],
['Customize Your Map','Your world on a visual map. Upload map opens Map settings, where you can use your own image or show the compass. Pinch to zoom.','#mapBtn',()=>{go('map');menu()}],
['Add Your First Character','Give them a name, details and links to other entries. “Entri baru” in the menu opens this form.','#modal',()=>entry('characters')],
['Explore Character Cards','Tap a character to open their card and read about them. Once you add one, it appears under Data.','#veil .tc, #main .pagehead',()=>{go('characters');const c=data.find(x=>x.type==='characters');if(c)showCard(c.id)}],
['Add Places to Your World','Name a location, describe it, and link it to characters, organizations or other places.','#modal',()=>entry('places')],
['Unlock Map Editing','Tap Unlock to drag locations around, then lock again to prevent accidental changes. You can try it now; moves are saved.','.mapwrap, #main .toolbar',()=>go('map'),true],
['Add Your Manuscript','Create a manuscript, title it and add chapters, or use Import Document (DOCX, PDF, TXT, ZIP, JPG, PNG, WEBP).','#mmenu',()=>{go('book');menu()}],
['Save Your Data','Save data backs up your story, Manuskrip, Atria, ATLO and settings. Insert data restores a backup. Your world is worth keeping safe: back up regularly!','#amenu',()=>{go('home');menu()}],
['Meet Atria','Your companion and studio. Explore it, interact with Atria, manage what’s available there, and watch your relationship grow.','#main',()=>go('studio')]];
function reset(){closeModal();if(typeof closeCard==='function')closeCard();$('#fab').open=false;drag=false}
function tour(n){reset();clear();if(n>=STEPS.length)return finish();put({stage:'tour',step:n});
const[title,text,sel,enter,live]=STEPS[n];try{enter()}catch(e){console.warn(e)}
root=document.createElement('div');root.className='ob';if(live)root.style.pointerEvents='none';
root.innerHTML=`${live?'':'<div class="ob-block"></div>'}<div class="ob-hole"></div><div class="ob-tip" role="dialog" aria-label="${title}" style="pointer-events:auto"><div class="ob-bar"><i style="width:${(n+1)/STEPS.length*100}%"></i></div><p class="muted">${n+1} of ${STEPS.length}</p><h3>${title}</h3><p>${text}</p><div class="ob-row">${btn('skip','Skip Tutorial')}<span>${n?btn('prev','Previous'):''}${btn('next','Next',1)}</span></div></div>`;
bind({skip:()=>{put({stage:'skipped'});reset();clear();go('home')},prev:()=>tour(n-1),next:()=>tour(n+1)});
document.body.append(root);
const hole=root.querySelector('.ob-hole'),tip=root.querySelector('.ob-tip');
(function place(){
const rs=[...document.querySelectorAll(sel.startsWith('#veil')&&$('#veil .tc')?'#veil .tc':sel)].map(e=>e.getBoundingClientRect()).filter(r=>r.width&&r.height),H=innerHeight,h=tip.offsetHeight;
let t=0,b=0,l=0,r=0;
if(rs.length){t=Math.min(...rs.map(x=>x.top))-4;b=Math.max(...rs.map(x=>x.bottom))+4;l=Math.max(2,Math.min(...rs.map(x=>x.left))-4);r=Math.min(innerWidth-2,Math.max(...rs.map(x=>x.right))+4)}
const low=!rs.length||(t+b)/2<H/2;
tip.style.top=low?'auto':'calc(12px + env(safe-area-inset-top))';tip.style.bottom=low?'calc(12px + env(safe-area-inset-bottom))':'auto';
const box=tip.getBoundingClientRect();
t=Math.max(2,low?t:Math.max(t,box.bottom+8));b=Math.min(H-2,low?Math.min(b,box.top-8):b);
Object.assign(hole.style,{top:t+'px',left:l+'px',width:Math.max(0,r-l)+'px',height:Math.max(0,b-t)+'px'});
raf=requestAnimationFrame(place)})()}
function finish(){put({stage:'done'});go('home');screen(`<h2>Your World Awaits.</h2><p>Your map is ready, your ideas have a home, and your journey starts here. There's so much more to discover.</p>${btn('go','Explore Atlas',1)}<p class="muted">You can always explore Atlas at your own pace.</p>`,{go:()=>{clear();install()}})}
const installed=()=>navigator.standalone||matchMedia('(display-mode: standalone),(display-mode: fullscreen)').matches;
function install(){if(installed()||S.noInstall)return;screen(`<h2>Take Atlas With You</h2><p>Keep your creative world just one tap away. Add Atlas to your home screen for a more app-like experience.</p><p id="obh" class="muted"></p><div class="ob-row" style="justify-content:center">${btn('yes','Install Atlas',1)}${btn('no','Maybe Later')}</div>`,{
no:()=>{put({noInstall:true});clear()},
yes:async b=>{if(ev){const e=ev;ev=null;e.prompt();await e.userChoice;put({noInstall:true});clear()}else{$('#obh').textContent='Open your browser menu (⋮ or the Share button) and choose “Add to Home screen”.';b.hidden=true}}})}

const replay=document.createElement('button');replay.textContent='Atlas tour';
replay.onclick=()=>{$('#fab').open=false;tour(S.stage==='skipped'?S.step||0:0)};$('#amenu').append(replay);
if(!S.stage){if(localStorage.getItem('sa_story_atlas')||localStorage.getItem('sa_home'))put({stage:'done'});else welcome()}
else if(S.stage==='setup')setup(S.step||0);else if(S.stage==='tour')tour(S.step||0);
})();
