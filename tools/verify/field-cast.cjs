// Serve the game from localhost:8234. Only a fresh browser context is used.
const {chromium}=require('playwright');
const fs=require('node:fs');
const sharp=require('sharp');
const assert=require('node:assert/strict');
const inventory=require('../../docs/character-animation-inventory.json');
const actors=require('../../docs/character-gif-generation-plan.json').actors.filter(a=>a.id!=='kaito');
const out=process.argv[2]||'docs/verification/cast';
fs.mkdirSync(out,{recursive:true});

async function gif(images,delay,name) {
    const data=[];
    for(const src of images) data.push(await sharp(Buffer.from(src,'base64')).removeAlpha().raw().toBuffer({resolveWithObject:true}));
    const {width,height}=data[0].info;
    await sharp(Buffer.concat(data.map(d=>d.data)),{raw:{width,height:height*images.length,pageHeight:height,channels:3}})
        .gif({delay,loop:0,dither:0,effort:2}).toFile(out+'/'+name+'.gif');
}

(async()=>{
    const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--disable-dev-shm-usage']});
    try {
        const p=await browser.newPage({viewport:{width:1280,height:800}});
        const errors=[];
        p.on('pageerror',e=>errors.push(e.message));
        const url='http://127.0.0.1:8234/';
        await p.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort());
        await p.goto(url,{waitUntil:'domcontentloaded'});
        await p.evaluate(()=>startGame());
        await p.waitForFunction(()=>storyEventSystem.isEventPlaying);
        await p.evaluate(()=>{storyEventSystem.endEvent();hideObjectiveBanner(true);battleSystem.encounterThreshold=1e6;});
        const report=await p.evaluate(async({actors,instances})=>{
            const m=new window.MapSystem();
            const check=(pass,msg)=>{if(!pass)throw Error(msg)};
            const log={placements:[],reserve:[],clips:[],maxRetained:0};
            const target=document.createElement('canvas');
            target.width=800;target.height=450;
            const c=target.getContext('2d');
            const draw=c.drawImage;
            let last;
            c.drawImage=function(image,x,...args) {
                if(image.src?.includes('/animations/')) last=[image.src.split('/').pop(),x];
                return draw.call(this,image,x,...args);
            };
            m.getAnimPhaseMs=()=>0;
            let t=0;
            m.getAnimClockMs=()=>t;
            for(const a of actors) {
                const refs=instances.filter(r=>r.sprite===a.source);
                const specimens=[];
                for(const r of refs) {
                    m.currentMap=r.map;
                    const npc=m.maps[r.map].npcs[r.index];
                    check(npc.name===r.name && m.getNPCSpritePath(npc)===a.source,r.name);
                    specimens.push({...npc,x:400,y:250});
                    log.placements.push([r.map,r.name,a.id]);
                }
                if(!refs.length) {
                    log.reserve.push(a.id);
                    specimens.push({name:a.id,image:a.source,x:400,y:250});
                }
                for(const npc of specimens) {
                    const count=m.npcClips?.size||0;
                    last=null;
                    m.drawSingleNPC(c,{...npc,x:-150},{});
                    check(!last && count===(m.npcClips?.size||0),'offscreen');
                    check(!m.getNPCClip({...npc,hostile:true},a.source),'hostile');
                    if(['akari','yami','riku'].includes(a.id)) {
                        m.drawSingleNPC(c,npc,{[a.id+'Joined']:true});
                        check(!last,'joined '+a.id);
                    }
                    for(const job of a.jobs) {
                        Object.assign(npc,{facing:job.direction,isMoving:job.motion!=='idle'});
                        m.drawSingleNPC(c,npc,{});
                        const clip=m.npcClips.get(job.id);
                        check(clip,job.id);
                        await clip.image.decode();
                        let start=0;
                        for(let n=0;n<=8;n++) {
                            last=null;
                            npc.animTime=t=start;
                            m.drawSingleNPC(c,npc,{});
                            check(last?.[0]===job.id+'.png' && last[1]===72*(n%8),job.id+' '+n+' '+last);
                            start=clip.ends[n];
                        }
                        if(npc===specimens[0])log.clips.push(job.id);
                        log.maxRetained=Math.max(log.maxRetained,m.npcClips.size);
                    }
                }
            }
            return log;
        },{actors,instances:inventory.npcInstances});
        assert.equal(report.placements.length,27);
        assert.equal(new Set(report.clips).size,149);
        assert(report.maxRetained<=24);
        assert.deepEqual(report.reserve,['citizen','npc_citizen_female']);
        console.log('placements and clips',report.placements.length,report.clips.length);

        // Original map, current game loop and patrol controller, no clock override.
        await p.evaluate(async()=>{
            const m=mapSystem;
            m.currentMap='shinjuku_station_gate';
            const npc=m.maps[m.currentMap].npcs.find(n=>n.name==='アカリ');
            Object.assign(player,{x:npc.x+160,y:npc.y+60});
            await m.loadMapImage(m.currentMap).decode();
            window.seen={};
            const draw=ctx.drawImage;
            ctx.drawImage=function(im,x,...args) {
                const key=im.src?.split('/animations/')[1];
                if(key)(seen[key]??=new Set()).add(x/72);
                return draw.call(this,im,x,...args);
            };
        });
        await p.waitForTimeout(600);
        const live=await p.evaluate(async()=>{
            const images=[],times=[];
            const screen=document.createElement('canvas');
            screen.width=600;screen.height=338;
            const context=screen.getContext('2d');
            for(let i=0;i<55;i++){
                await new Promise(r=>setTimeout(r,85));
                times.push(performance.now());
                context.drawImage(canvas,0,0,600,338);
                images.push(screen.toDataURL().split(',')[1]);
            }
            return {images,times,seen:Object.fromEntries(Object.entries(seen).map(([k,s])=>[k,[...s]]))};
        });
        report.live=live.seen;
        console.log(report.live);
        await gif(live.images,live.times.map((t,i)=>Math.round((live.times[i+1]||t+100)-t)),'station');
        assert.equal(report.live['akari_down_idle.png']?.length,8);
        assert(Object.keys(report.live).some(k=>k.startsWith('patrol_drone_')&&k.includes('roam')&&report.live[k].length>1));
        // Contact sheet with actual map backgrounds, including two reserve fixtures.
        const gallery=await p.evaluate(async actors=>{
            const m=new window.MapSystem();
            const screen=document.createElement('canvas');
            screen.width=5*128;screen.height=4*128;
            const c=screen.getContext('2d');
            const scenes=[];
            const list=['akari','riku','yami','merchant_weapon','merchant_armor','merchant_magic','merchant_item','innkeeper','banker','guildmaster','dark_merchant','npc_worker','npc_elder','npc_priest','npc_resident','npc_citizen_male','npc_citizen_female','citizen','patrol_drone'];
            for(const id of list){
                const a=actors.find(a=>a.id===id);
                let n;
                for(const [key,map] of Object.entries(m.maps)){
                    n=map.npcs?.find(n=>m.getNPCSpritePath(n)===a.source);
                    if(n){m.currentMap=key;break;}
                }
                if(!n){
                    m.currentMap='shinjuku_center_plaza';
                    n={name:id,image:a.source,x:590,y:435};
                }
                const tile=document.createElement('canvas');
                tile.width=800;tile.height=450;
                m.updateCamera(n.x,n.y,tile);
                await m.loadMapImage(m.currentMap).decode();
                m.drawCurrentMap(tile.getContext('2d'),tile);
                const pos=m.worldToScreenPoint(n.x,n.y);
                scenes.push({n:{...n},tile,pos});
            }
            const images=[];
            m.getAnimPhaseMs=()=>0;
            let t=0;
            m.getAnimClockMs=()=>t;
            for(const facing of ['down','right','up','left','down']){
                const moving=images.length<32;
                for(const {n} of scenes){
                    Object.assign(n,{isMoving:moving,facing});
                    m.getNPCClip(n,m.getNPCSpritePath(n));
                }
                await Promise.all([...m.npcClips.values()].map(clip=>clip.image.decode()));
                t=0;
                for(let frame=0;frame<8;frame++){
                    c.fillStyle='#0a141e';c.fillRect(0,0,640,512);
                    c.imageSmoothingEnabled=false;
                    scenes.forEach(({n,tile,pos},i)=>{
                        const x=(i+1)%5*128,y=Math.floor((i+1)/5)*128;
                        c.save();
                        c.beginPath();c.rect(x+1,y+1,126,126);c.clip();
                        c.translate(x+64,y+100);
                        c.scale(1.65,1.65);
                        c.drawImage(tile,-pos.x,-pos.y+2);
                        m.camera={x:n.x,y:n.y};
                        n.animTime=t;
                        m.drawSingleNPC(c,n,{metAkari:true,[n.questFlag]:true});
                        c.restore();
                    });
                    const f=mapSystem.selectCharacterFrame(playerSprite,playerIdleSprite,facing,moving,t,t);
                    // Clip Kaito's tile separately so it cannot cover its neighbours.
                    c.save();c.beginPath();c.rect(1,1,126,126);c.clip();
                    c.translate(64,100);c.scale(1.65,1.65);
                    c.drawImage(scenes[0].tile,-scenes[0].pos.x,-scenes[0].pos.y+2);
                    c.drawImage(f.image,f.sx,f.sy,f.sw,f.sh,-26,-60,52,66);
                    c.restore();
                    images.push(screen.toDataURL().split(',')[1]);
                    t+=(moving?[70,80,70,80,70,80,70,80]:[480,340,340,420,370,360,480,110])[frame];
                }
            }
            return images;
        },actors);
        await gif(gallery,[...Array.from({length:32},(_,i)=>i%2?80:70),480,340,340,420,370,360,480,110],'cast');
        await p.route('**/animations/akari_up_walk.png',r=>r.abort());
        // Drop Chromium's document image cache, including the successful fetch above.
        await p.reload({waitUntil:'domcontentloaded'});
        const fallback=await p.evaluate(async()=>{
            const ctx=document.createElement('canvas').getContext('2d');
            const m=new window.MapSystem();
            const n={name:'アカリ',x:300,y:230,facing:'up',isMoving:true};
            const sprite=m.loadSpriteImage(m.getNPCSpritePath(n));
            await sprite.decode();
            m.drawSingleNPC(ctx,n,{});
            await m.npcClips.get('akari_up_walk').image.decode().catch(()=>{});
            const draw=ctx.drawImage;
            let ok=false;
            ctx.drawImage=function(im,...rest){if(im===sprite)ok=true;return draw.call(this,im,...rest)};
            m.drawSingleNPC(ctx,n,{});
            ctx.drawImage=draw;
            return ok;
        });
        assert(fallback);
        assert.deepEqual(errors,[]);
        fs.writeFileSync(out+'/result.json',JSON.stringify({...report,fallback},null,2)+'\n');
    } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
