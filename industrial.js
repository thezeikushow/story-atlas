// SLS (Garden) and MJF (Penthouse): batch-only production, VIP clients and contracts.
(()=>{
const c=()=>window.__atriaCtx, L=(i,e)=>localStorage.getItem('atria_lang')==='id'?i:e, H=36e5, GRAM=.05;
const K={
sls:{room:'garden',price:8000,min:20,max:100,low:.30,cap:10,mats:{'PA12':200,'PA11':220,'TPU Powder':240,'Glass-Filled Nylon':260,'Carbon-Filled Nylon':320},
 att:{recovery:['Powder Recovery Unit',L('Material -5%','Material -5%')],thermal:['Thermal Control Unit',L('Waktu -5%','Time -5%')],laser:['Precision Laser Module','Grade S +3%']},use:'recovery',fast:'thermal',s:'laser',
 prints:['Drone Arm Set','Robot Gripper','Sensor Housing','Cable Chain Link']},
mjf:{room:'penthouse',price:25000,min:80,max:500,low:.20,cap:50,mats:{'Polypropylene (PP)':180,'PA12':200,'PA11':220,'TPU':240,'PA12 Glass Beads':250},
 att:{agent:['Advanced Fusing Agent','Grade S +3%'],feeder:['Automated Powder Feeder','Material -5%'],cool:['Rapid Cooling Station',L('Waktu -5%','Time -5%')]},use:'feeder',fast:'cool',s:'agent',
 prints:['Automotive Clip Set','Duct Connector','Wearable Strap','Device Enclosure']}};
const VIP=[['Ratna Wibowo','CEO','Nusantara Mobility'],['David Tan','Engineering Director','Orbit Robotics'],['Maya Lestari','Procurement Director','Cakra Industrial'],['Kenji Mori','Founder','Aerolite Devices'],['Sarah Lim','Owner','Forma Design Co.'],['Budi Santoso','Factory Owner','Santoso Works'],['Elena Cruz','Distributor','Globex Supply']];
const BP={sls:[['Exoskeleton Joint',500],['Lattice Midsole',900],['Intake Manifold',1400],['Satellite Bracket',2000]],mjf:[['Cable Gland Set',600],['Orthotic Insole',1000],['Cooling Duct Array',1500],['EV Battery Spacer',2000]]};
const VIPBP={sls:['Signature Gimbal','Signature Prosthetic Hand'],mjf:['Signature Dashboard Vent','Signature Drone Shell']};
const pool=k=>[...K[k].prints,...(data().bp||[]).filter(n=>[...BP[k].map(b=>b[0]),...VIPBP[k]].includes(n))];
// VIP bond in hearts: 3 gives an exclusive batch blueprint, 5 gives a luxury food recipe.
function reward(k,company,up){const I=data();I.bond=I.bond||{};const h=I.bond[company]=Math.max(0,Math.min(5,(I.bond[company]||0)+up));if(up<0)return;I.bp=I.bp||[];I.got=I.got||{};const g=I.got[company]=I.got[company]||{};
 if(h>=3&&!g.bp){const n=VIPBP[k].find(n=>!I.bp.includes(n));if(n){I.bp.push(n);g.bp=1;note(`Blueprint batch dari ${company}: ${n}`,`Batch blueprint from ${company}: ${n}`)}}
 if(h>=5&&!g.food){const r=AtriaData.RECIPES.find(r=>r.unlock==='vip'&&!c().A.unlockedRecipes[r.id]);if(r){c().A.unlockedRecipes[r.id]=true;g.food=1;note(`Resep mewah dari ${company}: ${r.name}`,`Luxury recipe from ${company}: ${r.name}`)}}}
const rnd=a=>a[Math.random()*a.length|0], fmt=t=>new Date(t).toLocaleString(L('id-ID','en-GB'),{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
const data=()=>{const A=c().A;A.ind=A.ind||{debt:0,log:[],sls:{stock:{}},mjf:{stock:{}}};return A.ind};
const save=()=>{c().keep()};
function note(i,e){const m=L(i,e),I=data();I.log.unshift([Date.now(),m]);I.log.length=Math.min(I.log.length,20);c().showToast(m);save()}
async function income(n,key,label){await Atlo.earn(n,key,label);const I=data(),p=Math.min(I.debt,Atlo.balance());if(p>0&&(await Atlo.spend(p,'debt:'+key,'Penalty debt repayment')).ok)I.debt-=p;save()}
async function charge(n,key,label){const p=Math.min(n,Math.floor(Atlo.balance()));if(p>0)await Atlo.spend(p,key,label);data().debt+=n-p;save()}
function offer(k){const d=K[k],qty=d.min+Math.round(Math.random()*(d.max-d.min)/10)*10,mat=rnd(Object.keys(d.mats)),cost=qty*GRAM*d.mats[mat];
 let margin=.40-(.40-d.low)*(qty-d.min)/(d.max-d.min);const product=rnd(pool(k));if(!d.prints.includes(product))margin=Math.min(.40,margin+.04);const [name,title,company]=rnd(VIP);
 return{id:k+Date.now(),status:'Proposal',name,title,company,product,qty:Math.min(qty,d.max),mat,value:Math.round(cost*(1+margin)),hours:rnd([10,16,24])}}
const need=(k,x)=>Math.ceil(x.qty*GRAM*(data()[k].att===K[k].use?.95:1)*10-1e-9)/10;
const hours=(k,x)=>(4+(x.qty-K[k].min)/(K[k].max-K[k].min))*(data()[k].att===K[k].fast?.95:1);
function grades(k,x){const s=data()[k].att===K[k].s?8:5,g={S:0,A:0,B:0,C:0};for(let i=0;i<x.qty;i++){const r=Math.random()*100;g[r<s?'S':r<s+30?'A':r<s+75?'B':'C']++}return g}
const act={
 async bp(k,name){const price=BP[k].find(b=>b[0]===name)[1],r=await Atlo.spend(price,'bp:'+name,'Blueprint: '+name);if(!r.ok&&r.reason!=='duplicate')return c().showToast(L('ATLO kurang','Not enough ATLO'));const I=data();I.bp=I.bp||[];if(!I.bp.includes(name))I.bp.push(name);save()},
 async machine(k){const r=await Atlo.spend(K[k].price,'machine:'+k,k.toUpperCase()+' machine');if(!r.ok&&r.reason!=='duplicate')return c().showToast(L('ATLO kurang','Not enough ATLO'));c().A.own[k+'Printer']=1;save();c().studioPage()},
 att(k,v){data()[k].att=v;save()},
 async buy(k,mat){const h=data()[k],have=h.stock[mat]||0,kg=Math.floor(Number(document.querySelector(`#indVeil input[data-m="${mat}"]`).value)*10)/10;
  if(!(kg>0))return c().showToast(L('Isi berapa kg','Enter the kg'));if(have+kg>K[k].cap+1e-9)return c().showToast(L(`Maksimal ${K[k].cap} kg per bahan`,`Max ${K[k].cap} kg per material`));
  const r=await Atlo.spend(Math.ceil(kg*K[k].mats[mat]),`powder:${k}:${Date.now()}`,`${k.toUpperCase()} ${mat} ${kg} kg`);if(!r.ok)return c().showToast(L('ATLO kurang','Not enough ATLO'));h.stock[mat]=Math.round((have+kg)*10)/10;save()},
 accept(k){data()[k].job.status='Awaiting Signature';note('Kontrak baru diterima di AtloBook','New contract received in AtloBook')},
 reject(k){delete data()[k].job;save()},
 async sign(k){const x=data()[k].job;if(x.status!=='Awaiting Signature')return;x.status='Active';x.signed=Date.now();x.due=x.signed+x.hours*H;x.dp=Math.round(x.value*.25);note('Kontrak ditandatangani','Contract signed');await income(x.dp,'dp:'+x.id,'Down payment: '+x.company);note(`DP ${x.dp} ATLO diterima`,`Down payment ${x.dp} ATLO received`)},
 model(k){const x=data()[k].job;x.modelEnd=Date.now()+20*6e4;save()},
 print(k){const h=data()[k],x=h.job,n=need(k,x);if((h.stock[x.mat]||0)<n)return c().showToast(L(`Butuh ${n} kg ${x.mat}`,`Need ${n} kg ${x.mat}`));h.stock[x.mat]=Math.round((h.stock[x.mat]-n)*10)/10;x.start=Date.now();x.end=x.start+hours(k,x)*H;if(x.status!=='Overdue')x.status='In Production';note('Produksi batch dimulai','Batch production started')},
 async deliver(k){const h=data()[k],x=h.job;if(!x.end||Date.now()<x.end||x.done)return;x.done=1;const g=grades(k,x);note('Pesanan dikirim','Order delivered');
  if(Date.now()>x.due){x.status='Penalized';reward(k,x.company,-1);await charge(x.dp,'dpback:'+x.id,'Down payment refund: '+x.company);await charge(Math.round(x.value*.5),'late:'+x.id,'Late penalty: '+x.company);note(`Penalti diterapkan: -${x.dp+Math.round(x.value*.5)} ATLO`,`Penalty applied: -${x.dp+Math.round(x.value*.5)} ATLO`)}
  else{x.status='Completed';reward(k,x.company,1);const tip=Math.round(x.value/x.qty*(g.S*.08+g.A*.04));await income(x.value-x.dp,'final:'+x.id,'Final payment: '+x.company);if(tip>0)await income(tip,'tip:'+x.id,'Grade tips: '+x.company);note(`Pelunasan ${x.value-x.dp} + tips ${tip} ATLO`,`Final payment ${x.value-x.dp} + tips ${tip} ATLO`)}
  h.last={...x,g};delete h.job;save()}};
const b=(a,k,t,v='')=>`<button class="chip-btn" data-a="${a}" data-k="${k}" data-v="${v}">${t}</button>`;
const left=t=>{const m=Math.max(0,Math.ceil((t-Date.now())/6e4));return `${m/60|0}h ${m%60}m`};
function view(k){const d=K[k],h=data()[k],I=data();if(!c().A.own[k+'Printer'])return `<p>${L('Mesin belum dibeli.','Machine not owned yet.')}</p>${b('machine',k,`${L('Beli mesin','Buy machine')} · ${d.price} ATLO`)}`;
 if(!h.job){h.job=offer(k);save()}const x=h.job,busy=x.start;
 const rows=[[L('Klien','Client'),`${x.name}, ${x.title}`],[L('Perusahaan','Company'),x.company+' · ♥ '+((I.bond||{})[x.company]||0)+'/5'],[L('Produk','Product'),`${x.product} × ${x.qty}`],['Material',`${x.mat} · ${need(k,x)} kg`],[L('Nilai kontrak','Contract value'),x.value+' ATLO'],['DP 25%',Math.round(x.value*.25)+' ATLO'],[L('Tanggal','Agreed'),x.signed?fmt(x.signed):'-'],['Deadline',x.due?fmt(x.due):x.hours+L(' jam setelah tanda tangan',' h after signing')],[L('Denda telat','Late penalty'),L('DP dikembalikan + 50% nilai, tanpa pelunasan','Refund DP + 50% of value, no final payment')],[L('Pembayaran','Payment'),x.signed?L('DP diterima, 75% menunggu','DP paid, 75% pending'):L('Belum dibayar','Unpaid')],['Status',x.status]];
 let act2='';if(x.status==='Proposal')act2=b('accept',k,L('Terima tawaran','Accept job'))+b('reject',k,L('Lewatkan','Decline'));
 else if(x.status==='Awaiting Signature')act2=b('sign',k,L('✍ Tanda tangan','✍ Sign contract'))+b('reject',k,L('Tolak','Reject'));
 else if(!x.modelEnd)act2=b('model',k,L('Modelling (1x per batch, 20 mnt)','Model (once per batch, 20 min)'));
 else if(Date.now()<x.modelEnd)act2=`<p>Modelling… ${left(x.modelEnd)}</p>`;
 else if(!busy)act2=b('print',k,`${L('Cetak batch','Print batch')} (${hours(k,x).toFixed(1)} h)`);
 else act2=Date.now()<x.end?`<p>${L('Mencetak','Printing')}… ${left(x.end)}</p>`:b('deliver',k,L('Kirim pesanan','Deliver order'));
 const l=h.last;
 return `${I.debt?`<p><b>${L('Utang penalti','Penalty debt')}: ${I.debt} ATLO</b></p>`:''}<h3>${L('Kontrak','Contract')}</h3>${rows.map(r=>`<p><small>${r[0]}</small><br>${r[1]}</p>`).join('')}${act2}
 <h3>Blueprint Atlopedia</h3>${BP[k].map(([n,p])=>(I.bp||[]).includes(n)?`<p>✓ ${n}</p>`:b('bp',k,`${n} · ${p} ATLO`,n)).join(' ')}
 <h3>Attachment</h3>${Object.entries(d.att).map(([id,a])=>busy?(h.att===id?`<p>✓ ${a[0]}</p>`:''):b('att',k,`${h.att===id?'✓ ':''}${a[0]} · ${a[1]}`,id)).join('')}
 <h3>${L('Penampungan','Storage')} (max ${d.cap} kg)</h3>${Object.entries(d.mats).map(([m,p])=>`<p>${m} · ${p}/kg<br><b>${h.stock[m]||0} kg</b> <input type="number" min="0.1" step="0.1" data-m="${m}" placeholder="kg" style="width:80px"> ${b('buy',k,L('Beli','Buy'),m)}</p>`).join('')}
 ${l?`<h3>${L('Batch terakhir','Last batch')}</h3><p>${l.status} · S ${l.g.S} · A ${l.g.A} · B ${l.g.B} · C ${l.g.C}</p>`:''}<h3>${L('Notifikasi','Notifications')}</h3>${I.log.map(n=>`<p><small>${fmt(n[0])}</small> ${n[1]}</p>`).join('')}`}
let openKind=null;
function draw(){const v=document.getElementById('indVeil');if(!v)return;v.firstChild.innerHTML=`<div class="modalhead"><h2>AtloBook · ${openKind.toUpperCase()}</h2><button data-a="close">${L('Tutup','Close')}</button></div>${view(openKind)}`}
function open(k){openKind=k;document.getElementById('indVeil')?.remove();const v=document.createElement('div');v.id='indVeil';v.style.cssText='position:fixed;inset:0;z-index:300;background:#000a;overflow:auto;padding:24px 12px';v.innerHTML='<div style="background:var(--bg);color:var(--ink);max-width:460px;margin:auto;padding:16px;border-radius:14px"></div>';
 v.onclick=async e=>{e.stopPropagation();const t=e.target.closest('[data-a]');if(!t)return;if(t.dataset.a==='close')return v.remove();t.disabled=true;await act[t.dataset.a](t.dataset.k,t.dataset.v);draw()};document.body.append(v);draw()}
window.AtriaIndustrial={open};
new MutationObserver(()=>{const A=window.__atriaCtx?.A;if(!A)return;const k=Object.keys(K).find(k=>K[k].room===A.room),room=document.getElementById('room');
 if(k&&room&&!document.getElementById('indBtn')){const x=document.createElement('button');x.id='indBtn';x.className='chip-btn';x.textContent=`🏭 ${k.toUpperCase()} · VIP batch`;x.onclick=()=>open(k);room.parentElement.after(x)}
 const shop=document.getElementById('shopVeil');if(k&&shop&&!shop.querySelector('.indBp')){const x=document.createElement('button');x.className='chip-btn indBp';x.textContent=`Blueprint ${k.toUpperCase()}`;x.style.cssText='position:absolute;bottom:64px;right:12px;z-index:5';x.onclick=()=>open(k);shop.append(x)}
 const book=document.getElementById('bookVeil');if(book&&!book.querySelector('.indBook')){const x=document.createElement('button');x.className='chip-btn indBook';x.textContent=L('Kontrak VIP','VIP contracts');x.style.cssText='position:absolute;bottom:12px;left:12px;z-index:5';x.onclick=()=>open(k||(A.own.mjfPrinter?'mjf':'sls'));book.append(x)}}).observe(document.body,{childList:true,subtree:true});
// PC AI (Lv.6+): models and prints a signed batch. Signing and delivery stay manual.
function autopilot(){const A=c().A,k=Object.keys(K).find(k=>K[k].room===A.room);if(!k||!A.aiOn||A.pcLvl<6||!A.own[k+'Printer'])return;const h=data()[k],x=h.job;if(!x||!['Active','Overdue','In Production'].includes(x.status))return;
 if(!x.modelEnd)act.model(k);else if(Date.now()>=x.modelEnd&&!x.start&&(h.stock[x.mat]||0)>=need(k,x))act.print(k)}
setInterval(()=>{if(!window.__atriaCtx?.A?.ind)return;autopilot();for(const k in K){const x=data()[k].job;if(!x?.due||x.done)continue;
 if(Date.now()>x.due&&x.status!=='Overdue'){x.status='Overdue';note(`Kontrak ${x.company} terlambat`,`${x.company} contract is overdue`)}else if(x.due-Date.now()<2*H&&!x.warned&&x.status!=='Overdue'){x.warned=1;note('Deadline sudah dekat','Deadline approaching')}}},15000);
})();
