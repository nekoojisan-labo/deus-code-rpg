// Run against a game server in a fresh browser context. No save writes.
const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const url = process.argv[2] || 'http://127.0.0.1:8234/';
const station = 'shinjuku_station_gate';
const subway = 'subway_concourse_a';
const warning = 'subway_entrance_warning';

async function verify(browser) {
    const p = await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
    const errors = [];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(m.text().includes('[gameLoop] draw error')) errors.push(m.text());});
    await p.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort());
    await p.goto(url,{waitUntil:'domcontentloaded'});
    await p.evaluate(()=>{
        startGame();
        Object.assign(storyFlags,{chapter1_started:true,akariJoined:true});
        battleSystem.encounterThreshold=100000;
    });
    async function arrive(id) {
        await p.waitForFunction(id=>mapSystem.currentMap===id && !mapSystem.transitioning &&
            mapSystem.transitionCooldownUntil===0,id,{timeout:4000});
    }
    async function travel(id) {
        // Force an accepted transition even during playback to cover the fade race.
        await p.evaluate(id=>{
            const exit=mapSystem.maps[mapSystem.currentMap].exits.find(e=>e.to===id);
            if(!exit) throw Error('No exit to '+id);
            runMapTransition({nextMap:id,exit});
        },id);
        await arrive(id);
    }
    async function clean() {
        const state=await p.evaluate(()=>{
            const s=storyEventSystem;
            return [s.currentEvent,s.isEventPlaying,s.typeTimer,s.keyHandler,isMessageShown,
                document.querySelector('#gameMessagePanel').classList.contains('active'),
                document.querySelector('#gameMessageBody').textContent,
                document.querySelector('#gameMessageCharacter').textContent,
                document.querySelector('#vnPortraits').classList.contains('active'), UIPanel.isOpen()];
        });
        assert.deepEqual(state,[null,false,null,null,false,false,'','',false,false]);
    }
    const first=async id=>{
        await p.waitForFunction(id=>storyEventSystem.currentEvent?.id===id,id,{timeout:3500});
        assert.equal(await p.evaluate(()=>storyEventSystem.currentEvent.sceneIndex),0);
    };
    await travel(station);
    await p.waitForTimeout(1100);
    await clean();
    await travel('shinjuku_center_plaza');
    await first('chapter1_start');
    await p.evaluate(()=>storyEventSystem.endEvent());
    await travel(station);
    console.log('PASS interrupted auto intro retries on return');

    await travel(subway);
    const cdp=await p.context().newCDPSession(p);
    const box=await p.locator('.dpad-up').boundingBox();
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width/2,y:box.y+box.height/2}]});
    await p.waitForFunction(()=>mapSystem.transitioning,null,{timeout:1800});
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await arrive(station);
    await p.waitForTimeout(750);
    await clean();
    console.log('PASS quick touch exit cancels delayed subway dialogue');

    await travel(subway);
    await first(warning);
    await p.evaluate(()=>storyEventSystem.nextScene());
    await travel(station);
    await clean();
    assert.deepEqual(await p.evaluate(()=>[storyFlags.exploredSubway,!!storyFlags.subway_warning_seen,
        !!storyFlags.subway_entrance_warning_completed]),[true,false,false]);
    await travel(subway);
    await first(warning);
    for(let i=0;i<4;i++) await p.locator('#gameMessagePanel').tap();
    assert(await p.evaluate(()=>storyFlags.subway_warning_seen && storyFlags.subway_entrance_warning_completed));
    await travel(station);
    await travel(subway);
    await p.waitForTimeout(750);
    await clean();
    console.log('PASS interrupted playback starts at scene 0, completed event stays complete');

    await p.evaluate(()=>showMessage('市民: 「……」'));
    await travel(station);
    await clean();
    await p.evaluate(()=>{
        storyEventSystem.triggerEvent('recruit_yami',{storyFlags,mapSystem});
        const event=storyEventSystem.currentEvent;
        event.sceneIndex=event.data.scenes.findIndex(scene=>scene.choices);
        storyEventSystem.showScene();
        storyEventSystem.finishTypewriter();
    });
    assert(await p.evaluate(()=>UIPanel.isOpen()));
    await travel(subway);
    await clean();
    assert(await p.evaluate(()=>!storyFlags.recruit_yami_completed && !storyFlags.yamiTrialSeen && !battleSystem.inBattle));
    console.log('PASS NPC message and choice panel close without rewards or battle');

    await p.evaluate(()=>{
        storyEventSystem.triggerEvent('shrine_guardian_defeated',{storyFlags,mapSystem,player,partySystem,magicSystem});
        storyEventSystem.endEvent();
    });
    await travel(station);
    await p.waitForTimeout(500);
    await clean();
    assert(await p.evaluate(()=>storyFlags.shrineGuardianDefeated && !storyFlags.metPriest));
    console.log('PASS committed victory preserved, priest follow-up canceled');
    await travel(subway);
    await p.evaluate(()=>{
        battleSystem.isBossBattle=true;
        battleSystem.onBossDefeat=()=>onBossDefeated('corrupted_drone');
        battleSystem.endBattle(true);
    });
    await first('shrine_path_opens');
    await p.evaluate(()=>storyEventSystem.nextScene());
    await travel(station);
    await clean();
    assert(await p.evaluate(()=>storyFlags.bossDefeated && !storyFlags.chapter1_complete));
    await travel(subway);
    await first('shrine_path_opens');
    await p.evaluate(()=>{
        const saved=JSON.parse(JSON.stringify(serializeGameState()));
        storyEventSystem.nextScene();
        applyGameState(saved);
    });
    await first('shrine_path_opens');
    await p.evaluate(()=>storyEventSystem.endEvent());
    assert(await p.evaluate(()=>storyFlags.chapter1_complete && storyFlags.shrine_unlocked &&
        !storyFlags.pendingVictoryDialogue && !battleSystem.inBattle));
    console.log('PASS interrupted boss dialogue retries without repeating the battle');
    assert.deepEqual(errors,[]);
}

(async()=>{
    const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium'});
    try { await verify(browser); } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
