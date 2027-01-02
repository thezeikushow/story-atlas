// SLS (Garden) and MJF (Penthouse): batch-only production, VIP clients and contracts.
(()=>{
const c=()=>window.__atriaCtx, L=(i,e)=>localStorage.getItem('atria_lang')==='id'?i:e, H=36e5, GRAM=.05;
const K={
sls:{room:'garden',price:8000,min:20,max:100,low:.30,cap:10,caps:[10,15,20,28,40],upg:[0,2500,4500,7500,12000],mats:{'PA12':200,'PA11':220,'TPU Powder':240,'Glass-Filled Nylon':260,'Carbon-Filled Nylon':320},
 att:{recovery:['Powder Recovery Unit',L('Material -5%','Material -5%'),L('Mengurangi pemakaian powder SLS -5% per batch.','Reduces SLS powder usage by 5% on every batch.')],thermal:['Thermal Control Unit',L('Waktu -5%','Time -5%'),L('Mempercepat waktu cetak batch SLS -5%.','Speeds up SLS batch print time by 5%.')],laser:['Precision Laser Module','Grade S +3%',L('Meningkatkan peluang Grade S SLS +3% (5% → 8%).','Boosts SLS Grade S chance by +3% (5% → 8%).')]},use:'recovery',fast:'thermal',s:'laser',
 prints:['Drone Arm Set','Robot Gripper','Sensor Housing','Cable Chain Link']},
mjf:{room:'penthouse',price:25000,min:80,max:500,low:.20,cap:50,caps:[50,70,95,125,160],upg:[0,6000,11000,18000,28000],mats:{'Polypropylene (PP)':180,'PA12':200,'PA11':220,'TPU':240,'PA12 Glass Beads':250},
 att:{agent:['Advanced Fusing Agent','Grade S +3%',L('Meningkatkan peluang Grade S MJF +3% (5% → 8%).','Boosts MJF Grade S chance by +3% (5% → 8%).')],feeder:['Automated Powder Feeder','Material -5%',L('Mengurangi pemakaian powder MJF -5% per batch.','Reduces MJF powder usage by 5% on every batch.')],cool:['Rapid Cooling Station',L('Waktu -5%','Time -5%'),L('Mempercepat waktu cetak batch MJF -5%.','Speeds up MJF batch print time by 5%.')]},use:'feeder',fast:'cool',s:'agent',
 prints:['Automotive Clip Set','Duct Connector','Wearable Strap','Device Enclosure']}};
const lvlOf=k=>Math.max(1,Math.min(5,Number(c()?.A?.[k+'Lvl'])||1));
const capOf=k=>{const d=K[k];return d?d.caps[lvlOf(k)-1]:0};
const spdMult=k=>1-(lvlOf(k)-1)*0.06;
const sBonus=k=>(lvlOf(k)-1)*2;
const VIP=[['Ratna Wibowo','CEO','Nusantara Mobility'],['David Tan','Engineering Director','Orbit Robotics'],['Maya Lestari','Procurement Director','Cakra Industrial'],['Kenji Mori','Founder','Aerolite Devices'],['Sarah Lim','Owner','Forma Design Co.'],['Budi Santoso','Factory Owner','Santoso Works'],['Elena Cruz','Distributor','Globex Supply']];
const BP={sls:[['Exoskeleton Joint',500],['Lattice Midsole',900],['Intake Manifold',1400],['Satellite Bracket',2000]],mjf:[['Cable Gland Set',600],['Orthotic Insole',1000],['Cooling Duct Array',1500],['EV Battery Spacer',2000]]};
const VIPBP={sls:['Signature Gimbal','Signature Prosthetic Hand'],mjf:['Signature Dashboard Vent','Signature Drone Shell']};
const bpIcon=n=>({
 'Drone Arm Set':'bp_drone_arm','Robot Gripper':'bp_robot_gripper','Sensor Housing':'bp_sensor_housing','Cable Chain Link':'bp_cable_chain',
 'Exoskeleton Joint':'bp_exoskeleton','Lattice Midsole':'bp_lattice_midsole','Intake Manifold':'bp_intake_manifold','Satellite Bracket':'bp_satellite_bracket',
 'Signature Gimbal':'bp_sig_gimbal','Signature Prosthetic Hand':'bp_sig_prosthetic',
 'Automotive Clip Set':'bp_auto_clip','Duct Connector':'bp_duct_connector','Wearable Strap':'bp_wearable_strap','Device Enclosure':'bp_device_enclosure',
 'Cable Gland Set':'bp_cable_gland','Orthotic Insole':'bp_orthotic_insole','Cooling Duct Array':'bp_cooling_duct','EV Battery Spacer':'bp_ev_spacer',
 'Signature Dashboard Vent':'bp_sig_vent','Signature Drone Shell':'bp_sig_drone'
}[n]||'blueprint');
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
const BASE={
 'Drone Arm Set':55,'Robot Gripper':65,'Sensor Housing':60,'Cable Chain Link':50,
 'Exoskeleton Joint':85,'Lattice Midsole':95,'Intake Manifold':110,'Satellite Bracket':125,
 'Signature Gimbal':145,'Signature Prosthetic Hand':165,
 'Automotive Clip Set':35,'Duct Connector':42,'Wearable Strap':40,'Device Enclosure':48,
 'Cable Gland Set':55,'Orthotic Insole':65,'Cooling Duct Array':78,'EV Battery Spacer':90,
 'Signature Dashboard Vent':105,'Signature Drone Shell':120
};
const bpBase=n=>BASE[n]||55;
const gradeDist=(k,mat)=>{
 const mats=Object.keys(K[k]?.mats||{});
 const idx=Math.max(0,mats.indexOf(mat));
 const canS=idx>=2; // Tier 1 & 2 materials cannot roll Grade S!
 const s=canS?Math.min(25,(data()[k]?.att===K[k]?.s?8:5)+sBonus(k)):0;
 const a=canS?(22+idx*2):(14+idx*4);
 const b=canS?34:36;
 const cG=canS?(26-idx):30;
 const rem=Math.max(0,100-(s+a+b+cG));
 return [
  {g:'D',pct:rem,color:'#8c7a6b'},
  {g:'C',pct:cG,color:'#6b869e'},
  {g:'B',pct:b,color:'#589a6e'},
  {g:'A',pct:a,color:'#d98f32'},
  {g:'S',pct:s,color:'#e05a8c'}
 ];
};
function offer(k){const d=K[k],qty=d.min+Math.round(Math.random()*(d.max-d.min)/10)*10,mat=rnd(Object.keys(d.mats));
 let margin=.40-(.40-d.low)*(qty-d.min)/(d.max-d.min);const product=rnd(pool(k));if(!d.prints.includes(product))margin=Math.min(.40,margin+.04);const [name,title,company]=rnd(VIP);
 const base=bpBase(product),val=Math.round(qty*base*(1+margin));
 return{id:k+Date.now(),status:'Proposal',name,title,company,product,qty:Math.min(qty,d.max),mat,base,value:val,hours:rnd([10,16,24])}}
const need=(k,x,n)=>Math.ceil(n*GRAM*(data()[k].att===K[k].use?.95:1)*10-1e-9)/10;
const hours=(k,x)=>(4+(x.qty-K[k].min)/(K[k].max-K[k].min))*(data()[k].att===K[k].fast?.95:1)*spdMult(k);
function grades(k,x){const dist=gradeDist(k,x.run?.mat||x.mat),g={S:0,A:0,B:0,C:0};for(let i=0;i<x.qty;i++){const r=Math.random()*100;if(r<dist[4].pct)g.S++;else if(r<dist[4].pct+dist[3].pct)g.A++;else if(r<dist[4].pct+dist[3].pct+dist[2].pct)g.B++;else g.C++}return g}
const act={
 async bp(k,name){const price=BP[k].find(b=>b[0]===name)[1],r=await Atlo.spend(price,'bp:'+name,'Blueprint: '+name);if(!r.ok&&r.reason!=='duplicate')return c().showToast(L('ATLO kurang','Not enough ATLO'));const I=data();I.bp=I.bp||[];if(!I.bp.includes(name))I.bp.push(name);save()},
 async machine(k){const r=await Atlo.spend(K[k].price,'machine:'+k,k.toUpperCase()+' machine');if(!r.ok&&r.reason!=='duplicate')return c().showToast(L('ATLO kurang','Not enough ATLO'));c().A.own[k+'Printer']=1;save();c().studioPage()},
 att(k,v){data()[k].att=v;save()},
 async buy(k,mat){const h=data()[k],have=h.stock[mat]||0,cap=capOf(k),kg=Math.floor(Number(document.querySelector(`#indVeil input[data-m="${mat}"]`).value)*10)/10;
  if(!(kg>0))return c().showToast(L('Isi berapa kg','Enter the kg'));if(have+kg>cap+1e-9)return c().showToast(L(`Maksimal ${cap} kg per bahan`,`Max ${cap} kg per material`));
  const r=await Atlo.spend(Math.ceil(kg*K[k].mats[mat]),`powder:${k}:${Date.now()}`,`${k.toUpperCase()} ${mat} ${kg} kg`);if(!r.ok)return c().showToast(L('ATLO kurang','Not enough ATLO'));h.stock[mat]=Math.round((have+kg)*10)/10;save()},
 accept(k){data()[k].job.status='Awaiting Signature';note('Kontrak baru diterima di AtloBook','New contract received in AtloBook')},
 reject(k){delete data()[k].job;save()},
 async sign(k){const x=data()[k].job;if(x.status!=='Awaiting Signature')return;x.status='Active';x.signed=Date.now();x.due=x.signed+x.hours*H;x.dp=Math.round(x.value*.25);note('Kontrak ditandatangani','Contract signed');await income(x.dp,'dp:'+x.id,'Down payment: '+x.company);note(`DP ${x.dp} ATLO diterima`,`Down payment ${x.dp} ATLO received`)},
 model(k,bpName){
  const h=data()[k],x=h.job;
  if(x&&x.run) return c().showToast(L('Selesaikan batch cetak dulu sebelum modelling!','Finish the active print batch before modelling!'));
  if(h.modeling&&Date.now()<h.modeling.end) return c().showToast(L('Sedang modelling blueprint lain!','Already modelling another blueprint!'));
  if(x&&x.signed&&x.modelEnd&&Date.now()<x.modelEnd) return c().showToast(L('Sedang modelling kontrak aktif!','Already modelling active contract!'));
  if(x&&x.signed&&bpName&&x.product!==bpName) return c().showToast(L(`Selesaikan kontrak ${x.product} dulu!`,`Finish the ${x.product} contract first!`));
  if(x&&x.signed&&(!bpName||x.product===bpName)){x.modelEnd=Date.now()+20*6e4;return save();}
  if(bpName){h.modeling={name:bpName,end:Date.now()+20*6e4};save();}
 },
 selMat(k,mat){const h=data()[k];if(h?.job?.run)return c().showToast(L('Tidak bisa ganti material saat sedang mencetak!','Cannot switch material while printing!'));h.selMat=mat;save()},
 print(k,q){const h=data()[k],x=h.job,rest=x.qty-(x.printed||0),n=Math.max(1,Math.min(rest,parseInt(q,10)||rest));if(x.run)return;const mat=h.selMat&&K[k].mats[h.selMat]?h.selMat:x.mat;const kg=need(k,x,n);if((h.stock[mat]||0)<kg)return c().showToast(L(`Butuh ${kg} kg ${mat}`,`Need ${kg} kg ${mat}`));h.stock[mat]=Math.round((h.stock[mat]-kg)*10)/10;const dur=Math.max(1/6,hours(k,x)*n/x.qty)*H,now=Date.now();x.run={n,mat,start:now,end:now+dur};if(x.status!=='Overdue')x.status='In Production';note('Produksi batch dimulai','Batch production started')},
 collect(k){const x=data()[k].job;if(!x.run||Date.now()<x.run.end)return;const g=grades(k,{qty:x.run.n});x.g=x.g||{S:0,A:0,B:0,C:0};for(const z in g)x.g[z]+=g[z];x.printed=(x.printed||0)+x.run.n;delete x.run;save()},
 gift(k){const I=data(),x=I[k].job,A=c().A,day=new Date().toDateString();I.gifted=I.gifted||{};if(I.gifted[x.company]===day)return c().showToast(L('Gift hari ini sudah dikirim','Gift already sent today'));const r=wanted(x.company);if(!have(r.id))return c().showToast(L('Masak dulu: ','Cook it first: ')+r.name);
  const box=A.freezer?.[r.id]>0?A.freezer:A.fridge;if(--box[r.id]<=0)delete box[r.id];I.gifted[x.company]=day;reward(k,x.company,.25);note(`${r.name} terkirim ke ${x.name}`,`${r.name} sent to ${x.name}`)},
 async deliver(k){const h=data()[k],x=h.job;if((x.printed||0)<x.qty||x.done)return;x.done=1;const g=x.g;note('Pesanan dikirim','Order delivered');
  if(Date.now()>x.due){x.status='Penalized';reward(k,x.company,-1);await charge(x.dp,'dpback:'+x.id,'Down payment refund: '+x.company);await charge(Math.round(x.value*.5),'late:'+x.id,'Late penalty: '+x.company);note(`Penalti diterapkan: -${x.dp+Math.round(x.value*.5)} ATLO`,`Penalty applied: -${x.dp+Math.round(x.value*.5)} ATLO`)}
  else{x.status='Completed';reward(k,x.company,1);const tip=Math.round(x.value/x.qty*(g.S*.08+g.A*.04));await income(x.value-x.dp,'final:'+x.id,'Final payment: '+x.company);if(tip>0)await income(tip,'tip:'+x.id,'Grade tips: '+x.company);note(`Pelunasan ${x.value-x.dp} + tips ${tip} ATLO`,`Final payment ${x.value-x.dp} + tips ${tip} ATLO`)}
  h.last={...x,g};delete h.job;save()}};
const b=(a,k,t,v='',off)=>`<button class="chip-btn" data-a="${a}" data-k="${k}" data-v="${v}" ${off?'disabled':''}>${t}</button>`;
const left=t=>{const s=Math.max(0,Math.ceil((t-Date.now())/1000));if(s>=3600){const h=s/3600|0,m=(s%3600)/60|0;return `${h}h ${m}m`;}return `${s/60|0}m ${s%60}s`;};
const row=(a,v)=>`<p style="margin:4px 0"><small>${a}</small><br>${v}</p>`;
const owned=(k)=>!!c().A.own[k+'Printer'];
// AtloBook: offer and contract only. Production lives in the 3D Studio of that property.
const have=id=>(c().A.fridge?.[id]||0)+(c().A.freezer?.[id]||0);
function wanted(company){const I=data(),day=new Date().toDateString();I.want=I.want||{};
 if(I.want[company]?.day!==day){const size=r=>(r.ing?.length||0)*10+(r.tools?.length||0)*5+(r.bond||0),all=[...AtriaData.RECIPES].filter(r=>r.id!=='burnt'&&r.ing?.length&&!r.outputIng).sort((a,b)=>size(b)-size(a)),fancy=all.slice(0,Math.ceil(all.length/3)),known=fancy.filter(r=>c().A.unlockedRecipes?.[r.id]);I.want[company]={day,id:rnd(known.length?known:fancy).id};save()}
 return AtriaData.RECIPES.find(r=>r.id===I.want[company].id)}
function giftBtn(k,x){const r=wanted(x.company),n=have(r.id);return `<p><small>${L('Gift hari ini: masakan yang dia mau','Today’s gift: the dish they want')}</small><br><b>${r.name}</b> (${L('punya','you have')} ${n})<br>${b('gift',k,L('🎁 Kirim masakan','🎁 Send dish'),'',!n)}</p>`}
function contract(k){
 const x=ensure(k), ico=k==='sls'?'slsPrinter':'mjfPrinter', h=Math.floor((data().bond||{})[x.company]||0);
 const hearts='♥'.repeat(h)+'♡'.repeat(5-h);
 const statusCls=x.status==='Overdue'?'background:#fee2e2;color:#991b1b':x.status==='Active'?'background:#dcfce7;color:#166534':'background:#dbeafe;color:#1e40af';
 const rows=[
  [L('Klien','Client'), `<b>${x.name}</b> · ${x.title}<br><small style="color:#64748b">${x.company} · <span style="color:#1877f2">${hearts}</span> (${h}/5)</small>`],
  [L('Produk','Product'), `<b>${x.product}</b> × ${x.qty}<br><small style="color:#64748b">Base ${x.base||bpBase(x.product)} ATLO/unit</small>`],
  ['Material', `${x.mat} · ${need(k,x,x.qty)} kg`],
  [L('Nilai kontrak','Contract value'), `<b style="color:#15803d">${x.value} ATLO</b>`],
  ['DP 25%', `${Math.round(x.value*.25)} ATLO`],
  [L('Tanggal','Agreed'), x.signed?fmt(x.signed):'—'],
  ['Deadline', x.due?fmt(x.due):x.hours+L(' jam setelah tanda tangan',' h after signing')],
  [L('Denda telat','Late penalty'), `<span style="color:#b91c1c;font-size:12px">${L('DP dikembalikan + 50% nilai, tanpa pelunasan','Refund DP + 50% of value, no final payment')}</span>`]
 ];
 const rowHtml=rows.map(([a,v])=>`<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;padding:7px 0;border-bottom:1px solid #e5e7eb"><small style="color:#64748b;font-weight:600;flex-shrink:0">${a}</small><div style="text-align:right;font-size:13px;color:#0f172a">${v}</div></div>`).join('');
 const acts=x.status==='Proposal'
  ? `<div style="display:flex;gap:8px;margin-top:12px"><button data-a="accept" data-k="${k}" style="flex:1;padding:10px;border:0;border-radius:10px;background:#1877f2;color:#fff;font-weight:700;cursor:pointer">${L('Terima tawaran','Accept job')}</button><button data-a="reject" data-k="${k}" style="padding:10px 14px;border:1px solid #cbd5e1;border-radius:10px;background:#f8fafc;color:#334155;font-weight:600;cursor:pointer">${L('Lewatkan','Decline')}</button></div>`
  : x.status==='Awaiting Signature'
  ? `<div style="display:flex;gap:8px;margin-top:12px"><button data-a="sign" data-k="${k}" style="flex:1;padding:10px;border:0;border-radius:10px;background:#15803d;color:#fff;font-weight:700;cursor:pointer">${L('✍ Tanda tangan','✍ Sign contract')}</button><button data-a="reject" data-k="${k}" style="padding:10px 14px;border:1px solid #cbd5e1;border-radius:10px;background:#f8fafc;color:#334155;font-weight:600;cursor:pointer">${L('Tolak','Reject')}</button></div>`
  : `<div style="margin-top:12px;padding:9px 11px;border-radius:10px;background:#eff6ff;border:1px solid #bfdbfe;color:#1e40af;font-size:12.5px">${L(`Kerjakan di 3D Studio properti ${k==='sls'?4:5}.`,`Produce it in the 3D Studio of property ${k==='sls'?4:5}.`)}</div>`;
 const r=wanted(x.company), n=have(r.id);
 const giftHtml=`<div style="margin-top:12px;padding:10px 12px;border-radius:12px;background:#f8fafc;border:1px solid #e2e8f0;display:flex;justify-content:space-between;align-items:center;gap:8px">
  <div style="display:flex;align-items:center;gap:8px;min-width:0">${AtriaArt.icon(r.id)}<div style="min-width:0"><small style="color:#64748b;display:block">${L('Gift hari ini','Today’s gift')}</small><b style="color:#0f172a;font-size:13px">${r.name}</b><small style="color:#64748b;display:block">${L('Punya','You have')}: ${n}</small></div></div>
  <button data-a="gift" data-k="${k}" ${!n?'disabled':''} style="padding:8px 11px;border:0;border-radius:9px;background:${n?'#1877f2':'#cbd5e1'};color:${n?'#fff':'#64748b'};font-weight:700;font-size:12px;white-space:nowrap;cursor:${n?'pointer':'default'}">${L('Kirim','Send dish')}</button>
 </div>`;
 return `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
  <div style="display:flex;align-items:center;gap:8px">${AtriaArt.icon(bpIcon(x.product))}<div><b style="color:#0f172a;font-size:14px">${x.name}</b><small style="color:#64748b;display:block">${x.company} · ${k.toUpperCase()}</small></div></div>
  <span style="padding:3px 9px;border-radius:99px;font-size:11px;font-weight:700;${statusCls}">${x.status.toUpperCase()}</span>
 </div><div style="border-top:1px solid #e5e7eb">${rowHtml}</div>${acts}${giftHtml}`;
}
function ensure(k){const h=data()[k];const ownedPool=pool(k);if(!h.job||(h.job.status==='Proposal'&&!ownedPool.includes(h.job.product))){h.job=offer(k);save()}return h.job}
const liveDone=(k,x)=>{
 if(!x) return 0;
 const base=x.printed||0;
 if(!x.run) return base;
 const dur=Math.max(1,x.run.end-(x.run.start||(x.run.end-Math.max(1/6,hours(k,x)*x.run.n/x.qty)*H)));
 const frac=Math.max(0,Math.min(1,(Date.now()-(x.run.end-dur))/dur));
 return Math.min(x.qty,base+Math.floor(x.run.n*frac));
};
const matIcon=m=>({'PA12':'mat_pa12','PA11':'mat_pa11','TPU Powder':'mat_tpu','TPU':'mat_tpu','Glass-Filled Nylon':'mat_gf','Carbon-Filled Nylon':'mat_cf','Polypropylene (PP)':'mat_pp','PA12 Glass Beads':'mat_pa12gb'}[m]||'mat_pa12');
let shown=null;
function studioBody(k){
 const d=K[k],h=data()[k],I=data(),x=h.job,tab=shown.tab||'Blueprint',cap=capOf(k);
 const debtHtml=I.debt?`<div class="fridge-row" style="border-color:#dc2626;margin-bottom:8px"><div><b>${L('Utang penalti','Penalty debt')}</b><small style="color:#dc2626">${I.debt} ATLO</small></div></div>`:'';
 if(!owned(k)) return `<p class="muted" style="margin:10px 0">${L(`Beli mesin ${k.toUpperCase()} di Marketplace dulu.`,`Buy the ${k.toUpperCase()} machine in the Marketplace first.`)}</p>`;
 const signed=x&&x.signed;
 let body='';
 if(tab==='Blueprint'){
  const ownedBps=pool(k);
  const batchBusy=!!(signed&&x.run);
  const modBusy=!!((h.modeling&&Date.now()<h.modeling.end)||(signed&&x.modelEnd&&Date.now()<x.modelEnd));
  const anyLock=batchBusy||modBusy||(signed&&x.modelEnd);
  const rows=ownedBps.map(name=>{
   const isCon=signed&&x.product===name;
   let actBtn=`<button class="btn-solid" data-a="model" data-k="${k}" data-v="${name}" ${anyLock?'disabled':''}>${L('Model','Model')}</button>`;
   if(isCon){
    if(x.run) actBtn=Date.now()<x.run.end?`<span class="qty-b" style="background:#dbeafe;color:#1e40af">${L('Printing','Printing')} · ${left(x.run.end)}</span>`:`<span class="qty-b" style="background:#fef3c7;color:#92400e">${L('Siap diambil','Collect')}</span>`;
    else if((x.printed||0)>=x.qty) actBtn=`<span class="qty-b" style="background:#dcfce7;color:#166534">${L('Siap kirim','Deliver')}</span>`;
    else if(!x.modelEnd) actBtn=`<button class="btn-solid" data-a="model" data-k="${k}" data-v="${name}" ${modBusy?'disabled':''}>${L('Model','Model')}</button>`;
    else if(Date.now()<x.modelEnd) actBtn=`<span class="qty-b">${left(x.modelEnd)}</span>`;
    else actBtn=`<span class="qty-b" style="background:#dcfce7;color:#166534">${L('Siap cetak','Ready')}</span>`;
   } else if(h.modeling?.name===name){
    actBtn=Date.now()<h.modeling.end?`<span class="qty-b">${left(h.modeling.end)}</span>`:`<span class="qty-b" style="background:#dcfce7;color:#166534">${L('Siap','Ready')}</span>`;
   }
   const subTxt=isCon
    ? `${x.company} · ${x.qty} unit · Base ${bpBase(name)} ATLO/u · ~20 Mnt`
    : `${k.toUpperCase()} Blueprint · Base ${bpBase(name)} ATLO/u · ~20 Mnt`;
   return `<div class="fridge-row"><div class="item-l">${AtriaArt.icon(bpIcon(name))}<div><b>${name}</b>${isCon?` <span class="qty-b" style="background:#dbeafe;color:#1e40af">CONTRACT</span>`:''}<small>${subTxt}</small></div></div>${actBtn}</div>`;
  }).join('');
  body=`<div class="fridge-sec">${k.toUpperCase()} BLUEPRINTS (${ownedBps.length}) · MODELLING (${modBusy?1:0}/1)</div>${rows}`;
 } else if(tab==='Print'){
  const isPrinting=!!(signed&&x.run);
  const selM=isPrinting?(x.run.mat||x.mat):(h.selMat&&d.mats[h.selMat]?h.selMat:(signed?x.mat:Object.keys(d.mats)[0]));
  const dist=gradeDist(k,selM);
  const matBtns=Object.entries(d.mats).map(([m])=>{
   const have=h.stock[m]||0, on=selM===m;
   return `<button type="button" class="s3d-fil ${on?'on':''}" data-a="selMat" data-k="${k}" data-v="${m}" ${isPrinting?'disabled':''} style="${isPrinting&&!on?'opacity:.45;cursor:not-allowed':''}">${AtriaArt.icon(matIcon(m))}<span><b>${m}</b><small>${have}/${cap} kg</small></span></button>`;
  }).join('');
  let jobHtml=`<p class="muted" style="margin:6px 0">${L('Belum ada kontrak aktif. Tanda tangani di AtloBook → Project VIP.','No contract yet. Sign one in AtloBook → Project VIP.')}</p>`;
  if(signed){
   const done=x.printed||0,prog=liveDone(k,x),rest=x.qty-done;
   let pAct='';
   if(x.run) pAct=Date.now()<x.run.end?`<span class="qty-b">${left(x.run.end)}</span>`:`<button class="btn-solid" data-a="collect" data-k="${k}">${L(`Ambil ${x.run.n}u`,`Collect ${x.run.n}u`)}</button>`;
   else if(rest>0) pAct=(x.modelEnd&&Date.now()>=x.modelEnd)?`<div style="display:flex;align-items:center;gap:4px"><input type="number" data-qty min="1" max="${rest}" value="${rest}" style="width:52px;height:30px;text-align:center;border-radius:7px;border:1px solid var(--line);background:var(--bg);color:var(--ink)"><button class="btn-solid" data-a="print" data-k="${k}">${L('Cetak','Print')}</button></div>`:`<span class="chip-btn" style="opacity:.6">${L('Model dulu','Model First')}</span>`;
   else pAct=`<button class="btn-solid" data-a="deliver" data-k="${k}">${L('Kirim','Deliver')}</button>`;
   jobHtml=`<div class="fridge-row"><div class="item-l">${AtriaArt.icon(bpIcon(x.product))}<div><b>${x.product}</b><small>${prog}/${x.qty} unit · Base ${x.base||bpBase(x.product)} ATLO/u · ${selM}</small><small>Uses ${need(k,x,Math.max(1,rest))} kg · Deadline: ${fmt(x.due)}</small></div></div>${pAct}</div>`;
  }
  body=`<div class="fridge-sec">${k.toUpperCase()} LV.${lvlOf(k)}/5 · SELECT ${k==='sls'?'POWDER':'PHOTOPOLYMER'} (MAX ${cap} KG)</div>
   <div class="s3d-fils">${matBtns}</div>
   <div class="grade-bar" style="margin:6px 0 2px">${dist.filter(d=>d.pct>0.5).map(d=>`<div class="grade-seg" style="width:${d.pct.toFixed(1)}%;background:${d.color}">${d.pct>=12?d.g+' '+Math.round(d.pct)+'%':''}</div>`).join('')}</div>
   <small class="muted">Chance S: ${+dist[4].pct.toFixed(1)}%${dist[4].pct===0?L(' (Material Lv.1–2 tidak bisa Grade S)',' (Tier 1–2 materials cannot roll Grade S)'):''}</small>
   <button class="chip-btn" style="width:100%;margin:6px 0 8px" data-a="atlopedia">${L('Beli Material di Atlopedia →','Buy Materials in Atlopedia →')}</button>
   <div class="fridge-sec">${k.toUpperCase()} BATCH PRINT</div>${jobHtml}`;
 } else {
  const atts=Object.entries(d.att).filter(([id])=>c().A.own[`att_${k}_${id}`]);
  body=`<div class="fridge-sec">${k.toUpperCase()} ATTACHMENTS</div>`+(atts.length?atts.map(([id,a])=>`<div class="fridge-row"><div class="item-l">${AtriaArt.icon(`att_${k}_${id}`)}<div><b>${a[0]}</b><small>${a[1]}</small></div></div><button class="${h.att===id?'btn-solid':'chip-btn'}" data-a="att" data-k="${k}" data-v="${id}" ${x&&x.run?'disabled':''}>${h.att===id?L('Aktif','Active'):L('Pasang','Equip')}</button></div>`).join(''):`<p class="muted" style="margin:10px 0">${L('Belum ada attachment. Beli di Marketplace.','No attachments yet. Buy in the Marketplace.')}</p>`);
 }
 return debtHtml+body;
}
function draw(){
 const v=document.getElementById('indVeil');if(!v)return;const{k,mode}=shown;
 if(mode==='studio'){
  const h=data()[k], x=h?.job, lv=lvlOf(k), cap=capOf(k), tab=shown.tab||'Blueprint';
  const sub=x&&x.signed?`Lv.${lv}/5 · ${x.company} · ${liveDone(k,x)}/${x.qty} unit`:`Lv.${lv}/5 · Max ${cap} kg · ${L('Batch Industri','Industrial Batch')}`;
  const tabs=[['Blueprint','Blueprint'],['Print','Print'],['Attachment','Attachment']];
  // Build modal shell ONCE so switching tabs never re-plays the popup animation!
  if(!v.querySelector('.fridge-card')){
   v.innerHTML=`<div class="fridge-card"><div class="ship-top"><div class="fridge-title">${AtriaArt.icon('studio3d')}<div><h3>3D Studio · ${k.toUpperCase()}</h3><small id="indSub">${sub}</small></div></div><button class="ship-x" data-a="close">x</button></div><div class="s3d-tabs">${tabs.map(([id,lbl])=>`<button class="${tab===id?'on':''}" data-a="tab" data-k="${k}" data-v="${id}">${lbl}</button>`).join('')}</div><div class="s3d-body" id="indBody"></div><button class="chip-btn" style="width:100%;flex:none" data-a="close">← ${L('Kembali','Back')}</button></div>`;
  } else {
   const sEl=v.querySelector('#indSub');if(sEl)sEl.textContent=sub;
   v.querySelectorAll('.s3d-tabs button').forEach(btn=>btn.classList.toggle('on',btn.dataset.v===tab));
  }
  const bEl=v.querySelector('#indBody');if(bEl)bEl.innerHTML=studioBody(k);
 } else if(mode==='book'){
  const ico=k==='sls'?'slsPrinter':'mjfPrinter';
  v.innerHTML=`<div style="background:#ffffff;color:#0f172a;width:100%;max-width:420px;margin:auto;border-radius:16px;overflow:hidden;border:2px solid #1877f2;box-shadow:0 20px 50px rgba(0,0,0,.45)">
   <div style="background:#1877f2;color:#fff;padding:12px 14px;display:flex;justify-content:space-between;align-items:center">
    <div style="display:flex;align-items:center;gap:8px">${AtriaArt.icon(ico)}<div><b style="font-size:15px;display:block;line-height:1.2">Project VIP · ${k.toUpperCase()}</b><small style="color:#dbeafe;font-size:11px">${L('Kontrak Industri','Industrial Contract')}</small></div></div>
    <button data-a="close" style="background:rgba(255,255,255,.2);border:0;color:#fff;width:30px;height:30px;border-radius:8px;padding:0;display:flex;align-items:center;justify-content:center;font-size:18px;font-weight:700;line-height:1;cursor:pointer">×</button>
   </div>
   <div style="padding:14px;max-height:76vh;overflow:auto">${contract(k)}</div>
  </div>`;
 } else {
  v.innerHTML=`<div style="background:var(--bg);color:var(--ink);max-width:460px;margin:auto;padding:16px;border-radius:14px"><div class="modalhead"><h2>Atlopedia · ${k.toUpperCase()}</h2><button data-a="close">${L('Tutup','Close')}</button></div>${goods(k)}</div>`;
 }
}
function open(k,mode='studio',initTab='Blueprint'){shown={k,mode,tab:initTab};document.getElementById('indVeil')?.remove();const v=document.createElement('div');v.id='indVeil';v.style.cssText='position:fixed;inset:0;z-index:300;background:rgba(0,0,0,.62);display:grid;place-items:center;padding:14px;overflow:auto';
 v.onclick=async e=>{e.stopPropagation();if(e.target===v)return v.remove();const t=e.target.closest('[data-a]');if(!t)return;if(t.dataset.a==='close')return v.remove();if(t.dataset.a==='atlopedia'){v.remove();return window.AtriaUI?.openAtlopedia?.(shown.k==='sls'?'Powder':'Photopolymer');}if(t.dataset.a==='tab'){shown.tab=t.dataset.v;return draw();}const q=v.querySelector('[data-qty]')?.value;t.disabled=true;await act[t.dataset.a](t.dataset.k,t.dataset.v||q);draw()};document.body.append(v);draw()}
// Items sold in the Marketplace for a batch property: machine, 5-level upgrades, and attachments with clear descriptions.
function items(k){
 if(!K[k])return[];
 const d=K[k], out=[];
 if(!owned(k)){
  out.push({id:k+'Printer',name:k.toUpperCase()+' 3D Printer',price:d.price,lvl:1,desc:k==='sls'?L('Printer laser sintering bubuk industri (batch 20–100 unit, max 10 kg).','Industrial powder-bed laser sintering printer (batch 20–100 units, max 10 kg).'):L('Lini produksi fusi MJF industri (batch 80–500 unit, max 50 kg).','Wall-to-wall industrial MJF fusion line (batch 80–500 units, max 50 kg).')});
 } else {
  const lv=lvlOf(k);
  if(lv<5){
   const n=lv+1, cap=d.caps[n-1];
   out.push({id:k+'Lvl',name:`${k.toUpperCase()} Printer Lv.${lv} → Lv.${n}`,price:d.upg[n-1],lvl:n,desc:L(`Upgrade ${k.toUpperCase()} ke Lv.${n}: Kapasitas ${cap} kg · Waktu cetak -6% · Grade S +2%.`,`Upgrade ${k.toUpperCase()} to Lv.${n}: Storage ${cap} kg · Print time -6% · Grade S +2%.`)});
  }
 }
 Object.entries(d.att).forEach(([id,a])=>out.push({id:`att_${k}_${id}`,name:a[0],price:k==='sls'?1200:2500,lvl:1,desc:a[2]||a[1]}));
 return out;
}
async function buyMatDirect(k,mat,kgRaw){const h=data()[k],have=h.stock[mat]||0,cap=capOf(k),kg=Math.floor(Number(kgRaw)*10)/10;
  if(!(kg>0))return c().showToast(L('Isi berapa kg','Enter the kg'));if(have+kg>cap+1e-9)return c().showToast(L(`Maksimal ${cap} kg per bahan`,`Max ${cap} kg per material`));
  const r=await Atlo.spend(Math.ceil(kg*K[k].mats[mat]),`powder:${k}:${Date.now()}`,`${k.toUpperCase()} ${mat} ${kg} kg`);if(!r.ok)return c().showToast(L('ATLO kurang','Not enough ATLO'));h.stock[mat]=Math.round((have+kg)*10)/10;save();c().showToast(L(`Dibeli ${kg} kg ${mat}`,`Bought ${kg} kg ${mat}`));return true}
async function buyBpDirect(k,name){const price=BP[k].find(b=>b[0]===name)?.[1];if(!price)return;const r=await Atlo.spend(price,'bp:'+name,'Blueprint: '+name);if(!r.ok&&r.reason!=='duplicate')return c().showToast(L('ATLO kurang','Not enough ATLO'));const I=data();I.bp=I.bp||[];if(!I.bp.includes(name))I.bp.push(name);save();c().showToast(L(`Blueprint ${name} dibeli!`,`Blueprint ${name} unlocked!`));return true}
function getBpSpec(name){for(const k of ['sls','mjf']){const f=BP[k].find(b=>b[0]===name);if(f)return{k,name:f[0],price:f[1]}}return null}
function grantBp(name){const I=data();I.bp=I.bp||[];if(!I.bp.includes(name)){I.bp.push(name);save();c().showToast(L(`Blueprint ${name} terbuka!`,`Blueprint ${name} unlocked!`))}}
function addMat(k,mat,kg){const h=data()[k];if(!h)return;const cap=capOf(k),have=h.stock[mat]||0;h.stock[mat]=Math.min(cap,Math.round((have+(Number(kg)||1))*10)/10);save()}
window.AtriaIndustrial={open,items,getMats:k=>K[k]?.mats||{},getBps:k=>BP[k]||[],getBpSpec,grantBp,bpIcon,capOf,lvlOf,matIcon,stockOf:(k,m)=>data()[k]?.stock?.[m]||0,hasBp:n=>(data().bp||[]).includes(n),buyMat:buyMatDirect,buyBp:buyBpDirect,addMat};
new MutationObserver(()=>{if(!window.__atriaCtx?.A)return;const list=[...document.querySelectorAll('#bookVeil .fb-sec')].find(e=>/Contacts|Kontak/.test(e.textContent));
 if(list&&!document.getElementById('vipSec')){const kinds=Object.keys(K).filter(owned);if(!kinds.length)return;const s=document.createElement('div');s.id='vipSec';
  s.innerHTML=`<div class="fb-sec">PROJECT VIP</div>`+kinds.map(k=>{const x=ensure(k),ico=k==='sls'?'slsPrinter':'mjfPrinter',sc=x.status==='Overdue'?'background:#fee2e2;color:#991b1b':x.status==='Active'?'background:#dcfce7;color:#166534':'background:#dbeafe;color:#1e40af';return `<button type="button" data-vip="${k}" style="display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;text-align:left;margin:5px 0;padding:10px 12px;border-radius:12px;border:1px solid #e2e8f0;background:#ffffff;color:#0f172a;cursor:pointer;box-shadow:0 1px 2px rgba(15,23,42,.04)"><div style="display:flex;align-items:center;gap:10px;min-width:0"><div style="width:40px;height:40px;border-radius:50%;border:2px solid #1877f2;background:#f7f2e8;overflow:hidden;display:flex;align-items:center;justify-content:center;flex-shrink:0"><div style="width:28px;height:28px;display:flex;align-items:center;justify-content:center">${AtriaArt.icon(ico).replace('<svg ','<svg style="width:100%;height:100%;display:block" ')}</div></div><div style="min-width:0"><div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap"><b style="font-size:13.5px;color:#0f172a">${x.name}</b><span style="padding:2px 7px;border-radius:99px;font-size:10px;font-weight:700;${sc}">${x.status.toUpperCase()}</span></div><small style="color:#64748b;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${x.company} · ${k.toUpperCase()} · ${x.product} × ${x.qty}</small></div></div><span style="color:#94a3b8;font-size:16px">›</span></button>`}).join('');
  s.onclick=e=>{e.stopPropagation();const t=e.target.closest('[data-vip]');if(t)open(t.dataset.vip,'book')};list.before(s)}}).observe(document.body,{childList:true,subtree:true});
setInterval(()=>{if(!window.__atriaCtx?.A?.ind)return;for(const k in K){const x=data()[k].job;if(!x?.due||x.done)continue;
 if(Date.now()>x.due&&x.status!=='Overdue'){x.status='Overdue';note(`Kontrak ${x.company} terlambat`,`${x.company} contract is overdue`)}else if(x.due-Date.now()<2*H&&!x.warned&&x.status!=='Overdue'){x.warned=1;note('Deadline sudah dekat','Deadline approaching')}}},15000);
})();
