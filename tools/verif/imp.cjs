/* importance : choisie sur la carte du cours (Modifier), étoiles dans le titre, tuile « Importants » */
const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,h] of [[390,844],[1280,800]]){const p=await (await b.newContext({viewport:{width:w,height:h}})).newPage();p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.dismiss());
await p.goto('http://localhost:8131/index.html');await p.waitForTimeout(500);
for(const t of ['Balzac','Zola'])await p.evaluate(async t=>{await new Promise(ok=>{const r=indexedDB.open('memovox',2);r.onsuccess=()=>{const tx=r.result.transaction('cours','readwrite');tx.objectStore('cours').put({id:t,title:t,subject:'Français',date:Date.now(),duration:6e5,mime:'audio/webm',blob:new Blob([new Uint8Array(100)]),transcript:'texte',docs:[]});tx.oncomplete=ok;};});},t);
await p.reload();await p.waitForTimeout(400);await p.click('#tab-cours');await p.waitForTimeout(400);
await p.fill('#lib-q','Zola');await p.waitForTimeout(200);await p.click('.c-line');await p.waitForTimeout(300);
await p.click('.c-more');await p.click('.cm-it:has-text("Modifier")');await p.waitForTimeout(300);
await p.click('#f-imp [data-v="2"]');if(process.env.OUT)await p.screenshot({path:process.env.OUT+'/imp-fin-'+w+'.png'});
await p.click('#fin .btn.primary');await p.waitForTimeout(400);
console.log(w,'titre',await p.textContent('#lib-h'));
await p.click('#lib-back');await p.fill('#lib-q','');await p.waitForTimeout(300);
console.log(w,'tuiles',await p.$$eval('.m-tile',x=>x.map(e=>e.innerText.replace(/\n/g,' '))));
await p.click('.m-tile:has-text("Importants")');await p.waitForTimeout(300);console.log(w,'importants',await p.$$eval('.c-line b',x=>x.map(e=>e.textContent)));
console.log(w,'débordement',await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth));}
console.log('erreurs',errs);await b.close();})();
