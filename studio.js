(()=>{
const day=()=>new Date().toLocaleDateString('en-CA'),week=()=>{const d=new Date();d.setDate(d.getDate()-(d.getDay()+6)%7);return d.toLocaleDateString('en-CA')};
let A;try{A=JSON.parse(localStorage.getItem('atla'))}catch(e){}
A={credits:0,hunger:80,bond:40,last:Date.now(),hair:'pony',top:'sage',own:{pony:1,sage:1},jobs:[],d:{},w:{days:[]},total:{words:0,pages:0,sold:0},done:{},seen:[],worked:0,...A};
const keep=()=>localStorage.setItem('atla',JSON.stringify(A)),clamp=n=>Math.max(0,Math.min(100,n));
function tick(){const h=(Date.now()-A.last)/36e5;A.last=Date.now();A.hunger=clamp(A.hunger-h*2);A.bond=Math.max(20,clamp(A.bond-h/12));if(A.d.date!==day())A.d={date:day(),words:0,panels:0};if(A.w.week!==week())A.w={week:week(),pages:0,days:[]};keep()}
const dailyDone=()=>A.d.words>=500||A.d.panels>=2,pay=(n,key,note)=>{A.bond=clamp(A.bond+n/5);Atlo.earn(n,key,note).then(()=>{if($('room'))studioPage()})};
const M=[['Daily','500 new words',()=>A.d.words,500,'10 per 500'],['Daily','2 comic panels',()=>A.d.panels,2,'5 per panel'],['Weekly','2 finished pages',()=>A.w.pages,2,50,'wp'],['Weekly','Work on 4 days',()=>A.w.days.length,4,30,'wd'],['Common','10,000 words in total',()=>A.total.words,10000,100,'cw'],['Common','10 comic pages in total',()=>A.total.pages,10,100,'cp'],['Common','First print sold',()=>A.total.sold,1,20,'cs']];
function check(){for(const[type,,val,goal,reward,id]of M){const key=id&&(type==='Weekly'?id+A.w.week:id);if(key&&!A.done[key]&&val()>=goal){A.done[key]=1;pay(reward,'mission:'+key,'Mission reward')}}keep()}
function worked(){A.worked=Date.now();if(!A.w.days.includes(day()))A.w.days.push(day())}
function atlaWords(n){tick();const b=Math.floor(A.total.words/500);A.total.words+=n;A.d.words+=n;for(let i=b+1;i<=Math.floor(A.total.words/500);i++)pay(10,'words:'+i,'500 new words');worked();check()}
async function logComic(){const f=$('cf').files[0],n=Math.max(1,Math.min(8,+$('cn').value||1)),page_=$('cp').checked,today=$('cd').checked;if(!f)return alert('Add a snapshot of your progress.');
const hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',await f.arrayBuffer()))].join('.');if(A.seen.includes(hash))return alert('That picture was already logged.');
tick();A.seen.push(hash);const add=Math.min(n,8-A.d.panels);A.d.panels+=add;add&&pay(add*5,'panels:'+hash,'Comic panels');if(page_&&!A.d.page){A.d.page=1;A.w.pages++;A.total.pages++;pay(today?50:20,'page:'+hash,'Finished page')}worked();check();studioPage()}
const SHOP={Food:[['onigiri','Onigiri',3,20],['tea','Bubble tea',5,30],['ramen','Ramen',8,55]],Printer:[['filament','Filament (1 print)',10],['fast','Faster printer',80],['slot','Second print slot',150]],Hair:[['pony','Ponytail',0],['long','Long hair',80],['bob','Bob',80]],Hoodie:[['sage','Sage',0],['plum','Plum',60],['mustard','Mustard',60],['ink','Ink black',60]],Room:[['pc','Gaming PC',120],['bed','Cozy quilt and lamp',100],['window','City window',90],['wall','Plum wall',50]]};
let buying=false;
async function buy(cat,id){if(buying)return;tick();const[,name,price,food]=SHOP[cat].find(x=>x[0]===id),wear=cat==='Hair'?'hair':cat==='Hoodie'?'top':0,once=!food&&id!=='filament';
if(wear&&A.own[id]){A[wear]=id;keep();return studioPage()}if(A.own[id])return;if(id==='filament'&&A.jobs.length>=(A.own.slot?2:1))return alert('The printer is busy.');if(food&&A.hunger>=95)return alert("She's full.");
buying=true;let r;try{r=await Atlo.spend(price,once?'buy:'+id:'buy:'+id+':'+Date.now(),name)}finally{buying=false}
if(!r.ok&&r.reason!=='duplicate')return alert('Not enough ATLO yet.');
if(id==='filament')A.jobs.push({end:Date.now()+(A.own.fast?2:4)*36e5});else if(food){A.hunger=clamp(A.hunger+food);A.bond=clamp(A.bond+2)}else{A.own[id]=1;if(wear)A[wear]=id}keep();studioPage()}
function sell(){tick();const ready=A.jobs.filter(j=>j.end<=Date.now());if(!ready.length)return;if(!dailyDone())return alert("Finish today's mission first: 500 words or 2 panels.");A.jobs=A.jobs.filter(j=>j.end>Date.now());ready.forEach(j=>pay(14,'sale:'+j.end,'Print sold'));A.total.sold+=ready.length;check();studioPage()}
const IM={};for(const k in ART){IM[k]=new Image();IM[k].src=ART[k]}
let tab='Missions',frame=0;
const scene=()=>{const h=new Date().getHours();return Date.now()-A.worked<18e5?'desk':h>=23||h<7?'sleep':h>=9&&h<18?'desk':'idle'};
function paint(cv){const g=cv.getContext('2d'),s=scene(),h=new Date().getHours(),night=h>=18||h<6,R=(c,x,y,w,q)=>{g.fillStyle=c;g.fillRect(x,y,w,q)};g.imageSmoothingEnabled=false;
R(A.own.wall?'#8d7696':'#d6dae6',0,0,96,96);R('#b79a80',0,88,96,8);R('#4a4d63',4,6,24,24);R(night?'#1d2547':'#a9d4f0',6,8,20,20);
if(A.own.window)for(const[x,y,w]of[[7,18,5],[13,14,5],[19,20,6]]){R('#343b5c',x,y,w,28-y);R('#ffd97a',x+1,y+2,1,1);R('#ffd97a',x+3,y+5,1,1)}else R(night?'#f4efd0':'#fff3b0',18,11,4,4);
const put=k=>IM[k].complete&&g.drawImage(IM[k],frame*96,0,96,96,s==='idle'?12:0,0,96,96),H=A.hair;
if(s==='sleep'){put('sleep_'+H);if(A.own.bed){R('#c9746a',52,70,8,8);R('#e2b25a',68,70,8,8);R('#4a4d63',89,48,2,26);R('#ffd97a',86,42,8,6)}}
else if(s==='desk'){for(const k of['chair','bd_'+H,'td_'+A.top,'face_d','fd_'+H,A.own.pc?'desk1':'desk0',A.jobs.some(j=>j.end>Date.now())?'pr1':'pr0'])put(k)}
else for(const k of['bi_'+H,'legs','ti_'+A.top,'face_i','fi_'+H])put(k)}
const line=()=>A.hunger<25?"I'm getting hungry… snack break?":dailyDone()?'Nice work today. Proud of you.':scene()==='sleep'?'Zzz…':A.bond>75?'I like working next to you.':'Ready when you are. A few hundred words?';
function studioPage(){tick();const bar=(n,v,c)=>`<div class="bar2"><span>${n}</span><i><b style="width:${v}%;background:${c}"></b></i></div>`,btn=(c,[id,n,p])=>{const wear=c==='Hair'||c==='Hoodie',on=A.hair===id&&c==='Hair'||A.top===id&&c==='Hoodie';return`<button class="row2" onclick="buy('${c}','${id}')"><span>${n}</span><small>${on?'Wearing':A.own[id]?(wear?'Wear':'Owned'):p+' ATLO'}</small></button>`};
const ready=A.jobs.filter(j=>j.end<=Date.now()).length,wait=A.jobs.filter(j=>j.end>Date.now()).map(j=>Math.ceil((j.end-Date.now())/6e4)+' min');
const body=tab==='Missions'?M.map(([t,n,v,goal,r])=>`<div class="row2"><span>${n}<br><small>${t} · ${r} ATLO</small></span><small>${Math.min(v(),goal)}/${goal}${v()>=goal?' ✓':''}</small></div>`).join('')
:tab==='Log comic'?`<div class="field"><label>Panels drawn</label><input id="cn" type="number" min="1" max="8" value="1"></div><div class="field"><label>Snapshot of your progress</label><input id="cf" type="file" accept="image/*"></div><label class="row2"><span>I finished a page (+20)</span><input id="cp" type="checkbox"></label><label class="row2"><span>Whole page drawn today (+30 more)</span><input id="cd" type="checkbox"></label><button class="primary" onclick="logComic()">Log it</button>`
:tab==='Wallet'?'<button onclick="atloBackup()">Back up wallet and Studio</button><div id="hist"></div>':Object.entries(SHOP).map(([c,l])=>`<h3>${c}</h3>${l.map(x=>btn(c,x)).join('')}`).join('');
main.innerHTML=`<div class="modalhead"><h2>Studio Atla</h2><b>${Atlo.balance()} ATLO</b></div><canvas id="room" width="96" height="96"></canvas><p class="muted">“${line()}”</p>${bar('Hunger',A.hunger,'#d98c4a')}${bar('Bond',A.bond,'#c4627a')}${A.jobs.length?`<div class="row2"><span>3D printer: ${ready?ready+' print ready':wait.join(', ')}</span>${ready?'<button class="primary" onclick="sell()">Sell</button>':''}</div>`:''}<div class="chips">${['Missions','Shop','Log comic','Wallet'].map(t=>`<button class="${tab===t?'primary':''}" onclick="atlaTab('${t}')">${t}</button>`).join('')}</div>${body}`;paint($('room'));if($('hist'))Atlo.history().then(h=>{if($('hist'))$('hist').innerHTML=h.map(x=>`<div class="row2"><span>${esc(x.note)}<br><small>${new Date(x.at).toLocaleString()}</small></span><b>${x.amount>0?'+':''}${x.amount}</b></div>`).join('')||'<p class="muted">No transactions yet.</p>'})}
async function atloBackup(){download('atlo-backup.json',new Blob([JSON.stringify({ledger:await Atlo.history(),studio:A})],{type:'application/json'}))}
setInterval(()=>{const c=$('room');if(c){frame=(frame+1)%8;paint(c)}},200);
const prevHome=home;home=()=>{prevHome();document.querySelector('.cover')?.insertAdjacentHTML('beforeend',`<button class="go" onclick="page='studio';render()">Studio Atla<span>→</span></button>`)};
const prevRender=render;render=()=>{if(page!=='studio')return prevRender();$('mmenu').hidden=true;$('amenu').hidden=false;document.querySelectorAll('nav button').forEach(b=>b.classList.remove('active'));studioPage()};
Atlo.ready.then(async()=>{if(A.credits>0){if(!localStorage.getItem('atla_backup_v1'))localStorage.setItem('atla_backup_v1',JSON.stringify(A));await Atlo.earn(Math.round(A.credits),'migrate:studio-credits','Earlier Studio credits');A.credits=0;keep()}if(page==='studio')studioPage()});
Object.assign(window,{atloBackup,atlaWords,buy,sell,logComic,studioPage,atla:A,atlaTab:t=>{tab=t;studioPage()}});
tick();if(page==='home')render();
})();
