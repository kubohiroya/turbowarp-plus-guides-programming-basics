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
test('conversation opens beside its sample blocks, with an independent editing path',async()=>{
 const index=JSON.parse(await fs.readFile('docs/talk-lessons/index.json','utf8'));
 assert.ok(index.lessons.every(x=>x.launchHref.includes('screen=editor')));
 const html=await fs.readFile('docs/talk-lessons/index.html','utf8');
 assert.equal((html.match(/class="practice-start"/g)||[]).length,units.length);
 for(const [id] of units){
  const practice=await fs.readFile('docs/practice/'+id+'.html','utf8');
  assert.ok(practice.includes('screen=editor'),id);
 }
 assert.ok((await fs.readFile('docs/practice/plan.html','utf8')).includes('制作計画'));
 assert.ok((await fs.readFile('docs/practice/build.html','utf8')).includes('制作の中間記録'));
 assert.ok((await fs.readFile('docs/practice/present.html','utf8')).includes('試用と改善の記録'));
});

const details=JSON.parse(await fs.readFile('story/unit-details.json','utf8'));
test('revised units have original dialogues, local SVGs, practice steps and individual assessment',async()=>{
 const texts=new Set(),hashes=new Set();
 for(const [id] of units){
  const info=details[id];assert.equal(info.dialogue.length,4);assert.ok(info.dialogue.every(scene=>scene.length>=4),id);
  assert.ok(info.steps.length>=3&&info.cases.length>=3&&info.assessment.length>=3,id);
  const d=JSON.parse(await fs.readFile('story/lessons/'+id+'.k4.yml','utf8'));
  const speech=Object.values(d.scenes).flat().flatMap(a=>Object.entries(a).filter(([k])=>k.endsWith('.say')).map(([,v])=>v));
  assert.ok(speech.length>=17,id);assert.ok(speech.some(s=>s.point),id);
  const fig=speech.find(s=>s.figure)?.figure;
  assert.equal(fig?.asset,'lessonFigure');assert.equal(d.assets.lessonFigure.kind,'image');
  assert.ok(fig.alt&&fig.caption);
  const source=await fs.readFile('story/lessons/'+d.assets.lessonFigure.file);
  const published=await fs.readFile('docs/work/figures/'+id+'.svg');
  assert.deepEqual(source,published);assert.deepEqual(source,await fs.readFile('docs/talk-lessons/assets/'+id+'-0.svg'));
  const h=createHash('sha256').update(source).digest('hex');assert.ok(!hashes.has(h));hashes.add(h);
  const transcript=speech.map(s=>JSON.stringify(s.text)).join('');
  assert.ok(!texts.has(transcript));texts.add(transcript);
  const html=await fs.readFile('docs/practice/'+id+'.html','utf8');
  assert.ok(html.includes('work/figures/'+id+'.svg'),id);
  assert.equal((html.match(/type="checkbox"/g)||[]).length,info.assessment.length);
  assert.equal((html.match(/期待する結果/g)||[]).length,info.cases.length);
  assert.ok(html.includes('学習記録をテキストで保存'));
  assert.ok(html.includes('困ったときのヒント'));
  if(['repeat','logic-stop','arguments'].includes(id))assert.ok(html.includes('統合課題'));
  const built=unzipSync(await fs.readFile('docs/work/'+id+'-4.0.sb3'));
  // The same source SVG must be carried by the published conversation archive, not a remote-only dependency.
  assert.ok(Object.values(built).some(bytes=>createHash('sha256').update(bytes).digest('hex')===h)||strFromU8(built['project.json']).includes(source.toString('base64')),id+' conversation embedded figure bytes');
 }
 assert.equal(hashes.size,units.length);
});
test('guarded empty list, duplicate entries, list length and clearing',async()=>{
 const v=await loaded('lists');try{
  v.greenFlag();await step(v);await key(v,'space');assert.deepEqual(v.runtime.targets[0].variables.visits.value,[]);
  await click(v);await click(v);await key(v,'right arrow');
  assert.deepEqual(v.runtime.targets[0].variables.visits.value,['駅','駅','公園']);
  v.greenFlag();await step(v);assert.equal(v.runtime.targets[0].variables.visits.value.length,0);
 }finally{v.quit()}
});
test('logic-stop: 2 clicks then abort, 3 clicks success, reset; guard remains effective',async()=>{
 const v=await loaded('logic-stop');try{
  v.greenFlag();await step(v);await click(v);await click(v);await key(v,'space');await step(v,300);await click(v);assert.equal(value(v,'案内回数'),2);
  v.greenFlag();await step(v);for(let i=0;i<4;i++)await click(v);assert.equal(value(v,'案内回数'),3);
  v.greenFlag();await step(v);assert.equal(value(v,'案内回数'),0);assert.equal(value(v,'中止'),0);
 }finally{v.quit()}
});
test('capstone samples represent separate artifacts and improvement',async()=>{
 const get=async(id,kind='example')=>JSON.parse(strFromU8(unzipSync(await read(id,kind))['project.json']));
 const plan=await get('plan'),building=await get('build'),before=await get('present','start'),after=await get('present');
 assert.equal(Object.keys(plan.targets[1].blocks).length,5);
 assert.deepEqual(building,before);
 assert.notDeepEqual(before,after);
 assert.ok(JSON.stringify(after).includes('終了。旗で再開'));assert.ok(!JSON.stringify(before).includes('終了。旗で再開'));
});
test('touching: one arrival counts once, again after leaving, and resets',async()=>{
 const v=await loaded('touching');try{
  // The headless VM has no renderer, so stand in for the collision with the same sprite widths.
  const [,robot,station]=v.runtime.targets;assert.equal(station.sprite.name,'駅');
  robot.isTouchingObject=name=>name==='駅'&&Math.abs(robot.x-station.x)<46;
  v.greenFlag();await step(v);
  for(let i=0;i<4;i++)await key(v,'right arrow');assert.equal(value(v,'到着回数'),0);
  await key(v,'right arrow');await step(v,1300);assert.equal(robot.x,30);assert.equal(value(v,'到着回数'),1);
  await step(v,300);assert.equal(value(v,'到着回数'),1);
  for(let i=0;i<3;i++)await key(v,'left arrow');await step(v,100);
  for(let i=0;i<3;i++)await key(v,'right arrow');await step(v,100);assert.equal(value(v,'到着回数'),2);
  v.greenFlag();await step(v);assert.equal(value(v,'到着回数'),0);assert.equal(robot.x,-120);
 }finally{v.quit()}
});
test('ask-answer: known answers, blank and a different spelling',async()=>{
 const v=await loaded('ask-answer');try{
  let said='';v.runtime.on('SAY',(t,type,text)=>{if(text)said=text});
  v.greenFlag();await step(v);
  for(const [answer,expect] of [['駅','駅は右です'],['公園','公園は左です'],['','駅か公園と入力してね'],['えき','駅か公園と入力してね']]){
   await click(v);v.runtime.emit('ANSWER',answer);await step(v,60);assert.equal(said,expect,answer);await step(v,2150);
  }
 }finally{v.quit()}
});
test('random-costume: number, costume and speech always agree',async()=>{
 const names=['駅','公園','図書館'];const v=await loaded('random-costume');try{
  const board=v.runtime.targets.find(t=>t.getName()==='案内板');assert.deepEqual(board.getCostumes().map(c=>c.name),names);
  let said='';v.runtime.on('SAY',(t,type,text)=>{if(text)said=text});
  v.greenFlag();await step(v);const seen=new Set();
  const random=Math.random;
  try{for(const r of [0,.4,.99]){Math.random=()=>r;await click(v,board);await step(v,60);const n=Number(value(v,'行き先番号'));seen.add(n);assert.equal(board.currentCostume,n-1);assert.equal(said,names[n-1]+'へ行こう');await step(v,1150);}}finally{Math.random=random}
  assert.deepEqual([...seen],[1,2,3]);
 }finally{v.quit()}
});
const guide=JSON.parse(await fs.readFile('story/guide.json','utf8'));
test('every unit points at real sample blocks and answers each operation with a result figure',async()=>{
 assert.deepEqual(Object.keys(guide),units.map(u=>u[0]));
 for(const [id] of units){
  const d=JSON.parse(await fs.readFile('story/lessons/'+id+'.k4.yml','utf8'));
  const say=d.scenes.practice.flatMap(a=>Object.entries(a).filter(([k])=>k.endsWith('.say')).map(([k,v])=>({actor:k,...v})));
  const built=unzipSync(await fs.readFile('docs/work/'+id+'-4.0.sb3')),project=JSON.parse(strFromU8(built['project.json']));
  const sample=project.targets.find(t=>t.name===(id==='random-costume'?'案内板':'案内ロボット'));
  const marker=' // _twconfig_',config=Object.values(project.targets[0].comments).flatMap(c=>c.text.split('\n')).find(l=>l.endsWith(marker));
  const chat=JSON.parse(config.slice(0,-marker.length)).plusPresentation;
  assert.equal(chat.guideAutoPopout,true);assert.equal(chat.guidePractices[id].name,sample.name,id);
  let blocks=0;
  for(const [i,step] of guide[id].entries()){
   const at=say.findIndex(s=>s.anchor==='guide'+(i+1)+'Ask'),ask=say[at],result=say[at+1];
   assert.equal(ask.actor,'Pura.say');assert.equal(result.actor,'Moko.say');assert.equal(result.anchor,'guide'+(i+1)+'Result');
   if(typeof ask.point==='object'){blocks++;const b=sample.blocks[ask.point.block];if(step.point.block!=='puraSend')assert.equal(b.opcode==='event_whenbroadcastreceived'?'event_whenflagclicked':b.opcode,step.point.block,id);if(ask.point.input)assert.ok(b.inputs[ask.point.input],id)}
   assert.ok(result.figure.alt&&result.figure.caption);
   const svg=await fs.readFile('story/lessons/figures/guide/'+id+'-'+(i+1)+'.svg','utf8');
   assert.ok(svg.includes(step.figure.title.replaceAll('&','&amp;')),id+': run npm run figures:guide');
   // The figure must show the edited value or the stage result the dialogue describes.
   for(const e of step.figure.edit??[])assert.ok(svg.includes('>'+e.value+'<'),id+' edited '+e.value);
   for(const [op,label] of step.figure.do)if(op==='snap')assert.ok(svg.includes(label.replaceAll('&','&amp;')),id+': '+label);
   assert.ok(!/url\(|<style|<script|<image|data:/.test(svg),id);
  }
  assert.ok(blocks>=1,id);
 }
});

test('conversation projects expose the sample monitors in the variable panel',async()=>{
 for(const [id] of units){
  const sample=JSON.parse(strFromU8(unzipSync(await read(id))['project.json']));
  const isData=m=>['data_variable','data_listcontents'].includes(m.opcode);
  const expected=sample.monitors.filter(m=>m.visible&&isData(m)).map(m=>({sprite:m.spriteName,id:m.id}));
  const built=unzipSync(await fs.readFile('docs/work/'+id+'-4.0.sb3'));
  const project=JSON.parse(strFromU8(built['project.json']));
  const {variablePanel}=JSON.parse(strFromU8(built['tw-plus/workspace.json'])).slices;
  assert.deepEqual(variablePanel?.variables??[],expected,id);
  for(const item of expected){
   const owner=project.targets.find(t=>item.sprite===null?t.isStage:t.name===item.sprite);
   assert.ok(owner&&(item.id in owner.variables||item.id in owner.lists),id);
  }
  assert.ok(!project.monitors.some(m=>m.visible&&isData(m)),id);
  assert.equal(JSON.stringify(project).includes('上の「変数」'),expected.length>0,id);
 }
});
