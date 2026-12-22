/* Fluidité : processeur ralenti ×4, 1366×768 puis 390 px ; aucune image ne doit dépasser 50 ms. */
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();let pire=0;
for(const [w,h] of [[1366,768],[390,844]]){const c=await b.newContext({viewport:{width:w,height:h}});const p=await c.newPage();
 await p.addInitScript(()=>{const iso=d=>{d.setMinutes(d.getMinutes()-d.getTimezoneOffset());return d.toISOString().slice(0,10)};const deb=new Date();deb.setDate(deb.getDate()-20);const J={},P={};
  for(let i=0;i<21;i++){const d=new Date(deb);d.setDate(d.getDate()+i);J[iso(d)]=i+1;P[iso(d)]=i+1}
  if(!localStorage.getItem('pompes.etat'))localStorage.setItem('pompes.etat',JSON.stringify({v:3,moi:{nom:'Adrien',jours:J,persos:{braise:1,pepin:1}},amis:{'pompes-9':{id:'pompes-9',nom:'Lucas',e:{nom:'Lucas',jours:P,debut:iso(deb)},ajoute:1,archive:0,att:[]}},debut:iso(deb),gage:'',heure:'18:30',guideVu:1,id:'pompes-1'}))});
 await p.goto('http://localhost:8131/pompes/');await p.waitForTimeout(1500);
 const cdp=await c.newCDPSession(p);await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
 await p.evaluate(()=>{window.__f=[];let t0=performance.now();const f=t=>{__f.push(t-t0);t0=t;requestAnimationFrame(f)};requestAnimationFrame(f)});
 await p.waitForTimeout(3000);for(const v of ['progres','persos','reglages','accueil']){await p.click('nav button[data-v='+v+']');await p.waitForTimeout(1600)}
 await p.mouse.wheel(0,600);await p.waitForTimeout(800);
 const f=await p.evaluate(()=>__f.slice(3));const lents=f.filter(x=>x>50.5); // 50,0 ms = 3 images d’écran : arrondi du chronomètre tolérépire=Math.max(pire,...f);
 console.log(w+'px : '+f.length+' images, '+lents.length+' au-delà de 50 ms, pire '+Math.round(Math.max(...f))+' ms, médiane '+Math.round(f.sort((a,b)=>a-b)[f.length>>1])+' ms');await c.close()}
await b.close()})();
