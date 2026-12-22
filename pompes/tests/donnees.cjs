/* Ne jamais perdre les données : plusieurs amis, sauvegarde croisée, clé de récupération, retrait/rajout, fichier, migration v2.
   Lancer : servir la racine de memoclass sur 8131, puis node donnees.cjs (contacte 0.peerjs.com pour la liaison). */
const {chromium}=require('playwright');const fs=require('fs');const OUT=__dirname+'/sorties/';fs.mkdirSync(OUT,{recursive:true});
const URL_='http://localhost:8131/pompes/';let ok=0,ko=0;const vrai=(c,t)=>{c?ok++:ko++;console.log((c?'OK  ':'ÉCHEC ')+t)};
(async()=>{
 const b=await chromium.launch({proxy:process.env.HTTPS_PROXY?{server:process.env.HTTPS_PROXY,bypass:'localhost,127.0.0.1'}:undefined,args:['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream']});
 const errs=[];
 const mk=async(nom)=>{const c=await b.newContext({viewport:{width:390,height:844},permissions:['camera'],acceptDownloads:true});const p=await c.newPage();p.on('pageerror',e=>errs.push(nom+' '+e.message));p.on('console',m=>m.type()==='error'&&errs.push(nom+' '+m.text()));p.on('dialog',d=>d.accept());await p.goto(URL_);return p};
 const debut=async(p,n)=>{await p.fill('#bNom',n);await p.click('#bGo');await p.click('#gPasser')};
 const relie=async(X,Y)=>{await X.click('#goRelier');await X.click('#creerCode');await X.waitForFunction(()=>/Donne ce code/.test(document.getElementById('relierNote').textContent),null,{timeout:30000});
   const code=await X.textContent('#codeAff');await Y.click('#goRelier');await Y.fill('#codeIn',code);await Y.click('#rejoindre');await Y.waitForFunction(()=>!document.getElementById('dRelier').open,null,{timeout:30000});await X.waitForFunction(()=>!document.getElementById('dRelier').open,null,{timeout:30000})};
 const pompes=async(p,n)=>{await p.click('#goTouch');for(let i=0;i<n;i++)await p.click('#zone',{position:{x:100,y:300}});await p.click('#fin');await p.waitForTimeout(300);await p.keyboard.press('Escape').catch(()=>{});await p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()))};
 const etat=p=>p.evaluate(()=>({nom:E.moi.nom,auj:E.moi.jours[auj()]||0,amis:Object.values(E.amis).map(a=>[a.nom,a.archive?1:0,(a.e&&a.e.jours&&a.e.jours[auj()])||0]),id:E.id,en:Object.keys(SY.co).filter(k=>SY.co[k].open).length}));
 const vide=async p=>{await p.evaluate(async()=>{localStorage.clear();await new Promise(r=>{const q=indexedDB.deleteDatabase('pompes');q.onsuccess=q.onerror=q.onblocked=r});for(const k of await caches.keys())await caches.delete(k)});await p.goto('about:blank');await p.goto(URL_)};
 const A=await mk('A'),B=await mk('B'),C=await mk('C');
 await debut(A,'Adrien');await debut(B,'Lucas');await debut(C,'Emma');
 await relie(A,B);await relie(A,C);await relie(B,C);
 await A.waitForFunction(()=>Object.keys(SY.co).filter(k=>SY.co[k].open).length===2,null,{timeout:40000});
 vrai((await etat(A)).amis.length===2,'A est relié à deux amis en même temps');
 await pompes(B,3);await pompes(C,2);await pompes(A,1);
 // B filme une séance : la vidéo part chez A
 await B.click('#goCam');await B.waitForTimeout(4000);for(let i=0;i<2;i++){await B.evaluate(()=>__pompes.plus());await B.waitForTimeout(500)}await B.click('#fin');await B.waitForTimeout(1500);await B.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));
 await A.waitForFunction(()=>idbTout().then(l=>l.some(([k,v])=>v.qui==='ami')),null,{timeout:30000,polling:1000});vrai(true,'la vidéo de B est arrivée chez A');
 await A.waitForFunction(()=>Object.values(E.amis).every(a=>a.e&&a.e.jours[auj()]>=2),null,{timeout:20000});
 await B.waitForFunction(()=>Object.values(E.amis).every(a=>a.e&&a.e.jours&&Object.keys(a.e.amis||[]).length>=0)&&Object.keys(SY.co).filter(k=>SY.co[k].open).length===2,null,{timeout:40000});const eA=await etat(A);vrai(eA.amis.find(a=>a[0]==='Lucas')[2]===5&&eA.amis.find(a=>a[0]==='Emma')[2]===2,'A garde une copie des pompes de Lucas (5) et d\u2019Emma (2)');
 vrai(await A.evaluate(()=>document.querySelectorAll('#amisChips .chip').length)===2,'accueil : choix de l\u2019ami comparé (2 puces)');
 await A.click('#amisChips .chip:nth-child(2)');vrai((await A.textContent('#nomPote'))==='Emma','accueil : la puce choisit l\u2019ami comparé');
 await A.click('nav button[data-v=progres]');await A.waitForTimeout(600);vrai(/Emma/.test(await A.textContent('#duel')),'stats : comparaison avec l\u2019ami choisi');await A.screenshot({path:OUT+'d-stats.png'});
 await A.click('nav button[data-v=accueil]');await A.screenshot({path:OUT+'d-accueil.png'});
 // B perd tout (navigateur vidé) puis récupère avec sa clé, grâce à A
 const cle=await B.evaluate(()=>cleAff());const idB=(await etat(B)).id;
 await vide(B);vrai(await B.evaluate(()=>document.getElementById('dBienvenue').open&&!E.moi.nom&&!Object.keys(E.moi.jours).length),'B : tout est vidé, écran de bienvenue');
 await B.click('#goRecup');await B.fill('#recupIn',cle);await B.click('#recupGo');await B.screenshot({path:OUT+'d-recup-attente.png'});
 await B.waitForFunction(()=>E.moi.nom==='Lucas',null,{timeout:60000});
 const eB=await etat(B);vrai(eB.id===idB&&eB.auj===5,'B récupère son identifiant et ses 5 pompes du jour via A');
 vrai(eB.amis.map(a=>a[0]).sort().join()==='Adrien,Emma','B retrouve sa liste d\u2019amis (Adrien et Emma)');
 vrai(await B.evaluate(()=>!document.querySelector('dialog[open]')),'B : fenêtres fermées, l\u2019appli reprend');
 await B.waitForFunction(()=>Object.keys(SY.co).filter(k=>SY.co[k].open).length===2,null,{timeout:60000});vrai(true,'B se reconnecte tout seul à Emma, sans code');
 await B.waitForFunction(()=>idbTout().then(l=>l.some(([k,v])=>v.qui==='moi')),null,{timeout:40000,polling:1000});vrai(true,'B récupère sa vidéo gardée par A');
 await B.click('nav button[data-v=reglages]');await B.waitForTimeout(500);await B.screenshot({path:OUT+'d-reglages.png',fullPage:true});
 // A retire Lucas puis le rajoute : tout son historique revient
 await A.click('nav button[data-v=reglages]');await A.click('#amisL [data-retire]');await A.waitForTimeout(300);
 vrai((await etat(A)).amis.filter(a=>!a[1]).length===1,'A retire Lucas (archivé, pas effacé)');
 await A.click('#retiresL [data-rajoute]');const eA2=await etat(A);vrai(eA2.amis.every(a=>!a[1])&&eA2.amis.find(a=>a[0]==='Lucas')[2]===5,'A rajoute Lucas sans code : son historique est revenu');
 // sauvegarde dans un fichier puis restauration après avoir tout vidé
 await A.click('nav button[data-v=reglages]');const [dl]=await Promise.all([A.waitForEvent('download'),A.click('#fSauve')]);const fichier=OUT+'sauvegarde.json';await dl.saveAs(fichier);
 const avant=await etat(A);await vide(A);await A.click('#goRecup');await A.setInputFiles('#fIn',fichier);await A.waitForFunction(()=>E.moi.nom==='Adrien',null,{timeout:20000});await A.waitForTimeout(800);
 const apres=await etat(A);vrai(apres.id===avant.id&&apres.auj===avant.auj&&apres.amis.length===2,'fichier : identifiant, pompes et amis restaurés');
 vrai(await A.evaluate(()=>idbTout().then(l=>l.length>=1)),'fichier : vidéos restaurées');
 // migration de l'ancien format (un seul partenaire) sans rien perdre
 const M=await b.newContext();const pm=await M.newPage();pm.on('pageerror',e=>errs.push('M '+e.message));
 await pm.addInitScript(()=>{if(!sessionStorage.getItem('x')){sessionStorage.setItem('x',1);localStorage.setItem('pompes.etat',JSON.stringify({moi:{nom:'Adrien',jours:{'2026-12-20':1,'2026-12-21':2}},pote:{nom:'Lucas',jours:{'2026-12-20':1},vu:1},debut:'2026-12-20',gage:'',heure:'18:30',id:'pompes-111',relie:'pompes-222'}));localStorage.setItem('pompes.attente','["moi:2026-12-21:5"]')}});
 await pm.goto(URL_);await pm.waitForTimeout(500);
 const mg=await pm.evaluate(()=>({a:E.amis['pompes-222'],j:E.moi.jours,v2:!!localStorage.getItem('pompes.etat.v2'),nom:document.getElementById('nomPote').textContent,guide:document.getElementById('dGuide').open}));
 vrai(mg.a&&mg.a.e.jours['2026-12-20']===1&&mg.a.att.length===1&&mg.j['2026-12-21']===2&&mg.v2&&mg.nom==='Lucas'&&!mg.guide,'migration v2 → v3 : partenaire, pompes, vidéos en attente et copie de l\u2019ancien état gardés');
 console.log('ERREURS',errs.length?errs:'aucune');console.log(ok+' réussis, '+ko+' échecs');await b.close();process.exit(ko||errs.length?1:0);
})().catch(e=>{console.error(e);process.exit(1)});
