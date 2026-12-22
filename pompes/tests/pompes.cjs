const {chromium}=require('playwright');
const OUT=''+__dirname+'/sorties/';
(async()=>{
 const b=await chromium.launch({proxy:{server:process.env.HTTPS_PROXY,bypass:'localhost,127.0.0.1'},args:['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream']});
 const mk=async(w,h)=>{const c=await b.newContext({viewport:{width:w,height:h},permissions:['camera']});const p=await c.newPage();const errs=[];p.on('console',m=>m.type()==='error'&&errs.push(m.text()));p.on('pageerror',e=>errs.push('PAGE '+e.message));await p.goto('http://localhost:8131/pompes/');return {p,errs}};
 const A=await mk(390,844),B=await mk(390,844);
 for(const [X,n] of [[A,'Adrien'],[B,'Lucas']]){await X.p.fill('#bNom',n);await X.p.click('#bGo');await X.p.click('#gPasser');}
 await A.p.screenshot({path:OUT+'pp-accueil.png'});
 // comptage synthétique
 const r=await A.p.evaluate(()=>{const P=window.__pompes;P.reset();const pt=(x,y)=>({x,y,visibility:.99});
   const pose=a=>{const L=Array.from({length:33},()=>pt(.5,.5));const sh=pt(.6,.5),hip=pt(.3,.55);const el=pt(.6+.12*Math.cos(Math.PI/2),.5+.12);
     // coude sous l'épaule, poignet placé pour former l'angle a
     const ang=a*Math.PI/180;const wr=pt(el.x+.12*Math.sin(ang),el.y-.12*Math.cos(ang));L[11]=sh;L[13]=el;L[15]=wr;L[23]=hip;L[12]=pt(.6,.5);L[12].visibility=.1;L[14]=pt(0,0);L[14].visibility=.1;L[16]=pt(0,0);L[16].visibility=.1;return L};
   const out=[];for(let k=0;k<3;k++){for(const a of [170,170,80,80,80,170,170,170])out.push(P.analyse(pose(a)).n)}return {fin:out.at(-1),ang:P.angle(pt(0,0),pt(1,0),pt(1,1))}});
 console.log('comptage',JSON.stringify(r));
 // appairage
 await A.p.click('#goRelier');await A.p.click('#creerCode');await A.p.waitForFunction(()=>/Donne ce code/.test(document.getElementById('relierNote').textContent),null,{timeout:20000});
 const code=await A.p.textContent('#codeAff');await B.p.click('#goRelier');await B.p.fill('#codeIn',code);await B.p.click('#rejoindre');
 await B.p.waitForFunction(()=>document.getElementById('etatPote').classList.contains('on'),null,{timeout:30000});
 await A.p.waitForFunction(()=>/Lucas/.test(document.getElementById('nomPote').textContent),null,{timeout:30000});
 // séance au nez sur B, A voit le direct
 await B.p.click('#goTouch');for(let i=0;i<3;i++)await B.p.click('#zone',{position:{x:100,y:300}});
 await A.p.waitForFunction(()=>document.getElementById('jPote').classList.contains('direct'),null,{timeout:10000});
 console.log('direct chez A :',await A.p.textContent('#cPote'));
 await A.p.screenshot({path:OUT+'pp-direct.png'});await B.p.screenshot({path:OUT+'pp-seance.png'});
 await B.p.click('#fin');await A.p.waitForTimeout(1500);await A.p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));console.log('après fin chez A :',await A.p.textContent('#cPote'),await A.p.textContent('#ePote'));
 // caméra
 await A.p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));await A.p.click('#goCam');await A.p.waitForTimeout(9000);for(let i=0;i<4;i++){await A.p.evaluate(()=>__pompes.plus());await A.p.waitForTimeout(700)}console.log('conseil caméra :',await A.p.textContent('#conseil'));await A.p.screenshot({path:OUT+'pp-cam.png'});await A.p.click('#fin');await A.p.waitForTimeout(2500);console.log('fenêtre vidéo',await A.p.evaluate(()=>document.getElementById('dVideo').open));await A.p.screenshot({path:OUT+'pp-video.png'});const vb=await A.p.evaluate(async()=>{const r=await fetch(document.getElementById('vApercu').src);const b=await r.blob();const a=new Uint8Array(await b.arrayBuffer());let s='';for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode.apply(null,a.subarray(i,i+8192));return [b.type,btoa(s)]});require('fs').writeFileSync(OUT+'rec.'+(vb[0].includes('mp4')?'mp4':'webm'),Buffer.from(vb[1],'base64'));console.log('type',vb[0]);await A.p.click('#dVideo [data-close]');
 // progrès + réglages + bureau
 await A.p.click('nav button[data-v=progres]');await A.p.waitForTimeout(500);await A.p.screenshot({path:OUT+'pp-progres.png',fullPage:true});
 await A.p.click('nav button[data-v=reglages]');await A.p.click('#goInstall');await A.p.waitForTimeout(400);await A.p.screenshot({path:OUT+'pp-install.png'});
 const D=await mk(1280,800);await D.p.fill('#bNom','Test');await D.p.click('#bGo');await D.p.click('#gPasser');await D.p.waitForTimeout(600);await D.p.screenshot({path:OUT+'pp-bureau.png'});
 const ov=await A.p.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
 console.log('débordement',ov,'erreurs A',A.errs,'B',B.errs,'D',D.errs);
 await b.close();
})().catch(e=>{console.error(e);process.exit(1)});
