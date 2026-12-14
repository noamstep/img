const {chromium}=require('playwright');
const OUT=require('path').resolve(__dirname,'out')+'/';require('fs').mkdirSync(OUT,{recursive:true});
const URL='file://'+require('path').resolve(__dirname,'../index.html');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:420,height:880}});
await p.goto(URL);await sleep(500);
await p.fill('#nm','בדיקה');await p.click('#startb');await sleep(500);
// s2: plain fill questions
await p.evaluate(()=>{P.seen.s2=1;P.rounds.s2=3;startRound('s2')});await sleep(400);
const log=[];
const coins=()=>p.evaluate(()=>P.coins);
const type=async s=>{for(const ch of String(s))await p.evaluate(k=>padKey(k),ch)};
for(let q=0;q<4;q++){
  const ans=await p.evaluate(()=>RT.q.parts[0].ans[0]);const again=await p.evaluate(()=>!!RT.q.again);const c0=await coins();
  const mode=['clean','wrong-then-right','followup-clean','hint-then-right'][q];
  if(mode==='wrong-then-right'){await type(ans+10);await p.evaluate(()=>padKey('ok'));await sleep(1000);}
  if(mode==='hint-then-right'){await p.click('#hintb');await sleep(200);}
  await type(ans);await p.evaluate(()=>padKey('ok'));await sleep(1500);
  log.push(`${mode}${again?' (again)':''}: +${await coins()-c0}`);
  await p.evaluate(()=>RT.waitNext&&RT.waitNext());await sleep(300);
}
console.log(log.join('\n'));await b.close()})();
