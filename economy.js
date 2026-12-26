// ATLO wallet: an append-only ledger. The balance is the sum of the entries.
const Atlo=(()=>{
const db=new Promise((ok,no)=>{const r=indexedDB.open('atlas-economy',1);r.onupgradeneeded=()=>r.result.createObjectStore('ledger',{keyPath:'key'});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
let balance=0;const listeners=new Set(),emit=()=>listeners.forEach(fn=>{try{fn(balance)}catch(e){}}),sum=a=>a.reduce((n,x)=>n+x.amount,0);
async function history(){const d=await db;return new Promise((ok,no)=>{const q=d.transaction('ledger').objectStore('ledger').getAll();q.onsuccess=()=>ok(q.result.sort((a,b)=>b.at-a.at));q.onerror=()=>no(q.error)})}
async function apply(sign,amount,key,note){
if(!Number.isInteger(amount)||amount<=0||amount>100000)throw Error('Invalid ATLO amount');if(!key||typeof key!=='string')throw Error('A transaction key is required');
const d=await db;return new Promise((ok,no)=>{const t=d.transaction('ledger','readwrite'),s=t.objectStore('ledger'),q=s.getAll();let res;
q.onsuccess=()=>{const b=sum(q.result),v=sign*amount;if(q.result.some(x=>x.key===key))res={ok:false,reason:'duplicate',balance:b};else if(b+v<0)res={ok:false,reason:'insufficient',balance:b};else{s.add({key,amount:v,note:note||key,at:Date.now()});res={ok:true,balance:b+v}}};
t.oncomplete=()=>{balance=res.balance;emit();ok(res)};t.onerror=t.onabort=()=>no(t.error)})}
const ready=history().then(a=>{balance=sum(a);emit()});
return{ready,history,balance:()=>balance,onChange:fn=>{listeners.add(fn);return()=>listeners.delete(fn)},earn:(n,k,note)=>apply(1,n,k,note),spend:(n,k,note)=>apply(-1,n,k,note)};
})();
