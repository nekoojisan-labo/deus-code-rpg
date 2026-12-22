const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('fs');
const mode=process.argv[2]||'finalmaps';
const out=mode; fs.mkdirSync(out,{recursive:true});
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',});
 try{
 const p=await b.newPage({viewport:{width:1280,height:800},hasTouch:false});
 p.on('pageerror',e=>console.error('ERROR',e.message));
 await p.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:8234/')?r.continue():r.abort());
 await p.goto('http://127.0.0.1:8234/',{waitUntil:'domcontentloaded'});
 await p.evaluate(()=>{startGame();if(storyEventSystem.isEventPlaying)storyEventSystem.endEvent()});
 await p.waitForTimeout(1300); await p.evaluate(()=>storyEventSystem.endEvent()); await p.waitForTimeout(350);
const report=[];
await p.evaluate(async()=>{
  hideObjectiveBanner(true);
  const m=mapSystem;
  for(const [id,map] of Object.entries(m.maps)){
    for(const e of map.exits)if(e.requiredFlag)storyFlags[e.requiredFlag]=true;
    m.loadMapImage(id);m.preloadSpriteImages(id);m.preloadObjectImages(id);
  }
  await Promise.all([m.mapImages,m.spriteImages,m.objectImages].flatMap(dict=>Object.values(dict).map(i=>i.decode().catch(()=>null))));
});
for(const map of await p.evaluate(()=>Object.keys(mapSystem.maps))){
 const views=await p.evaluate(id=>{
    const m=mapSystem;m.currentMap=id;
    const map=m.maps[id];
    return map.exits.map(e=>{
      const back=m.maps[e.to].exits.find(r=>r.to===id);
      m.previousMap=e.to;
      const spawn=m.getSpawnPoint(back,canvas);
      Object.assign(player,spawn,{isMoving:false});
      m.updateCamera(player.x,player.y,canvas);
      ctx.clearRect(0,0,800,450);
      m.drawCurrentMap(ctx,canvas);
      if(m.isCurrentObjectLayerMap())m.drawWorldEntities(ctx,player,storyFlags,drawPlayer);
      else{m.drawNPCs(ctx,storyFlags);drawPlayer()}
      const boxes=[];
      const rect=ctx.fillRect;
      ctx.fillRect=function(x,y,w,h){boxes.push([x,y,w,h]);rect.call(this,x,y,w,h)};
      m.drawExitGuides(ctx,canvas,player);
      ctx.fillRect=rect;
      return {map:id,to:e.to,dir:e.requireFacing||e.direction,gate:e.requiredFlag,spawn,boxes,pos:m.worldToScreenPoint(player.x,player.y),image:canvas.toDataURL('image/jpeg',0.9).split(',')[1]};
    })
 },map);
 for(const {image,...v} of views){
  const file=String(report.length).padStart(2,'0')+'.jpg';
  fs.writeFileSync(out+'/'+file,Buffer.from(image,'base64'));
  const {pos,boxes}=v;
  const hit=boxes.some(([x,y,w,h])=>x<pos.x+18&&x+w>pos.x-18&&y<pos.y&&y+h>pos.y-55);
  console.log(file,v.map,v.to,v.dir,v.spawn.x,v.spawn.y,hit?'overlap':'');
  report.push({...v,file,hit});
 }
}
assert.equal(report.length,52); assert.equal(report.filter(v=>v.hit).length,0);
fs.writeFileSync(out+'/maps.json',JSON.stringify(report,null,2));
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
