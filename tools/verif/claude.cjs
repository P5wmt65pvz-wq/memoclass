/* Fiches avec Claude : carte « Faire mes fiches » sur Mes cours, ouverture de claude.ai avec le texte, cours marqués envoyés */
const {chromium}=require('/opt/node22/lib/node_modules/playwright');
const OUT=process.env.OUT||'.';
(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,h] of [[390,844],[1280,800]]){
const ctx=await b.newContext({viewport:{width:w,height:h}});
const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
await ctx.route('https://claude.ai/**',r=>r.fulfill({status:200,contentType:'text/html',body:'<title>claude</title>ok'}));
await p.goto('http://localhost:8131/index.html');await p.waitForTimeout(600);
const mk=(id,title,subject,t,fiche)=>p.evaluate(async a=>{const [id,title,subject,t,fiche]=a;await new Promise(ok=>{const r=indexedDB.open('memovox',2);r.onsuccess=()=>{const tx=r.result.transaction('cours','readwrite');tx.objectStore('cours').put({id,title,subject,chap:'',imp:0,hq:true,date:Date.now()-Number(id)*864e5,duration:3e6,mime:'audio/webm',blob:new Blob([new Uint8Array(2000)],{type:'audio/webm'}),transcript:t,docs:[],fiche});tx.oncomplete=ok;};});},[id,title,subject,t,fiche]);
await mk('1','Balzac, Le Père Goriot','Français','Balzac publie le roman en 1835. Rastignac arrive à Paris.',0);
await mk('2','Les fonctions','Mathématiques','Une fonction associe un nombre à un autre.',0);
await mk('3','Déjà envoyé','Histoire','Texte déjà envoyé.',Date.now());
await mk('4','Sans texte','Histoire','',0);
await p.reload();await p.waitForTimeout(500);await p.click('#tab-cours');await p.waitForTimeout(800);
console.log(w,'carte',(await p.textContent('.fc')).replace(/\s+/g,' '));
await p.screenshot({path:OUT+'/claude-'+w+'.png'});
const [pop]=await Promise.all([ctx.waitForEvent('page'),p.click('.fc .btn.primary')]);
const u=new URL(pop.url()),q=u.searchParams.get('q')||'';
console.log(w,'ouvre',u.host+u.pathname,'texte',q.length,'car.','Goriot',q.includes('Goriot'),'fonctions',q.includes('associe'),'déjà envoyé exclu',!q.includes('déjà envoyé'));
await pop.close();await p.waitForTimeout(500);
console.log(w,'carte après envoi',await p.$$eval('.fc',x=>x.length),'toast',await p.textContent('#toast'));
await p.click('.c-resume');await p.waitForTimeout(400);
const [pop2]=await Promise.all([ctx.waitForEvent('page'),p.click('.c-acts .btn:has-text("Faire ma fiche")')]);
console.log(w,'fiche d’un cours',new URL(pop2.url()).searchParams.get('q').slice(0,40));await pop2.close();
console.log(w,'débordement',await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth));
await ctx.close();}
console.log('erreurs',errs);await b.close();})();
