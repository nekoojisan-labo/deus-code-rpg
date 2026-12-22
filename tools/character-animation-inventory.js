// Resolve actual NPC sprites and link every placement to a shared field animation.
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.resolve(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const noop = () => {};
function fakeEl() {
  return {
    style: {},
    classList: { add: noop, remove: noop, contains: () => false },
    appendChild: noop,
    remove: noop,
    querySelector: () => null,
    querySelectorAll: () => [],
    addEventListener: noop,
    removeEventListener: noop,
    setAttribute: noop,
    getAttribute: () => null
  };
}

const sb = {
  console: { log: noop, warn: noop, error: noop },
  window: {},
  document: {
    getElementById: () => null,
    querySelector: () => null,
    querySelectorAll: () => [],
    createElement: () => fakeEl(),
    body: fakeEl()
  },
  Image: class { set src(_) {} set onload(_) {} set onerror(_) {} },
  performance: { now: () => 1000 },
  setTimeout: noop,
  clearTimeout: noop,
  requestAnimationFrame: noop,
  localStorage: { getItem: () => null, setItem: noop, removeItem: noop },
  Math, JSON, Object, Array, Number, String, Boolean, Date, Map, Set, URLSearchParams
};
sb.window.location = { search: '' };
sb.window.localStorage = sb.localStorage;
sb.globalThis = sb;
vm.createContext(sb);

['object-catalog.js', 'map-walkability-data.js', 'map-objects-data.js', 'map-system.js']
  .forEach((file) => vm.runInContext(read(file), sb, { filename: file }));

const MapSystem = sb.window.MapSystem;
const ms = new MapSystem();

const rows=[];
for(const [mapId,map] of Object.entries(ms.maps)) for(const [index,npc] of (map.npcs||[]).entries()) {
 const sprite=ms.getNPCSpritePath(npc);
 rows.push({map:mapId,mapName:map.name,index,id:npc.id||null,name:npc.name,emoji:npc.emoji||null,sprite,spriteExists:sprite?fs.existsSync(path.join(root,sprite.split('?')[0])):false,walkSprite:ms.isCharacterWalkSpritePath(sprite),hostile:!!npc.hostile,boss:!!npc.boss,static:!!npc.static,shop:!!npc.shop,motion:ms.getNPCMotionSpec(npc),classification:sprite&&sprite.includes('/objects/')?'object':(npc.hostile||npc.boss)?'enemy':sprite&&sprite.includes('/characters/')?'human':'nonhuman_npc',animationNeeds:{idle:true,walkFourDirections:!!ms.getNPCMotionSpec(npc),directionalIdle:ms.isCharacterWalkSpritePath(sprite)},basis:'Evaluated MapSystem constructor and getNPCSpritePath/getNPCMotionSpec; classification provisional for non-character sprites'});
}
const actors = require('../docs/character-gif-generation-plan.json').actors;
const byPath = new Map(actors.map(actor=>[actor.source,actor]));
for (const row of rows) {
  if (!['human','nonhuman_npc'].includes(row.classification)) continue;
  const actor=byPath.get(row.sprite);
  if (!actor) throw Error('Unmapped NPC '+row.name);
  row.animationActor=actor.id;
}
const catalog = actors.map(actor=>({
  id:actor.id,
  sprite:actor.source,
  maps:actor.id==='kaito' ? Object.keys(ms.maps) :
    [...new Set(rows.filter(r=>r.animationActor===actor.id).map(r=>r.map))],
  clips:actor.jobs.map(({id,direction,motion,gif,atlas,status,verification})=>{
    for(const file of [gif,atlas]) {
      if (!file || !fs.existsSync(path.join(root,file))) throw Error('Missing '+id);
    }
    return {id,direction,motion,gif,atlas,status,verification};
  })
}));
const data={
  generatedAt:new Date().toISOString(),
  sourceRevision:'b7d79fe + Kaito and field cast',
  player:{...catalog.find(a=>a.id==='kaito'),name:'カイト',sprite:'assets/characters/sprites/kaito_walk.webp',
    animationNeeds:{idle:true,walkFourDirections:true,directionalIdle:true}},
  npcInstances:rows,
  npcActors:catalog.filter(actor=>actor.id!=='kaito'),
  summary:{
    maps:Object.keys(ms.maps).length,npcInstances:rows.length,
    fieldClips:catalog.reduce((sum,a)=>sum+a.clips.length,0),
    reserve:catalog.filter(a=>!a.maps.length).map(a=>a.id),
    uniqueResolvedSprites:[...new Set(rows.map(r=>r.sprite).filter(Boolean))],
    missingOrNonWalk:rows.filter(r=>!r.walkSprite).map(r=>({map:r.map,name:r.name,sprite:r.sprite,classification:r.classification}))
  }
};
fs.writeFileSync(path.join(root,'docs/character-animation-inventory.json'),JSON.stringify(data,null,2)+'\n');
console.log(JSON.stringify(data.summary,null,2));