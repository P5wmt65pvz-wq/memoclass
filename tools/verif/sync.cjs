/* deux appareils (deux profils séparés) : relier par code, recopier les cours dans les deux sens, suppression propagée */
const {chromium}=require('/opt/node22/lib/node_modules/playwright');
const P=process.env.HTTPS_PROXY||process.env.https_proxy;
(async()=>{const b=await chromium.launch({args:['--disable-features=WebRtcHideLocalIpsWithMdns'],proxy:P?{server:P,bypass:'localhost,127.0.0.1'}:undefined});
const errs=[];
const dev=async n=>{const x=await b.newContext({viewport:{width:390,height:844},ignoreHTTPSErrors:true});const p=await x.newPage();p.on('pageerror',e=>errs.push(n+': '+e.message));p.on('dialog',d=>d.dismiss());
 await p.goto('http://localhost:8131/index.html?faible=1');await p.waitForTimeout(500);return p;};
const mk=(p,title,size)=>p.evaluate(async([t,s])=>{const bl=new Blob([new Uint8Array(s).map((_,i)=>i%251)],{type:'audio/webm'});await new Promise(ok=>{const r=indexedDB.open('memovox',2);r.onsuccess=()=>{const tx=r.result.transaction('cours','readwrite');tx.objectStore('cours').put({id:String(Date.now()+Math.random()),title:t,subject:'Français',date:Date.now(),duration:600000,mime:'audio/webm',blob:bl,transcript:'texte '+t,docs:[{name:'doc.pdf',blob:new Blob(['%PDF'],{type:'application/pdf'})}]});tx.oncomplete=ok;};});},[title,size]);
const list=p=>p.evaluate(()=>new Promise(ok=>{const r=indexedDB.open('memovox',2);r.onsuccess=()=>{const q=r.result.transaction('cours').objectStore('cours').getAll();q.onsuccess=()=>ok(q.result.map(c=>c.title+':'+c.blob.size+':'+(c.docs[0]&&c.docs[0].blob.size)).sort());};}));
const A=await dev('A'),B=await dev('B');
await mk(A,'Balzac',30*1024*1024);await mk(B,'Zola',300000);
for(const p of [A,B]){await p.reload();await p.waitForTimeout(400);await p.click('#tab-cours');await p.waitForTimeout(300);await p.click('#sync-btn');}
await A.click('#sy-show');await A.waitForSelector('#sy-code:not([hidden])',{timeout:20000});
const code=(await A.textContent('#sy-num')).replace(/\D/g,'');console.log('code',code);
await A.screenshot({path:process.env.OUT+'/sync-a.png'});
await B.fill('#sy-in',code);await B.click('#sy-go');
const t0=Date.now();
for(let i=0;i<120;i++){await A.waitForTimeout(1000);const a=await list(A),bb=await list(B);if(a.length==2&&bb.length==2){console.log('A',a,'B',bb,'en',(Date.now()-t0)/1000,'s');break;}if(i%10==0)console.log('…',await B.textContent('#sy-st'));}
await B.screenshot({path:process.env.OUT+'/sync-b.png'});
console.log('statut A',await A.textContent('#sy-st'));
/* suppression sur A, puis reconnexion automatique après rechargement des deux */
await A.click('#sync button[value=close]');await A.click('.course:has-text("Zola") .c-row').catch(()=>{});
await A.evaluate(()=>{});
const z=A.locator('.course',{hasText:'Zola'});if(!(await z.getAttribute('class')).includes('open'))await z.locator('.c-row').click();
await z.locator('.btn.danger').click();await z.locator('.btn.danger').click();await A.waitForTimeout(500);
await A.reload();await B.reload();
for(let i=0;i<30;i++){await A.waitForTimeout(1000);const bb=await list(B);if(bb.length==1){console.log('suppression propagée, B',bb,'relié auto ✓');break;}if(i==29)console.log('B toujours',bb);}
console.log('erreurs',errs);await b.close();})();
