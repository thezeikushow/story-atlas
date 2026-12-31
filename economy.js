// ATLO wallet: an append-only ledger. The balance is the sum of the entries.
const Atlo=(()=>{
const db=new Promise((ok,no)=>{const r=indexedDB.open('atlas-economy',1);r.onupgradeneeded=()=>r.result.createObjectStore('ledger',{keyPath:'key'});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
let balance=0;const listeners=new Set(),emit=()=>listeners.forEach(fn=>{try{fn(balance)}catch(e){}}),sum=a=>a.reduce((n,x)=>n+x.amount,0);
const NOTE_ID=[[/^Atlopedia checkout \((\d+) items?/,'Belanja Atlopedia ($1 barang'],[/^Atlo Supply checkout/,'Belanja Atlo Supply'],[/^Hair color:/,'Warna rambut:'],[/^Shift treat for/,'Traktiran shift untuk'],[/^Boss personal restock for/,'Restok pribadi bos untuk'],[/^Boss bank restock for/,'Restok dari bank bos untuk'],[/^Purchased Shopfront:/,'Beli ruko:'],[/^Business rename tax:/,'Pajak ganti nama usaha:'],[/^Demolished Shopfront:/,'Bongkar ruko:'],[/^Purchased Floor 2 for/,'Beli lantai 2 untuk'],[/^Shopfront upgrade to/,'Upgrade ruko ke'],[/^Display Shelf upgraded to/,'Rak pajangan naik ke'],[/^Shop tool (.+) upgraded to/,'Alat toko $1 naik ke'],[/^Floor 2 machine (.+) upgraded to/,'Mesin lantai 2 $1 naik ke'],[/^Ongkos kirim tanpa COD/,'Ongkos kirim tanpa COD']];
const noteText=n=>{let id=false;try{id=localStorage.getItem('atria_lang')==='id'}catch(e){}return id?NOTE_ID.reduce((t,[r,v])=>t.replace(r,v),n):String(n).replace(/^Ongkos kirim tanpa COD/,'Delivery fee')};
async function history(){const d=await db;return new Promise((ok,no)=>{const q=d.transaction('ledger').objectStore('ledger').getAll();q.onsuccess=()=>ok(q.result.sort((a,b)=>b.at-a.at).map(x=>x.note?{...x,note:noteText(x.note)}:x));q.onerror=()=>no(q.error)})}
async function apply(sign,amount,key,note){
if(!Number.isInteger(amount)||amount<=0||amount>100000)throw Error('Invalid ATLO amount');if(!key||typeof key!=='string')throw Error('A transaction key is required');
const d=await db;return new Promise((ok,no)=>{const t=d.transaction('ledger','readwrite'),s=t.objectStore('ledger'),q=s.getAll();let res;
q.onsuccess=()=>{const b=sum(q.result),v=sign*amount;if(q.result.some(x=>x.key===key))res={ok:false,reason:'duplicate',balance:b};else if(b+v<0)res={ok:false,reason:'insufficient',balance:b};else{s.add({key,amount:v,note:note||key,at:Date.now()});res={ok:true,balance:b+v}}};
t.oncomplete=()=>{balance=res.balance;emit();ok(res)};t.onerror=t.onabort=()=>no(t.error)})}
const ready=history().then(a=>{balance=sum(a);emit()});
return{ready,history,balance:()=>balance,onChange:fn=>{listeners.add(fn);return()=>listeners.delete(fn)},earn:(n,k,note)=>apply(1,n,k,note),spend:(n,k,note)=>apply(-1,n,k,note)};
})();
