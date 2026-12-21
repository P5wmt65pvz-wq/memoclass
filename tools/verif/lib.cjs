/* Mes cours rangé comme un classeur : matières (doublons fusionnés), chapitres, cours ouvert sur son texte, menu ⋯, ranger, recherche */
const {chromium}=require('/opt/node22/lib/node_modules/playwright');
const OUT=process.env.OUT||'.';
(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,h] of [[390,844],[1280,800]]){
const p=await (await b.newContext({viewport:{width:w,height:h}})).newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));p.on('dialog',d=>d.dismiss());
let dl=0;p.on('download',()=>dl++);
await p.goto('http://localhost:8131/index.html');await p.waitForTimeout(600);
const long='Aujourd’hui on commence le Père Goriot. Balzac publie le roman en 1835. Rastignac arrive à Paris pour faire son droit. Il découvre la pension Vauquer. Le père Goriot a tout donné à ses filles. Le roman réaliste décrit la société. Retenez la scène finale au Père-Lachaise.';
const mk=(id,title,subj,chap,imp,hq,t)=>p.evaluate(async a=>{const [id,title,subject,chap,imp,hq,t]=a;await new Promise(ok=>{const r=indexedDB.open('memovox',2);r.onsuccess=()=>{const tx=r.result.transaction('cours','readwrite');tx.objectStore('cours').put({id,title,subject,chap,imp,hq,date:Date.now()-Number(id)*864e5,duration:3e6,mime:'audio/webm',blob:new Blob([new Uint8Array(2000)],{type:'audio/webm'}),transcript:t,docs:[]});tx.oncomplete=ok;};});},[id,title,subj,chap,imp,hq,t]);
await mk('1','Balzac, Le Père Goriot','Français','Le roman réaliste',2,true,long);
await mk('2','Baudelaire, Spleen','français','La poésie',0,true,'Le spleen est un ennui profond.');
await mk('3','Dérivée d’un produit','maths','',0,false,'La dérivée de u fois v.');
await mk('4','Les fonctions','Mathématiques','Analyse',1,true,'Une fonction associe un nombre.');
await mk('5','Audio importé','', '',0,false,'');
await p.reload();await p.waitForTimeout(500);await p.click('#tab-cours');await p.waitForTimeout(800);
console.log(w,'matières',await p.$$eval('.m-tile',x=>x.map(e=>e.innerText.replace(/\n/g,' '))));
console.log(w,'reprendre',await p.textContent('.c-resume b'));
await p.screenshot({path:OUT+'/r-home-'+w+'.png'});
await p.click('.m-tile:has-text("Français")');await p.waitForTimeout(300);
console.log(w,'chapitres',await p.$$eval('.grp',x=>x.map(e=>e.innerText.replace(/\n/g,' '))));
await p.screenshot({path:OUT+'/r-mat-'+w+'.png'});
await p.click('.c-line:has-text("Goriot")');await p.waitForTimeout(400);
console.log(w,'cours',await p.textContent('#lib-h'),'paragraphes',await p.$$eval('.c-txt p',x=>x.length),'boutons',await p.$$eval('.c-acts .btn',x=>x.map(e=>e.textContent)));
await p.screenshot({path:OUT+'/r-cours-'+w+'.png'});
await p.mouse.wheel(0,2000);await p.waitForTimeout(300);const pb=await p.$eval('.c-player',e=>e.getBoundingClientRect().bottom);console.log(w,'lecteur en bas',Math.round(pb),'/',h);
await p.click('.c-more');await p.waitForTimeout(300);console.log(w,'menu',await p.$$eval('.cm-it',x=>x.map(e=>e.textContent)));
await p.screenshot({path:OUT+'/r-menu-'+w+'.png'});
await p.click('.cm-it:has-text("Ranger ailleurs")');await p.waitForTimeout(300);
await p.fill('#rg-new-h','Le naturalisme');await p.click('#rg-ok');await p.waitForTimeout(400);
console.log(w,'après rangement',await p.textContent('.c-crumb'));
await p.click('#lib-back');await p.waitForTimeout(300);console.log(w,'retour',await p.textContent('#lib-h'),await p.$$eval('.grp',x=>x.map(e=>e.innerText.replace(/\n/g,' '))));
await p.click('#lib-back');await p.fill('#lib-q','pension');await p.waitForTimeout(300);
console.log(w,'recherche',await p.$$eval('.c-line',x=>x.map(e=>e.innerText.replace(/\n/g,' | '))));
await p.screenshot({path:OUT+'/r-search-'+w+'.png'});
await p.click('.c-line');await p.waitForTimeout(500);console.log(w,'surligné',await p.$$eval('.c-txt mark',x=>x.map(e=>e.textContent)));
await p.click('#lib-back');await p.fill('#lib-q','');await p.waitForTimeout(300);
console.log(w,'débordement',await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),'téléchargements auto',dl);}
console.log('erreurs',errs);await b.close();})();
