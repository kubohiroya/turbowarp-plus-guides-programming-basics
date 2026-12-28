// The translated editions: the same projects and pages as the Japanese ones, with the wording changed.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {unzipSync,strFromU8} from 'fflate';
import VM from 'scratch-vm';
const json=async file=>JSON.parse(await fs.readFile(file,'utf8'));
const units=await json('story/units.json'),details=await json('story/unit-details.json');
const japanese=/[ぁ-んァ-ヶ一-龥、。「」]/;
const project=async file=>JSON.parse(strFromU8(unzipSync(await fs.readFile(file))['project.json']));
const loaded=async(id,kind='example')=>{const v=new VM();await v.loadProject(await fs.readFile('docs/en/practice/'+id+'-'+kind+'.sb3'));return v};
const delay=ms=>new Promise(r=>setTimeout(r,ms));
const step=async(v,duration=0)=>{const end=Date.now()+duration;do{v.runtime._step();if(Date.now()<end)await delay(20)}while(Date.now()<end);v.runtime._step()};
const click=async(v,t=v.runtime.targets[1])=>{v.runtime.startHats('event_whenthisspriteclicked',{},t);await step(v)};
const key=async(v,k)=>{v.runtime.startHats('event_whenkeypressed',{KEY_OPTION:k});await step(v)};
const value=(v,n)=>v.runtime.targets[0].variables['var-'+n].value;
/** Everything but names, values and notes. Variable and message IDs keep the Japanese source name. */
const shape=p=>p.targets.map(t=>({x:t.x,y:t.y,costumes:t.costumes.map(c=>c.md5ext),ids:['variables','lists','broadcasts'].map(k=>Object.keys(t[k])),
 blocks:Object.entries(t.blocks).map(([id,b])=>[id,b.opcode,b.next,b.parent,Object.keys(b.inputs),Object.keys(b.fields)])}));
const strings=x=>typeof x==='string'?[x]:x&&typeof x==='object'?Object.values(x).flatMap(strings):[];
for(const [id] of units)test('en/'+id+' — the same starter and sample, without Japanese',async()=>{
 for(const kind of ['start','example']){
  const ja=await project('docs/practice/'+id+'-'+kind+'.sb3'),en=await project('docs/en/practice/'+id+'-'+kind+'.sb3');
  assert.deepEqual(shape(en),shape(ja),kind);
  const ids=new Set(ja.targets.flatMap(t=>['variables','lists','broadcasts'].flatMap(k=>Object.keys(t[k]))));
  assert.deepEqual(strings(en).filter(s=>japanese.test(s)&&!ids.has(s)),[],kind);
  const v=await loaded(id,kind);try{v.greenFlag();await step(v);v.stopAll();v.greenFlag();await step(v)}finally{v.quit()}
 }
});
test('en: practice pages have the same steps, cases, records and links',async()=>{
 const count=(html,re)=>(html.match(re)||[]).length;
 for(const [id] of units){
  const ja=await fs.readFile('docs/practice/'+id+'.html','utf8'),en=await fs.readFile('docs/en/practice/'+id+'.html','utf8');
  for(const re of [/<li\b/g,/<h[1-4]\b/g,/<textarea\b/g,/<input\b/g,/type="checkbox"/g,/<details\b/g,/<figure\b/g,/<tr\b/g])assert.equal(count(en,re),count(ja,re),id+' '+re);
  assert.equal(count(en,/type="checkbox"/g),details[id].assessment.length);
  assert.ok(en.includes('<html lang="en"'),id);
 }
 assert.ok(!japanese.test(await fs.readFile('docs/en/practice-record.js','utf8')));
 const index=await json('docs/en/talk-lessons/index.json');assert.deepEqual(index.lessons.map(x=>x.id),units.map(x=>x[0]));
 assert.ok(index.lessons.every(x=>x.launchHref.includes('lang=en')&&x.launchHref.includes('screen=editor')));
 assert.equal(count(await fs.readFile('docs/en/talk-lessons/index.html','utf8'),/class="practice-start"/g),units.length);
});
test('en: result figures come from the English editor',async()=>{
 for(const [id,steps] of Object.entries(await json('story/guide.json')))for(const i of steps.keys()){
  const name=id+'-'+(i+1)+'.svg',ja=await fs.readFile('story/lessons/figures/guide/'+name,'utf8'),en=await fs.readFile('story/locales/en/figures/guide/'+name,'utf8');
  assert.ok(!japanese.test(en),name+': run npm run figures:guide -- '+id+' --locale=en');
  for(const e of steps[i].figure.edit??[])if(!japanese.test(e.value))assert.ok(en.includes('>'+e.value+'<'),name+' edited '+e.value);
  assert.ok(!/url\(|<style|<script|<image|data:/.test(en)&&ja,name);
 }
});
test('en: values compared in the scripts still match',async()=>{
 let v=await loaded('lists');try{v.greenFlag();await step(v);await click(v);await key(v,'right arrow');assert.deepEqual(v.runtime.targets[0].variables.visits.value,['station','park'])}finally{v.quit()}
 v=await loaded('touching');try{
  const [,robot,station]=v.runtime.targets;assert.equal(station.sprite.name,'station');
  robot.isTouchingObject=name=>name==='station'&&Math.abs(robot.x-station.x)<46;
  v.greenFlag();await step(v);for(let i=0;i<5;i++)await key(v,'right arrow');await step(v,300);assert.equal(value(v,'到着回数'),1);
 }finally{v.quit()}
 v=await loaded('ask-answer');try{
  let said='';v.runtime.on('SAY',(t,type,text)=>{if(text)said=text});v.greenFlag();await step(v);
  for(const [answer,expect] of [['station','The station is on the right'],['park','The park is on the left'],['','Please type station or park'],['the station','Please type station or park']]){
   await click(v);v.runtime.emit('ANSWER',answer);await step(v,60);assert.equal(said,expect,answer);await step(v,2150);
  }
 }finally{v.quit()}
 v=await loaded('random-costume');const random=Math.random;try{
  const board=v.runtime.targets.find(t=>t.getName()==='sign'),names=['station','park','library'];assert.deepEqual(board.getCostumes().map(c=>c.name),names);
  let said='';v.runtime.on('SAY',(t,type,text)=>{if(text)said=text});v.greenFlag();await step(v);
  for(const [i,r] of [0,.4,.99].entries()){Math.random=()=>r;await click(v,board);await step(v,60);assert.equal(board.currentCostume,i);assert.equal(said,"Let's go to the "+names[i]);await step(v,1150)}
 }finally{Math.random=random;v.quit()}
});
