// Rebuild a character (pass its ID) or the full NPC set from saved original artwork.
// Node 24 + sharp 0.35.5. No network, credentials or generative calls.
const sharp = require('sharp');
const fs = require('node:fs');
const assert = require('node:assert/strict');
process.chdir(require('node:path').resolve(__dirname,'..'));
const plan = require('../docs/character-gif-generation-plan.json');
const out = 'assets/characters/animations';
const source = 'assets/characters/source/field-cast';
const raw = {width:72,height:92,channels:4};
const delays = {
    walk:[70,80,70,80,70,80,70,80],
    idle:[480,340,340,420,370,360,480,110],
    roam:[110,110,110,110,110,110,110,110]
};
const facesLeft = new Set(['merchant_magic','yami','banker','guildmaster','merchant_weapon','npc_citizen_male','riku','innkeeper','dark_merchant','merchant_armor','npc_priest','npc_citizen_female','npc_elder']);

// Isolate the figures by alpha connectivity. The generated gutters vary and
// equal grid cuts can include part of a neighbour's boots or crop a hat.
async function split(id) {
    const {data,info:{width:w,height:h}} = await sharp(source+'/'+id+'.png').ensureAlpha().raw().toBuffer({resolveWithObject:true});
    if (id==='npc_resident') for(let i=3;i<data.length;i+=4) if(data[i]<240) data[i]=0;
    const labels = new Int32Array(w*h);
    const queue = new Int32Array(w*h);
    const boxes = [];
    for (let p=0;p<labels.length;p++) {
        if (labels[p] || data[4*p+3]<128) continue;
        const label = boxes.length+1;
        let left=w,top=h,right=0,bottom=0,count=1;
        labels[p]=label;
        queue[0]=p;
        for (let n=0;n<count;n++) {
            const i=queue[n], x=i%w, y=Math.floor(i/w);
            left=Math.min(left,x); top=Math.min(top,y);
            right=Math.max(right,x); bottom=Math.max(bottom,y);
            for(let j=i-w;j<=i+w;j+=w) for(let k=j-1;k<=j+1;k++) {
                if(labels[k]===0 && data[k*4+3]>=128) {
                    labels[k]=label;
                    queue[count++]=k;
                }
            }
        }
        boxes.push({left,top,width:right-left+1,height:bottom-top+1,count,label});
    }
    const cols=id==='patrol_drone'?2:3;
    const main=boxes.sort((a,b)=>b.count-a.count).slice(0,cols**2).sort((a,b)=>a.top-b.top);
    const rows=[];
    for(let i=0;i<cols;i++) rows.push(main.slice(i*cols,i*cols+cols).sort((a,b)=>a.left-b.left));
    if(process.env.BOXES) {
        console.log(id,rows.map(row=>row.map(b=>b.width+'x'+b.height).join(' ')).join(' | '));
        return;
    }
    assert(main.length===cols**2 && main.every(b=>b.height>h/cols*0.48 && b.height<h/cols*1.2),id+' grid');
    const poses=[];
    for (const row of rows) {
        const group=[];
        const drone=cols===2;
        const height=drone?60:74;
        const maxRatio=Math.max(...row.map(b=>b.width/b.height));
        for(const b of row) {
            const width=Math.round(Math.min(68/maxRatio,height)*b.width/b.height);
            const crop=Buffer.alloc(b.width*b.height*4);
            for(let y=0;y<b.height;y++) for(let x=0;x<b.width;x++) {
                const i=(y+b.top)*w+x+b.left;
                if(labels[i]===b.label) data.copy(crop,(y*b.width+x)*4,i*4,i*4+4);
            }
            const bytes=await sharp(crop,{raw:{...raw,width:b.width,height:b.height}})
                .resize(width,height,{fit:'fill'}).raw().toBuffer();
            const frame=Buffer.alloc(72*92*4);
            // Align by the head, avoiding horizontal jitter from capes or boots.
            let l=width,r=0;
            for(let y=0;y<height*0.4;y++) for(let x=0;x<width;x++) {
                if(bytes[(y*width+x)*4+3]>150) {l=Math.min(l,x);r=Math.max(r,x);}
            }
            const x0=Math.max(1,Math.min(71-width,Math.round(35.5-(l+r)/2)));
            for(let y=0;y<height;y++) for(let x=0;x<width;x++) {
                const i=(y*width+x)*4,j=((y+(drone?16:10))*72+x+x0)*4;
                if(bytes[i+3]<128) continue;
                bytes.copy(frame,j,i,i+3);
                frame[j+3]=255;
            }
            group.push(frame);
        }
        poses.push(group);
    }
    return poses;
}

// Three key poses per view. A slight rise at passing, then compression on
// contact. The face and head ornaments never reverse within a direction.
function animate(actor, poses, {direction:d,motion}, n) {
    const drone=actor==='patrol_drone';
    const side=d==='left'||d==='right';
    const walk=motion==='walk';
    const row=poses[side?1:d==='up'?2:0];
    const sourceFrame=drone ? poses[Number(side||d==='up')][Number(d==='up'||d==='down')]
        : row[walk?[0,2,1,1][n%4]:0];
    const pixels=Buffer.alloc(sourceFrame.length);
    // Keep cross-body straps, pouches and the safety baton on their own side.
    const mirrorFrom=({npc_worker:74,citizen:70,npc_resident:70,merchant_item:66,
        banker:57,dark_merchant:67,merchant_magic:59})[actor]||48;
    const lift=drone ? [0,1,2,3,4,3,2,1][n] : walk ? [0,1,0,-1][n%4] : [0,1,2,2,1,0,-1,-1][n];
    for(let y=0;y<92;y++) for(let x=0;x<72;x++) {
        const reverse=side ? (d==='left')!==facesLeft.has(actor) : walk && n>=4 && y>=mirrorFrom;
        const sx=reverse?71-x:x;
        const sy=y+Math.round(lift*(drone?1:Math.max(0,Math.min(1,(66-y)/18))));
        if(sy<0 || sy>=92) continue;
        const i=(72*sy+sx)*4, j=(72*y+x)*4;
        sourceFrame.copy(pixels,j,i,i+4);
        // The near foot is lighter on alternate profile strides.
        if(side && walk && y>62 && n%4!==0 && (sx<36)===(n<4)) {
            for(let k=j;k<j+3;k++) pixels[k]=Math.round(pixels[k]*0.81);
        }
        if(drone && pixels[j+2]>pixels[j]*1.6 && pixels[j+2]>120) {
            pixels[j+1]=Math.min(255,pixels[j+1]+lift*9);
        }
    }
    return pixels;
}

async function build(actor,poses,job) {
    const frames=Array.from({length:8},(_,n)=>animate(actor,poses,job,n));
    const base=out+'/'+job.id;
    const delay=delays[job.motion];
    await sharp(Buffer.concat(frames),{raw:{...raw,height:736,pageHeight:92}})
        .gif({loop:0,delay,dither:0,keepDuplicateFrames:true}).toFile(base+'.gif');
    const decoded=sharp(base+'.gif',{animated:true});
    const meta=await decoded.metadata();
    assert.equal(meta.loop,0);
    assert.deepEqual(meta.delay,delay);
    const bytes=await decoded.ensureAlpha().raw().toBuffer();
    const cells=[];
    for(let i=0;i<8;i++) {
        const input=bytes.subarray(i*72*92*4,(i+1)*72*92*4);
        const alpha=input.filter((_,j)=>j%4===3);
        assert(alpha.every(a=>a===0||a===255));
        const bottom=Math.floor(alpha.lastIndexOf(255)/72);
        if(actor!=='patrol_drone') assert.equal(bottom,83,job.id+' row '+bottom);
        else assert(bottom>=70 && bottom<=76);
        cells.push({input,raw,left:i*72,top:0});
    }
    await sharp({create:{...raw,width:576,background:'#00000000'}})
        .composite(cells).png().toFile(base+'.png');
}

(async()=>{
    const actors=plan.actors.filter(a=>a.id!=='kaito');
    const filter=process.argv.slice(2);
    assert(filter.every(id=>actors.some(a=>a.id===id)),'unknown character ID');
    const cast={actors:{},clips:{}};
    for(const actor of actors) {
        const {id,jobs}=actor;
        cast.actors[actor.source]=id;
        for(const job of jobs) cast.clips[job.id]=delays[job.motion];
        if(filter.length && !filter.includes(id)) continue;
        const poses=await split(id);
        if(process.env.BOXES) continue;
        for(const job of jobs) await build(id,poses,job);
        console.log(id,jobs.length);
    }
    if(!process.env.BOXES) fs.writeFileSync(out+'/cast-timing.js','// Generated by tools/build-field-cast.cjs\nwindow.castTiming = '+JSON.stringify(cast)+';\n');
})().catch(e=>{console.error(e);process.exitCode=1;});
