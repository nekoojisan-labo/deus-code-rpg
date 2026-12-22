const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('fs');

const out=process.argv[2]||'docs/verification'; fs.mkdirSync(out,{recursive:true});
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',});
 try{
 const p=await b.newPage({viewport:{width:1280,height:800},hasTouch:true,isMobile:true});
 p.on('pageerror',e=>console.error('ERROR',e.message));
 await p.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:8234/')?r.continue():r.abort());
 await p.goto('http://127.0.0.1:8234/',{waitUntil:'domcontentloaded'});
 await p.evaluate(()=>{startGame();if(storyEventSystem.isEventPlaying)storyEventSystem.endEvent()});
 await p.waitForTimeout(1300); await p.evaluate(()=>storyEventSystem.endEvent()); await p.waitForTimeout(350);
await p.evaluate(()=>{hideObjectiveBanner(true);const bs=battleSystem;bs.startBattle(['watcher','cerberus','dustGolem'].map(id=>({...bs.enemyDatabase[id],id})))});
await p.waitForSelector('#gameMessageBody .command-item');
for(const [width,height] of [[320,568],[390,844],[844,390]]){
 await p.setViewportSize({width,height});await p.waitForTimeout(250);
 console.log(width,await p.evaluate(()=>{const body=gameMessageBody.getBoundingClientRect();const items=Array.from(gameMessageBody.querySelectorAll('.command-item'));return [body.height,items.map(i=>[i.textContent,Math.round(i.getBoundingClientRect().bottom-body.bottom)])]}));
 assert(await p.evaluate(()=>{
 const box=gameMessageBody.getBoundingClientRect();
 const screen=battleScreen.getBoundingClientRect();
 const names=Array.from(document.querySelectorAll('.enemy-plate'),n=>n.getBoundingClientRect());
 return Array.from(gameMessageBody.querySelectorAll('.command-item')).every(i=>i.getBoundingClientRect().bottom<=box.bottom+1)
   && names.every((r,i)=>r.top>=screen.top && r.bottom<battlePartyStatus.getBoundingClientRect().top && (!i || r.left>names[i-1].right))
   && document.querySelector('.battle-party-card').getBoundingClientRect().bottom<=screen.bottom;
 }),String(width));
 await p.screenshot({path:out+'/battle-'+width+'.png'})
}
}finally{await b.close()}})()
