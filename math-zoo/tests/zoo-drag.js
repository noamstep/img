const {chromium}=require('playwright');
const OUT=require('path').resolve(__dirname,'out')+'/';require('fs').mkdirSync(OUT,{recursive:true});
const URL='file://'+require('path').resolve(__dirname,'../index.html');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const b=await chromium.launch();const errs=[];
const p=await b.newPage({viewport:{width:1280,height:800}});p.on('pageerror',e=>errs.push('PAGEERR '+e.message));
await p.goto(URL);await sleep(800);
await p.fill('#nm','נועה');await p.click('#startb');await sleep(600);
await p.evaluate(()=>{P.coins=200;P.zoo=['lion','elephant','mouse','frog'];go('zoo')});await sleep(1200);
// freeze AI wandering for determinism
const pos=await p.evaluate(()=>{Z.actors.forEach((a,i)=>{toIdle(a);a.next=999;a.cool=999;a.x=200+i*130;a.y=390});return new Promise(r=>setTimeout(()=>{const a=Z.actors[0];const q=a.el.getBoundingClientRect();window.__g=a;r({x:q.left+q.width/2,y:q.top+q.height/2,hit:document.elementFromPoint(q.left+q.width/2,q.top+q.height/2).className})},300))});
console.log('hit',pos.hit);
await p.mouse.move(pos.x,pos.y);await p.mouse.down();await p.mouse.move(pos.x+40,pos.y-60,{steps:5});await p.mouse.move(pos.x+200,pos.y-200,{steps:12});await sleep(200);
console.log('dragging:',await p.evaluate(()=>window.__g.st+' h='+Math.round(window.__g.h)+' mood='+window.__g.rig.mood));
await p.screenshot({path:OUT+'D_drag.png',clip:{x:0,y:200,width:1000,height:500}});
await p.mouse.up();await sleep(120);console.log('released:',await p.evaluate(()=>window.__g.st+' h='+Math.round(window.__g.h)));
await sleep(1200);console.log('landed:',await p.evaluate(()=>window.__g.st+' h='+Math.round(window.__g.h)));
// drop in pond
const p2=await p.evaluate(()=>{const a=window.__g;const q=a.el.getBoundingClientRect();const hr=Z.hab.getBoundingClientRect();return {x:q.left+q.width/2,y:q.top+q.height/2,px:hr.left-Z.hab.scrollLeft+POND.cx*Z.k,py:hr.top+(POND.cy-50)*Z.k}});
await p.mouse.move(p2.x,p2.y);await p.mouse.down();await p.mouse.move(p2.px,p2.py,{steps:16});await sleep(400);
console.log('over pond:',await p.evaluate(()=>window.__g.st+' pondD='+pondD(window.__g.x,window.__g.y,0).toFixed(2)));
await p.mouse.up();
for(const ms of [250,450,900,1900]){await sleep(ms===250?250:ms-[250,450,900][[450,900,1900].indexOf(ms)]);console.log('t+'+ms,await p.evaluate(()=>window.__g.st+' pondD='+pondD(window.__g.x,window.__g.y,0).toFixed(2)));if(ms===450)await p.screenshot({path:OUT+'D_splash.png',clip:{x:300,y:200,width:980,height:500}})}
// drop next to another → encounter
await p.evaluate(()=>{Z.actors.forEach(a=>a.cool=0)});
const p3=await p.evaluate(()=>{const a=Z.actors[2],o=Z.actors[1];const q=a.el.getBoundingClientRect(),w=o.el.getBoundingClientRect();window.__m=a;return {x:q.left+q.width/2,y:q.top+q.height/2,tx:w.left-10,ty:w.top+w.height*.45}});
await p.mouse.move(p3.x,p3.y);await p.mouse.down();await p.mouse.move(p3.tx,p3.ty,{steps:12});await sleep(200);await p.mouse.up();await sleep(1500);
console.log('dropped next to friend:',await p.evaluate(()=>window.__m.st+' act='+(window.__m.act&&window.__m.act.type)));
// touch emulation tap
console.log('errors',errs);
await b.close()})();
