const {chromium}=require('playwright');const fs=require('fs');const S=__dirname+'/';
const axe=fs.readFileSync(require.resolve('axe-core/axe.min.js'),'utf8');
const BASE='http://localhost:8131/pompes/';
(async()=>{const b=await chromium.launch({args:['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream']});
const c=await b.newContext({viewport:{width:390,height:844},permissions:['camera','notifications']});const p=await c.newPage();
const errs=[],ext=new Set(),bad=[];p.on('console',m=>m.type()==='error'&&errs.push(m.text()));p.on('pageerror',e=>errs.push('PAGE '+e.message));
c.on('request',r=>{const u=new URL(r.url());if(!['localhost','127.0.0.1'].includes(u.hostname)&&!u.protocol.startsWith('data')&&!u.protocol.startsWith('blob'))ext.add(u.host)});
c.on('response',r=>{if(r.status()>=400)bad.push(r.status()+' '+r.url())});
await p.goto(BASE);await p.waitForTimeout(800);
const A=async(nom)=>{await p.addScriptTag({content:axe});const r=await p.evaluate(()=>axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21aa','best-practice']}));
  console.log('AXE',nom,r.violations.length?r.violations.map(v=>v.impact+' '+v.id+' ('+v.nodes.length+') '+v.nodes.slice(0,2).map(n=>n.target.join(' ')).join(' | ')).join('\n   '):'OK')};
await A('bienvenue');
await p.click('#goRecup');await p.waitForTimeout(500);await A('recuperation');await p.click('#dRecup [data-close]');
await p.fill('#bNom','Adrien');await p.click('#bGo');await p.waitForTimeout(600);await A('guide');await p.click('#gPasser');await p.waitForTimeout(500);await A('accueil');
await p.click('nav button[data-v=progres]');await p.waitForTimeout(1500);await A('stats');
await p.click('nav button[data-v=persos]');await p.waitForTimeout(900);await A('persos');
await p.evaluate(()=>{FILE.push('pepin');montreNouveau()});await p.waitForTimeout(900);await A('nouveau perso');await p.click('#dPerso [data-close]');
await p.click('nav button[data-v=reglages]');await p.waitForTimeout(800);await A('reglages');
await p.click('#goRelier2');await p.waitForTimeout(500);await A('ajouter un ami');await p.click('#dRelier [data-close]');
await p.click('nav button[data-v=accueil]');
// caméra réelle (faux appareil) : MediaPipe doit se charger depuis le site
await p.click('#goCam');let t0=Date.now(),cons='';while(Date.now()-t0<60000){cons=await p.textContent('#conseil');if(!/Chargement|Ouverture|Préparation/.test(cons))break;await p.waitForTimeout(500)}
console.log('CAMERA conseil =',cons,'en',((Date.now()-t0)/1000).toFixed(1),'s');await p.waitForTimeout(2500);console.log('CAMERA ensuite =',await p.textContent('#conseil'));
await p.screenshot({path:S+'v-cam.png'});await p.click('#stop');await p.waitForTimeout(800);
// mentions légales
await p.goto(BASE+'mentions-legales.html');await A('mentions');
const liens=await p.$$eval('a',a=>a.map(x=>x.href));for(const l of liens){if(l.startsWith(BASE)||l.startsWith('http://localhost')){const r=await c.request.get(l);if(r.status()!==200)bad.push('LIEN '+r.status()+' '+l)}}
console.log('LIENS externes de la page légale',liens.filter(l=>!l.includes('localhost')).join(' '));
// hors ligne
await p.goto(BASE);await p.waitForTimeout(1500);await c.setOffline(true);await p.reload();await p.waitForTimeout(800);console.log('HORS LIGNE titre =',await p.textContent('#salut'));await c.setOffline(false);
// manifeste
const m=await (await c.request.get(BASE+'manifest.webmanifest')).json();for(const i of m.icons){const r=await c.request.get(new URL(i.src,BASE).href);if(r.status()!==200)bad.push('ICONE '+i.src)}console.log('MANIFESTE',m.name,m.start_url,m.display,m.icons.length+' icônes');
console.log('HOTES EXTERNES',[...ext].join(', ')||'aucun');console.log('ERREURS HTTP',bad.join('\n')||'aucune');console.log('ERREURS CONSOLE',errs.join('\n')||'aucune');await b.close()})();
