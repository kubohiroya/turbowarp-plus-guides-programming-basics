import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {unzipSync,strFromU8} from 'fflate';
import VM from 'scratch-vm';
const units=JSON.parse(await fs.readFile('story/units.json','utf8'));
const read=async(id,kind='example')=>fs.readFile('docs/practice/'+id+'-'+kind+'.sb3');
const delay=ms=>new Promise(r=>setTimeout(r,ms));
const loaded=async(id,kind='example')=>{
 const v=new VM();await v.loadProject(await read(id,kind));return v;
};
const step=async(v,duration=0)=>{const end=Date.now()+duration;do{v.runtime._step();if(Date.now()<end)await delay(20)}while(Date.now()<end);v.runtime._step()};
const click=async(v,t=v.runtime.targets[1])=>{v.runtime.startHats('event_whenthisspriteclicked',{},t);await step(v)};
const key=async(v,k)=>{v.runtime.startHats('event_whenkeypressed',{KEY_OPTION:k});await step(v)};
const value=(v,n)=>v.runtime.targets[0].variables['var-'+n].value;
for(const [id] of units)test(id+' — standard SB3 assets, references, VM load and flag',async()=>{
 for(const kind of ['start','example']){
  const data=await read(id,kind);const f=unzipSync(data);const p=JSON.parse(strFromU8(f['project.json']));
  assert.deepEqual(p.extensions,[]);
  for(const t of p.targets){
   for(const asset of t.costumes){
    const bytes=f[asset.md5ext];assert.ok(bytes);assert.equal(createHash('md5').update(bytes).digest('hex'),asset.assetId);
   }
   for(const [id,b] of Object.entries(t.blocks)){
    if(b.next){assert.ok(t.blocks[b.next]);assert.equal(t.blocks[b.next].parent,id)}
    if(b.parent)assert.ok(t.blocks[b.parent]);
    for(const inp of Object.values(b.inputs))for(const child of inp.slice(1))if(typeof child==='string'){assert.ok(t.blocks[child],child);assert.equal(t.blocks[child].parent,id)}
   }
  }
  const v=await loaded(id,kind);try{v.greenFlag();await step(v);assert.ok(v.runtime.targets.length>=2);v.stopAll();v.greenFlag();await step(v)}finally{v.quit()}
 }
});
test('coordinates, event keys and repeat',async()=>{
 let v=await loaded('coordinates');try{v.greenFlag();await step(v);assert.equal(v.runtime.targets[1].x,-90);assert.equal(v.runtime.targets[1].y,0);v.runtime.targets[1].setXY(50,50);v.greenFlag();await step(v);assert.equal(v.runtime.targets[1].x,-90)}finally{v.quit()}
 v=await loaded('input-events');try{v.greenFlag();await step(v);await key(v,'right arrow');assert.equal(v.runtime.targets[1].x,-90);await key(v,'left arrow');assert.equal(v.runtime.targets[1].x,-120)}finally{v.quit()}
 v=await loaded('repeat');try{v.greenFlag();await step(v,1450);assert.equal(v.runtime.targets[1].x,-40)}finally{v.quit()}
});
test('variables reset, list order and debugging repair',async()=>{
 let v=await loaded('variables');try{v.greenFlag();await step(v);assert.equal(value(v,'案内回数'),0);await click(v);await click(v);assert.equal(value(v,'案内回数'),2);v.greenFlag();await step(v);assert.equal(value(v,'案内回数'),0)}finally{v.quit()}
 v=await loaded('lists');try{v.greenFlag();await step(v);await click(v);await key(v,'right arrow');assert.deepEqual(v.runtime.targets[0].variables.visits.value,['駅','公園']);v.greenFlag();await step(v);assert.deepEqual(v.runtime.targets[0].variables.visits.value,[])}finally{v.quit()}
 for(const [kind,expect] of [['start',2],['example',0]]){v=await loaded('debug-test',kind);try{v.greenFlag();await step(v);await click(v);await click(v);v.greenFlag();await step(v);assert.equal(value(v,'案内回数'),expect)}finally{v.quit()}}
});
test('logic stopping and restart',async()=>{
 const v=await loaded('logic-stop');try{v.greenFlag();await step(v);for(let i=0;i<4;i++)await click(v);assert.equal(value(v,'案内回数'),3);v.greenFlag();await step(v);await key(v,'space');await click(v);assert.equal(value(v,'中止'),1);assert.equal(value(v,'案内回数'),0);v.greenFlag();await step(v);await click(v);assert.equal(value(v,'案内回数'),1)}finally{v.quit()}
});
test('custom block and argument calls',async()=>{
 let v=await loaded('custom-blocks');try{v.greenFlag();await step(v);assert.equal(v.runtime.targets[1].x,-90);await click(v);assert.equal(v.runtime.targets[1].x,-60)}finally{v.quit()}
 v=await loaded('arguments');try{v.greenFlag();await step(v);assert.equal(v.runtime.targets[1].x,-100);await click(v);assert.equal(v.runtime.targets[1].x,-50)}finally{v.quit()}
});
test('published unit index and local resources',async()=>{
 const index=JSON.parse(await fs.readFile('docs/talk-lessons/index.json','utf8'));assert.deepEqual(index.lessons.map(x=>x.id),units.map(x=>x[0]));
 const html=await fs.readFile('docs/talk-lessons/index.html','utf8');
 for(const [i,[id]] of units.entries()){
  assert.ok(html.includes('chapter-'+String(i+1).padStart(2,'0')));assert.ok(html.includes('practice/'+id+'.html'));
  const f=unzipSync(await fs.readFile('docs/work/'+id+'-4.0.sb3'));const p=JSON.parse(strFromU8(f['project.json']));assert.ok(p.targets.some(x=>x.name==='Pura'));assert.ok(p.targets.some(x=>x.name==='案内ロボット'));
 }
});
test('visible conversation entry and independent editing path',async()=>{
 const index=JSON.parse(await fs.readFile('docs/talk-lessons/index.json','utf8'));
 assert.ok(index.lessons.every(x=>x.launchHref.includes('screen=player')));
 const html=await fs.readFile('docs/talk-lessons/index.html','utf8');
 assert.equal((html.match(/class="practice-start"/g)||[]).length,16);
 for(const [id] of units){
  const practice=await fs.readFile('docs/practice/'+id+'.html','utf8');
  assert.ok(practice.includes('screen=editor'),id);
 }
 assert.ok((await fs.readFile('docs/practice/plan.html','utf8')).includes('制作計画'));
 assert.ok((await fs.readFile('docs/practice/build.html','utf8')).includes('完成課題の確認'));
 assert.ok((await fs.readFile('docs/practice/present.html','utf8')).includes('試用と改善の記録'));
});
