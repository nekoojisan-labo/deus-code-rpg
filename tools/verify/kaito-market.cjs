// Run against a local static server in an isolated Chromium context.
const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const out = process.argv[2] || 'docs/verification';
fs.mkdirSync(out,{recursive:true});
const url = 'http://127.0.0.1:8234/';
async function play(browser,touch) {
    const device = touch ? 'touch' : 'keyboard';
    const p = await browser.newPage({viewport:touch?{width:390,height:844}:{width:1280,height:800},
        isMobile:touch,hasTouch:touch});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(m.text().includes('[gameLoop] draw error')) errors.push(m.text())});
    await p.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort());
    await p.goto(url,{waitUntil:'domcontentloaded'});
    await p.evaluate(()=>startGame());
    await p.waitForFunction(()=>storyEventSystem.isEventPlaying);
    await p.evaluate(()=>{
        storyEventSystem.endEvent();
        Object.assign(storyFlags,{rikuJoined:true,yamiJoined:true});
        battleSystem.encounterThreshold=100000;
        mapSystem.currentMap='shopping_street_south';
        Object.assign(player,{x:275,y:566,facing:'left'});
        updateMapInfo();
        hideObjectiveBanner(true);
        window.framesSeen={};
        const original=ctx.drawImage;
        ctx.drawImage=function(image,x,...args){
            const id=image.src?.match(/animations\/kaito_(\w+)\.png/);
            if(id)(framesSeen[id[1]]??=new Set()).add(x/72);
            return original.call(this,image,x,...args);
        };
    });
    const cdp=await p.context().newCDPSession(p);
    const state=()=>p.evaluate(()=>[mapSystem.currentMap,player.x,player.y,player.facing,player.isMoving,battleSystem.inBattle]);
    async function move(dir,condition) {
        const key='Arrow'+dir;
        if(touch) {
            const box=await p.locator('.dpad-'+dir.toLowerCase()).boundingBox();
            await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width/2,y:box.y+box.height/2}]});
        } else await p.keyboard.down(key);
        try{await p.waitForFunction(condition,null,{timeout:12000})}
        catch(e){console.error(device,dir,await state());throw e}
        finally {
            if(touch)await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
            else await p.keyboard.up(key);
        }
        await p.waitForTimeout(90);
    }
    async function enter(dir,map,n) {
        await move(dir,()=>mapSystem.transitioning);
        await p.waitForFunction(id=>mapSystem.currentMap===id&&!mapSystem.transitioning&&mapSystem.transitionCooldownUntil===0,map,{timeout:4000});
        await p.waitForTimeout(450);
        assert.equal((await state())[0],map);
        console.log(device,n,await state());
        await p.locator('#gameCanvas').screenshot({path:out+'/'+device+'-'+n+'.jpg'});
    }
    await p.waitForTimeout(500);
    await enter('Left','black_market_entrance',1);
    await move('Left',()=>player.x<=631);
    await enter('Up','shop_black_market',2);
    await enter('Down','black_market_entrance',3);
    await move('Right',()=>player.x>=1090);
    await enter('Right','shopping_street_south',4);
    console.log(device,await p.evaluate(()=>Object.fromEntries(Object.entries(framesSeen).map(([k,s])=>[k,[...s]]))));
    assert.deepEqual(errors,[]);
    await p.close();
}
(async()=>{
    const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium'});
    try{for(const touch of [false,true]) await play(browser,touch)}
    finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
