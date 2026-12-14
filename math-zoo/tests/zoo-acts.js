const {chromium}=require('playwright');
const OUT=require('path').resolve(__dirname,'out')+'/';require('fs').mkdirSync(OUT,{recursive:true});
const URL='file://'+require('path').resolve(__dirname,'../index.html');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const b=await chromium.launch();const errs=[];
const p=await b.newPage({viewport:{width:1280,height:800}});p.on('pageerror',e=>errs.push('PAGEERR '+e.message+' '+(e.stack||'').split('\n')[1]));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto(URL);await sleep(800);
await p.fill('#nm','נועה');await p.click('#startb');await sleep(600);
await p.evaluate(()=>{P.coins=200;P.zoo=[...ZOO_ORDER];go('zoo')});await sleep(1500);
await p.screenshot({path:OUT+'Z_zoo16.png'});
// fps with 16 animals
const fps=await p.evaluate(()=>new Promise(res=>{let n=0;const t0=performance.now();function f(){n++;if(performance.now()-t0<2000)requestAnimationFrame(f);else res(Math.round(n/2))}requestAnimationFrame(f)}));
console.log('fps (16 animals, headless)',fps);
// each act type
for(const type of ['hug','highfive','dance','tag','leap','chat','ride','boop']){
  const ok=await p.evaluate(type=>{const A=Z.actors.filter(a=>!a.act&&a.st!=='drag'&&a.st!=='fall');const a=A[0],b=A[1];a.x=420;a.y=380;b.x=500;b.y=382;a.h=b.h=0;Z.lastAct='';const orig=window.pick;window.__t=type;
    // force type
    const act={type,a,b,t:0,ev:{},u:(a.wu+b.wu)/2}; if(type==='ride'){act.r=a.size<=b.size?a:b;act.c=act.r===a?b:a;}
    [a,b].forEach(q=>{q.act=act;q.st='act';q.onArrive=null;q.rig.run=false;q.rig.xt={};q.rig.xrot=0;q.rig.play('ext');q.moodT=0;});a.dir=1;b.dir=-1;window.__act=act;return true},type);
  await p.evaluate(()=>{document.querySelector('#hab').scrollLeft=0});
  const tshot={hug:1200,highfive:700,dance:2300,tag:2200,leap:900,chat:1500,ride:2300,boop:650}[type];
  await sleep(tshot);await p.screenshot({path:OUT+`Z_act_${type}.png`,clip:{x:0,y:230,width:1000,height:480}});
  let done=false;for(let i=0;i<40&&!done;i++){await sleep(200);done=await p.evaluate(()=>!window.__act.a.act)}
  console.log(type, done?'finished':'DID NOT FINISH');
}
// drink
await p.evaluate(()=>{const a=Z.actors.find(a=>a.st==='idle'||a.st==='walk');a.x=POND.cx-POND.rx-40;a.y=350;goDrink(a);window.__d=a});
await sleep(2600);await p.screenshot({path:OUT+'Z_drink.png',clip:{x:300,y:230,width:980,height:480}});
console.log('drink state',await p.evaluate(()=>window.__d.st));
// drag with mouse: pick an actor on screen
const pos=await p.evaluate(()=>{const a=Z.actors.find(a=>a.st==='idle'&&!a.rig.skip);const r=a.el.getBoundingClientRect();window.__g=a;return {x:r.left+r.width/2,y:r.top+r.height/2}});
await p.mouse.move(pos.x,pos.y);await p.mouse.down();await p.mouse.move(pos.x+60,pos.y-80,{steps:6});await p.mouse.move(pos.x+220,pos.y-170,{steps:10});await sleep(150);
console.log('dragging state',await p.evaluate(()=>window.__g.st));
await p.screenshot({path:OUT+'Z_drag.png',clip:{x:0,y:230,width:1280,height:480}});
await p.mouse.up();await sleep(1500);console.log('after drop',await p.evaluate(()=>window.__g.st+' h='+window.__g.h));
// drop into pond
const pos2=await p.evaluate(()=>{const a=window.__g;const r=a.el.getBoundingClientRect();const hr=Z.hab.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2,px:hr.left-Z.hab.scrollLeft+POND.cx*Z.k,py:hr.top+(POND.cy-40)*Z.k}});
await p.mouse.move(pos2.x,pos2.y);await p.mouse.down();await p.mouse.move(pos2.px,pos2.py,{steps:14});await sleep(250);await p.mouse.up();await sleep(380);
await p.screenshot({path:OUT+'Z_splash.png',clip:{x:0,y:230,width:1280,height:480}});await sleep(1800);
console.log('after pond drop',await p.evaluate(()=>window.__g.st+' inPond='+(pondD(window.__g.x,window.__g.y,0)<1)));
// ball throw
const bp=await p.evaluate(()=>{const r=Z.ball.el.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}});
await p.mouse.move(bp.x,bp.y);await p.mouse.down();await p.mouse.move(bp.x+150,bp.y-120,{steps:5});await p.mouse.up();await sleep(600);
console.log('ball',await p.evaluate(()=>JSON.stringify({x:Math.round(Z.ball.x),h:Math.round(Z.ball.h),vx:Math.round(Z.ball.vx)})));
await sleep(5000);console.log('ball later',await p.evaluate(()=>JSON.stringify({x:Math.round(Z.ball.x),h:Math.round(Z.ball.h),chaser:Z.ball.chaser&&Z.ball.chaser.z})));
// let it run and count natural interactions
await p.evaluate(()=>{window.__n={};const o=startAct;window.startAct=function(a,b){o(a,b);window.__n[a.act.type]=(window.__n[a.act.type]||0)+1}});
await sleep(25000);
console.log('natural encounters in 25s',await p.evaluate(()=>JSON.stringify(window.__n)),'states',await p.evaluate(()=>JSON.stringify(Z.actors.reduce((m,a)=>(m[a.st]=(m[a.st]||0)+1,m),{}))));
await p.screenshot({path:OUT+'Z_after.png'});
console.log('errors',errs.slice(0,10));
await b.close()})();
