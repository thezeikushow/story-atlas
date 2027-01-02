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
const pool=k=>[...K[k].prints,...[...BP[k].map(b=>b[0]),...VIPBP[k]].filter(n=>(data().bp||[]).includes(n)||c().A.own['bp_'+n.replace(/\W+/g,'_')])];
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
const need=(k,x,n)=>Math.ceil(n*GRAM*(data()[k].att===K[k].use?.95:1)*10-1e-9)/10;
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
 print(k,q){const h=data()[k],x=h.job,rest=x.qty-(x.printed||0),n=Math.max(1,Math.min(rest,parseInt(q,10)||rest));if(x.run)return;const kg=need(k,x,n);if((h.stock[x.mat]||0)<kg)return c().showToast(L(`Butuh ${kg} kg ${x.mat}`,`Need ${kg} kg ${x.mat}`));h.stock[x.mat]=Math.round((h.stock[x.mat]-kg)*10)/10;x.run={n,end:Date.now()+Math.max(1/6,hours(k,x)*n/x.qty)*H};if(x.status!=='Overdue')x.status='In Production';note('Produksi batch dimulai','Batch production started')},
 collect(k){const x=data()[k].job;if(!x.run||Date.now()<x.run.end)return;const g=grades(k,{qty:x.run.n});x.g=x.g||{S:0,A:0,B:0,C:0};for(const z in g)x.g[z]+=g[z];x.printed=(x.printed||0)+x.run.n;delete x.run;save()},
 gift(k){const I=data(),x=I[k].job,A=c().A,day=new Date().toDateString();I.gifted=I.gifted||{};if(I.gifted[x.company]===day)return c().showToast(L('Gift hari ini sudah dikirim','Gift already sent today'));const r=wanted(x.company);if(!have(r.id))return c().showToast(L('Masak dulu: ','Cook it first: ')+r.name);
  const box=A.freezer?.[r.id]>0?A.freezer:A.fridge;if(--box[r.id]<=0)delete box[r.id];I.gifted[x.company]=day;reward(k,x.company,.25);note(`${r.name} terkirim ke ${x.name}`,`${r.name} sent to ${x.name}`)},
 async deliver(k){const h=data()[k],x=h.job;if((x.printed||0)<x.qty||x.done)return;x.done=1;const g=x.g;note('Pesanan dikirim','Order delivered');
  if(Date.now()>x.due){x.status='Penalized';reward(k,x.company,-1);await charge(x.dp,'dpback:'+x.id,'Down payment refund: '+x.company);await charge(Math.round(x.value*.5),'late:'+x.id,'Late penalty: '+x.company);note(`Penalti diterapkan: -${x.dp+Math.round(x.value*.5)} ATLO`,`Penalty applied: -${x.dp+Math.round(x.value*.5)} ATLO`)}
  else{x.status='Completed';reward(k,x.company,1);const tip=Math.round(x.value/x.qty*(g.S*.08+g.A*.04));await income(x.value-x.dp,'final:'+x.id,'Final payment: '+x.company);if(tip>0)await income(tip,'tip:'+x.id,'Grade tips: '+x.company);note(`Pelunasan ${x.value-x.dp} + tips ${tip} ATLO`,`Final payment ${x.value-x.dp} + tips ${tip} ATLO`)}
  h.last={...x,g};delete h.job;save()}};
const b=(a,k,t,v='',off)=>`<button class="chip-btn" data-a="${a}" data-k="${k}" data-v="${v}" ${off?'disabled':''}>${t}</button>`;
const left=t=>{const m=Math.max(0,Math.ceil((t-Date.now())/6e4));return `${m/60|0}h ${m%60}m`};
const row=(a,v)=>`<p style="margin:4px 0"><small>${a}</small><br>${v}</p>`;
const owned=(k)=>!!c().A.own[k+'Printer'];
// AtloBook: offer and contract only. Production lives in the 3D Studio of that property.
const have=id=>(c().A.fridge?.[id]||0)+(c().A.freezer?.[id]||0);
function wanted(company){const I=data(),day=new Date().toDateString();I.want=I.want||{};
 if(I.want[company]?.day!==day){const size=r=>(r.ing?.length||0)*10+(r.tools?.length||0)*5+(r.bond||0),all=[...AtriaData.RECIPES].filter(r=>r.id!=='burnt'&&r.ing?.length&&!r.outputIng).sort((a,b)=>size(b)-size(a)),fancy=all.slice(0,Math.ceil(all.length/3)),known=fancy.filter(r=>c().A.unlockedRecipes?.[r.id]);I.want[company]={day,id:rnd(known.length?known:fancy).id};save()}
 return AtriaData.RECIPES.find(r=>r.id===I.want[company].id)}
function giftBtn(k,x){const r=wanted(x.company),n=have(r.id);return `<p><small>${L('Gift hari ini: masakan yang dia mau','Today’s gift: the dish they want')}</small><br><b>${r.name}</b> (${L('punya','you have')} ${n})<br>${b('gift',k,L('🎁 Kirim masakan','🎁 Send dish'),'',!n)}</p>`}
function contract(k){const x=ensure(k);const rows=[row(L('Klien','Client'),`${x.name}, ${x.title} · ${x.company} · ♥ ${Math.floor((data().bond||{})[x.company]||0)}/5`),row(L('Produk','Product'),`${x.product} × ${x.qty}`),row('Material',`${x.mat} · ${need(k,x,x.qty)} kg`),row(L('Nilai kontrak','Contract value'),x.value+' ATLO'),row('DP 25%',Math.round(x.value*.25)+' ATLO'),row(L('Tanggal','Agreed'),x.signed?fmt(x.signed):'-'),row('Deadline',x.due?fmt(x.due):x.hours+L(' jam setelah tanda tangan',' h after signing')),row(L('Denda telat','Late penalty'),L('DP dikembalikan + 50% nilai, tanpa pelunasan','Refund DP + 50% of value, no final payment')),row('Status',x.status)];
 const acts=x.status==='Proposal'?b('accept',k,L('Terima tawaran','Accept job'))+b('reject',k,L('Lewatkan','Decline')):x.status==='Awaiting Signature'?b('sign',k,L('✍ Tanda tangan','✍ Sign contract'))+b('reject',k,L('Tolak','Reject')):`<p>${L(`Kerjakan di 3D Studio properti ${k==='sls'?4:5}.`,`Produce it in the 3D Studio of property ${k==='sls'?4:5}.`)}</p>`;
 return rows.join('')+acts+giftBtn(k,x)}
function ensure(k){const h=data()[k];if(!h.job){h.job=offer(k);save()}return h.job}
function studio(k){const d=K[k],h=data()[k],I=data(),x=h.job;if(!owned(k))return `<p>${L(`Beli mesin ${k.toUpperCase()} di Marketplace dulu.`,`Buy the ${k.toUpperCase()} machine in the Marketplace first.`)}</p>`;
 const signed=x&&x.signed;let model,print;
 if(!signed)model=print=`<p>${L('Belum ada kontrak. Tanda tangani di AtloBook → Project VIP.','No contract yet. Sign one in AtloBook → Project VIP.')}</p>`;
 else{const done=x.printed||0,rest=x.qty-done;model=row(L('Produk','Product'),`${x.product}<br>${x.company}`)+(!x.modelEnd?b('model',k,L('Modelling (20 mnt)','Model (20 min)')):Date.now()<x.modelEnd?`<p>Modelling… ${left(x.modelEnd)}</p>`:`<p>✓ ${L('Model siap','Model ready')}</p>`);
  print=row(L('Progres','Progress'),`${done}/${x.qty} unit · ${x.mat}`)+(x.run?(Date.now()<x.run.end?`<p>${x.run.n} unit… ${left(x.run.end)}</p>`:b('collect',k,L(`Ambil ${x.run.n} unit`,`Collect ${x.run.n} units`))):rest>0?(x.modelEnd&&Date.now()>=x.modelEnd?`<input type="number" data-qty min="1" max="${rest}" value="${rest}" style="width:100%">${b('print',k,L('Cetak','Print'))}`:`<p>${L('Modelling dulu','Model first')}</p>`):b('deliver',k,L('Kirim pesanan','Deliver order')))+row('Deadline',fmt(x.due))}
 const atts=Object.entries(d.att).filter(([id])=>c().A.own[`att_${k}_${id}`]);
 return `${I.debt?`<p><b>${L('Utang penalti','Penalty debt')}: ${I.debt} ATLO</b></p>`:''}<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><div><h3>Modelling</h3>${model}</div><div><h3>Print</h3>${print}</div></div>
 <h3>Attachment</h3>${atts.length?atts.map(([id,a])=>b('att',k,`${h.att===id?'✓ ':''}${a[0]} · ${a[1]}`,id,x&&x.run)).join(' '):`<p><small>${L('Beli di Marketplace.','Buy in the Marketplace.')}</small></p>`}
 <h3>${L('Penampungan','Storage')} (max ${d.cap} kg)</h3>${Object.entries(d.mats).map(([m,p])=>`<p>${m} · ${p}/kg<br><b>${h.stock[m]||0} kg</b> <input type="number" min="0.1" step="0.1" data-m="${m}" placeholder="kg" style="width:80px"> ${b('buy',k,L('Beli','Buy'),m)}</p>`).join('')}`}
let shown=null;
function goods(k){const h=data()[k],I=data();return `<h3>Blueprint</h3>${BP[k].map(([n,p])=>(I.bp||[]).includes(n)?`<p>✓ ${n}</p>`:b('bp',k,`${n} · ${p} ATLO`,n)).join(' ')}<h3>Material (max ${K[k].cap} kg)</h3>${Object.entries(K[k].mats).map(([m,p])=>`<p>${m} · ${p}/kg<br><b>${h.stock[m]||0} kg</b> <input type="number" min="0.1" step="0.1" data-m="${m}" placeholder="kg" style="width:80px"> ${b('buy',k,L('Beli','Buy'),m)}</p>`).join('')}`}
function draw(){const v=document.getElementById('indVeil');if(!v)return;const{k,mode}=shown;v.firstChild.innerHTML=`<div class="modalhead"><h2>${{book:'Project VIP',shop:'Atlopedia',studio:'3D Studio'}[mode]} · ${k.toUpperCase()}</h2><button data-a="close">${L('Tutup','Close')}</button></div>${{book:contract,shop:goods,studio}[mode](k)}`}
function open(k,mode='studio'){shown={k,mode};document.getElementById('indVeil')?.remove();const v=document.createElement('div');v.id='indVeil';v.style.cssText='position:fixed;inset:0;z-index:300;background:#000a;overflow:auto;padding:24px 12px';v.innerHTML='<div style="background:var(--bg);color:var(--ink);max-width:460px;margin:auto;padding:16px;border-radius:14px"></div>';
 v.onclick=async e=>{e.stopPropagation();const t=e.target.closest('[data-a]');if(!t)return;if(t.dataset.a==='close')return v.remove();const q=v.querySelector('[data-qty]')?.value;t.disabled=true;await act[t.dataset.a](t.dataset.k,t.dataset.v||q);draw()};document.body.append(v);draw()}
// Items sold in the Marketplace for a batch property: machine, attachments, blueprints.
function items(k){if(!K[k])return[];return[{id:k+'Printer',name:k.toUpperCase()+' 3D Printer',price:K[k].price},...Object.entries(K[k].att).map(([id,a])=>({id:`att_${k}_${id}`,name:a[0],price:k==='sls'?1200:2500}))]}
async function buyMatDirect(k,mat,kgRaw){const h=data()[k],have=h.stock[mat]||0,kg=Math.floor(Number(kgRaw)*10)/10;
  if(!(kg>0))return c().showToast(L('Isi berapa kg','Enter the kg'));if(have+kg>K[k].cap+1e-9)return c().showToast(L(`Maksimal ${K[k].cap} kg per bahan`,`Max ${K[k].cap} kg per material`));
  const r=await Atlo.spend(Math.ceil(kg*K[k].mats[mat]),`powder:${k}:${Date.now()}`,`${k.toUpperCase()} ${mat} ${kg} kg`);if(!r.ok)return c().showToast(L('ATLO kurang','Not enough ATLO'));h.stock[mat]=Math.round((have+kg)*10)/10;save();c().showToast(L(`Dibeli ${kg} kg ${mat}`,`Bought ${kg} kg ${mat}`));return true}
async function buyBpDirect(k,name){const price=BP[k].find(b=>b[0]===name)?.[1];if(!price)return;const r=await Atlo.spend(price,'bp:'+name,'Blueprint: '+name);if(!r.ok&&r.reason!=='duplicate')return c().showToast(L('ATLO kurang','Not enough ATLO'));const I=data();I.bp=I.bp||[];if(!I.bp.includes(name))I.bp.push(name);save();c().showToast(L(`Blueprint ${name} dibeli!`,`Blueprint ${name} unlocked!`));return true}
window.AtriaIndustrial={open,items,getMats:k=>K[k]?.mats||{},getBps:k=>BP[k]||[],capOf:k=>K[k]?.cap||0,stockOf:(k,m)=>data()[k]?.stock?.[m]||0,hasBp:n=>(data().bp||[]).includes(n),buyMat:buyMatDirect,buyBp:buyBpDirect};
new MutationObserver(()=>{if(!window.__atriaCtx?.A)return;const list=[...document.querySelectorAll('#bookVeil .fb-sec')].find(e=>/Contacts|Kontak/.test(e.textContent));
 if(list&&!document.getElementById('vipSec')){const kinds=Object.keys(K).filter(owned);if(!kinds.length)return;const s=document.createElement('div');s.id='vipSec';
  s.innerHTML=`<div class="fb-sec">Project VIP</div>`+kinds.map(k=>{const x=ensure(k);return `<button class="chip-btn" data-vip="${k}" style="display:block;width:100%;text-align:left;margin:4px 0"><b>${x.name}</b> · ${x.company}<br><small>${k.toUpperCase()} · ${x.status}</small></button>`}).join('');
  s.onclick=e=>{e.stopPropagation();const t=e.target.closest('[data-vip]');if(t)open(t.dataset.vip,'book')};list.before(s)}}).observe(document.body,{childList:true,subtree:true});
setInterval(()=>{if(!window.__atriaCtx?.A?.ind)return;for(const k in K){const x=data()[k].job;if(!x?.due||x.done)continue;
 if(Date.now()>x.due&&x.status!=='Overdue'){x.status='Overdue';note(`Kontrak ${x.company} terlambat`,`${x.company} contract is overdue`)}else if(x.due-Date.now()<2*H&&!x.warned&&x.status!=='Overdue'){x.warned=1;note('Deadline sudah dekat','Deadline approaching')}}},15000);
})();
