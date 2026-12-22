const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('fs');

const out=process.argv[2]||'docs/verification'; fs.mkdirSync(out,{recursive:true});
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',});
 try{
 const p=await b.newPage({viewport:{width:1280,height:800},hasTouch:false});
 p.on('pageerror',e=>console.error('ERROR',e.message));
 await p.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:8234/')?r.continue():r.abort());
 await p.goto('http://127.0.0.1:8234/',{waitUntil:'domcontentloaded'});
 await p.evaluate(()=>{startGame();if(storyEventSystem.isEventPlaying)storyEventSystem.endEvent()});
 await p.waitForFunction(()=>storyEventSystem.isEventPlaying); await p.evaluate(()=>storyEventSystem.endEvent()); await p.waitForTimeout(350);
await p.evaluate(()=>{
 hideObjectiveBanner(true); battleSystem.encounterThreshold=100000;
 Object.assign(storyFlags,{rikuJoined:true,yamiJoined:true});
 mapSystem.currentMap='black_market_entrance';
 Object.assign(player,{x:1000,y:345});
 window.framesSeen={}; window.recorded=[];
 const draw=ctx.drawImage;
 ctx.drawImage=function(image,x,...args){
   const match=image.src?.match(/animations\/kaito_(\w+)\.png/);
   if(match) (framesSeen[match[1]]??=new Set()).add(x/72);
   return draw.call(this,image,x,...args);
 };
});
await p.waitForTimeout(600);
await p.evaluate(()=>{
 const capture=document.createElement('canvas');
 capture.width=320;capture.height=180;
 const c=capture.getContext('2d');
 let last=-100;
 window.keep=true;
 requestAnimationFrame(function shot(t){
   if(!keep)return;
   if(t-last >= (player.isMoving ? 60 : 300)){
    const pos=mapSystem.worldToScreenPoint(player.x,player.y);
    c.drawImage(canvas,Math.min(480,Math.max(0,pos.x-160)),Math.min(270,Math.max(0,pos.y-115)),320,180,0,0,320,180);
    recorded.push([t,capture.toDataURL('image/png').split(',')[1]]);
    last=t;
   }
   requestAnimationFrame(shot)
 })
});
await p.waitForTimeout(380);
await p.keyboard.down('ArrowLeft');
await p.waitForFunction(()=>player.x<=635,null,{timeout:10000});
await p.keyboard.up('ArrowLeft');
await p.waitForTimeout(3300);
await p.keyboard.down('ArrowRight');
await p.waitForFunction(()=>player.x>=948,null,{timeout:10000});
await p.keyboard.up('ArrowRight');
await p.waitForTimeout(3200);
const recorded=await p.evaluate(()=>{keep=false;return recorded});
const sharp=require('sharp');
const images=[],delay=[];
for(const [i,[t,image]] of recorded.entries()){
 images.push(await sharp(Buffer.from(image,'base64')).resize(480,270,{kernel:'nearest'}).removeAlpha().raw().toBuffer());
 delay.push(Math.round(i+1===recorded.length?150:recorded[i+1][0]-t));
}
await sharp(Buffer.concat(images),{raw:{width:480,height:270*images.length,channels:3,pageHeight:270}}).gif({delay,loop:0,effort:1,dither:0}).toFile(out+'/field-walk.gif');
console.log('recorded',images.length);
await p.evaluate(()=>{mapSystem.currentMap='shinjuku_center_plaza';Object.assign(player,{x:625,y:420})});
for(const [key,y,cmp] of [['Down',577,1],['Up',435,-1]]){
 await p.keyboard.down('Arrow'+key);
 await p.waitForFunction(([y,k])=>k*player.y>=k*y,[y,cmp],{timeout:8000});
 await p.keyboard.up('Arrow'+key);
 await p.waitForTimeout(3200)
}
const seen=await p.evaluate(()=>Object.fromEntries(Object.entries(framesSeen).map(([k,s])=>[k,[...s]])));
console.log(seen);
for(const d of ['left','right','down','up'])for(const m of ['walk','idle'])assert.equal(seen[d+'_'+m].length,8);
await p.evaluate(()=>battleSystem.startBattle({...battleSystem.enemyDatabase.watcher,id:'watcher'}));
await p.waitForSelector('#gameMessageBody .command-item',{timeout:6000});
await p.locator('.game-container').screenshot({path:out+'/battle-after.png'});
for(const id of ['shinjuku_center_plaza','subway_concourse_a','shrine_inner','biodome_gate','tokyo_gov_floor2','deep_tunnel']){
 const key=await p.evaluate(async id=>{
    mapSystem.currentMap=id;
    const bs=battleSystem;
    bs.setBattleBackground();
    await battleBgImage.decode();
    bs.enemies=['watcher','cerberus','dustGolem'].map(id=>({...bs.enemyDatabase[id],id,currentHp:50}));bs.renderEnemyGroup();
    return battleBgImage.src.split('/').pop()
 },id);
 await p.waitForTimeout(180);
 await p.locator('#battleScreen').screenshot({path:out+'/'+key.replace('.webp','.jpg')});
}

await p.route('**/assets/battle/scenes/*',r=>r.abort());
await p.route('**/assets/characters/animations/*.png',r=>r.abort());
await p.reload({waitUntil:'domcontentloaded'});
await p.evaluate(()=>startGame());
await p.waitForFunction(()=>playerSpriteLoaded && playerIdleSprite.complete);
assert.equal(await p.evaluate(()=>mapSystem.selectCharacterFrame(playerSprite,playerIdleSprite,'down',true,0,0).image===playerSprite),true);
await p.evaluate(()=>{mapSystem.currentMap='shrine_inner';battleSystem.setBattleBackground()});
await p.waitForFunction(()=>battleBgImage.currentSrc.includes('battle/bg_shrine.webp')&&battleBgImage.naturalWidth>0);
console.log('fallback verified');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
