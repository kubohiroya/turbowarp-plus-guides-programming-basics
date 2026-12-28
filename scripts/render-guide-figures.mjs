// SPDX-License-Identifier: MPL-2.0
// 会話で見せる「操作した後」の図を作る：npm run figures:guide [-- 単元ID ... --locale=en]
//
// story/guide.json の figure を、実際の Plus Editor で操作して描く。
//   edit: 値の変更  project: 変更後の作品（scripts/projects.py の edited、または ID-start）
//   parts・highlight: 写すスクリプトと赤い枠  do: ステージでの操作。snap がステージの一場面になる。
// ステージは実行後のVMの値（位置・コスチューム・吹き出し・変数）から描くので、結果を手で書かない。
// --locale=en では、訳した作品と英語のエディターから story/locales/en/figures/guide/ に描く。
// 先に npm i --no-save playwright が要る。PLUS_EDITOR_URL と CHROMIUM で使うものを変えられる。
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
import {guide} from './guide.mjs';
import {translatePractice} from '@kubohiroya/turbowarp-plus-guides-template/src/locale-course.mjs';
import {render} from './block-svg.mjs';
import {locales} from './locales.mjs';
const {chromium}=await import('playwright').catch(()=>createRequire(import.meta.url)('playwright'));
const editor=process.env.PLUS_EDITOR_URL||'https://kubohiroya.github.io/turbowarp-plus-editor/editor.html';
const args=process.argv.slice(2),locale=args.find(a=>a.startsWith('--locale='))?.slice(9);
const edition=locale&&(await locales()).find(l=>l.locale===locale);if(locale&&!edition)throw Error('No translation: '+locale);
const only=new Set(args.filter(a=>!a.startsWith('--'))),out=(edition?edition.folder:'story/lessons')+'/figures/guide';
let t=s=>s;
await fs.mkdir(out,{recursive:true});
const edited=await fs.mkdtemp(path.join(os.tmpdir(),'guide-figures-'));
execFileSync('python3',['scripts/projects.py'],{stdio:'inherit'});
execFileSync('python3',['scripts/projects.py','--edited',edited],{stdio:'inherit'});
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const wide=s=>[...String(s)].reduce((n,c)=>n+(/[^\x00-\x7f]/.test(c)?1:.6),0);
const text=(x,y,s,size,opt='')=>`<text x="${x}" y="${y}" font-family="sans-serif" font-size="${size}" fill="#24384a" ${opt}>${esc(s)}</text>`;
const round=n=>Math.round(n*10)/10;

/** 吹き出しの二行分け。英語は真ん中に近い空白で分ける。 */
function speech(say){
 if(edition?wide(say)<=14:say.length<=13)return [say];
 const middle=Math.ceil(say.length/2);if(!edition)return [say.slice(0,middle),say.slice(middle)];
 const at=[...say.matchAll(/ /g)].map(m=>m.index).sort((a,b)=>Math.abs(a-middle)-Math.abs(b-middle))[0];
 return at?[say.slice(0,at),say.slice(at+1)]:[say];
}
function stageSvg(shot){
 const {sprites,variables,lists,label,extra}=shot;
 // 480×360のステージに、実行画面のような枠を付ける。
 let s=shot.backdrop.replace('<svg ','<svg x="0" y="0" ');
 for(const t of sprites){
  const k=t.size/100,w=72*k;
  s+=`<g transform="translate(${round(240+t.x-w/2)},${round(180-t.y-w/2)}) scale(${k})">${t.svg}</g>`;
 }
 let top=6;
 const monitor=(name,value)=>{const w=wide(name)*14+44;s+=`<rect x="6" y="${top}" width="${w}" height="24" rx="5" fill="#e6f0ff" stroke="#b8c7da"/>`+text(13,top+17,name,14,'font-weight="bold"')+`<rect x="${w-24}" y="${top+4}" width="26" height="16" rx="4" fill="#ff8c1a"/><text x="${w-11}" y="${top+17}" text-anchor="middle" font-family="sans-serif" font-size="13" fill="#ffffff">${esc(value)}</text>`;top+=28};
 for(const [name,value] of variables)monitor(name,value);
 for(const [name,items] of lists){
  s+=`<rect x="6" y="${top}" width="124" height="${54+24*Math.max(items.length,1)}" rx="5" fill="#e6f0ff" stroke="#b8c7da"/>`+text(68,top+18,name,14,'font-weight="bold" text-anchor="middle"');
  items.forEach((v,i)=>{s+=text(14,top+43+24*i,i+1,13)+`<rect x="28" y="${top+27+24*i}" width="94" height="21" rx="4" fill="#fc662c"/><text x="35" y="${top+43+24*i}" font-family="sans-serif" font-size="13" fill="#ffffff">${esc(v)}</text>`});
  s+=text(68,top+45+24*Math.max(items.length,1),t('長さ ')+items.length,13,'text-anchor="middle"');
 }
 for(const t of sprites)if(t.say){
  const lines=speech(t.say);
  const w=Math.max(...lines.map(wide))*16+26,h=lines.length*21+17,px=240+t.x,py=180-t.y-24;
  const x=Math.min(Math.max(px+4,6),474-w),y=Math.max(py-h-12,4);
  s+=`<path d="M${round(px+12)} ${y+h-2} L${round(px+8)} ${y+h+12} L${round(px+26)} ${y+h-2}" fill="#ffffff" stroke="#9fb0bf" stroke-width="2"/><rect x="${round(x)}" y="${y}" width="${round(w)}" height="${h}" rx="12" fill="#ffffff" stroke="#9fb0bf" stroke-width="2"/><path d="M${round(px+13)} ${y+h-1} H${round(px+25)}" stroke="#ffffff" stroke-width="4"/>`+
   lines.map((l,i)=>text(round(x+13),y+24+21*i,l,16)).join('');
 }
 if(extra==='position'){const at=sprites.find(sprite=>sprite.name===t('案内ロボット')),v=`x ${Math.round(at.x)}${edition?' \u00a0 ':'　'}y ${Math.round(at.y)}`;s+=`<rect x="340" y="326" width="134" height="28" rx="6" fill="#ffffff" stroke="#4c97ff" stroke-width="2"/>`+text(407,345,v,15,'text-anchor="middle" font-weight="bold"')}
 if(extra?.startsWith('ask:'))s+=`<rect x="8" y="308" width="464" height="44" rx="8" fill="#ffffff" stroke="#b8c7da" stroke-width="2"/><rect x="16" y="315" width="410" height="30" rx="15" fill="#ffffff" stroke="#4c97ff" stroke-width="2"/>`+text(30,336,extra.slice(4),16)+`<circle cx="449" cy="330" r="15" fill="#855cd6"/><path d="M442 330 L447 335 L456 325" fill="none" stroke="#ffffff" stroke-width="3"/>`;
 return `<g>${text(2,16,label,17,'font-weight="bold"')}<rect x="0" y="26" width="484" height="394" rx="8" fill="#e5f0ff" stroke="#9fb0bf" stroke-width="2"/><path d="M12 34 V50 M12 35 C18 31 22 39 29 35 V45 C22 49 18 41 12 45" fill="#4cbf56" stroke="#45993d" stroke-width="2"/><path d="M42 34 h8 l5 5 v7 l-5 5 h-8 l-5 -5 v-7 z" fill="#ec5959"/><svg x="2" y="58" width="480" height="360" viewBox="0 0 480 360">${s}</svg></g>`;
}
const browser=await chromium.launch(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{});
try{
 const page=await browser.newPage({viewport:{width:1700,height:1100},locale:locale??'ja'});
 let project,words;
 await page.route('https://guide-figure.invalid/**',async route=>route.fulfill({body:edition?Buffer.from(translatePractice(await fs.readFile(project),words)):await fs.readFile(project),headers:{'access-control-allow-origin':'*'}}));
 for(const [unit,steps] of Object.entries(guide)){
  if(only.size&&!only.has(unit))continue;
  if(edition){words=await edition.results(unit);t=s=>words.text(s)}
  for(const [i,{figure}] of steps.entries()){
   const name=figure.project;
   project=!name?`docs/practice/${unit}-example.sb3`:name.endsWith('-start')?`docs/practice/${name}.sb3`:path.join(edited,name+'.sb3');
   const url=new URL(editor);url.searchParams.set('lang',locale??'ja');url.searchParams.set('project_url','https://guide-figure.invalid/project.sb3');
   await page.goto(url.href,{waitUntil:'domcontentloaded'});
   await page.waitForFunction(name=>window.vm?.editingTarget&&vm.runtime.targets.some(t=>t.getName()===name)&&document.querySelector('.injectionDiv > svg.blocklySvg .blocklyBlockCanvas > .blocklyDraggable'),t('案内ロボット'),{timeout:180000});
   await page.waitForTimeout(1500);
   const select=async sprite=>{await page.evaluate(n=>{const t=vm.runtime.targets.find(t=>t.isOriginal&&t.getName()===n);if(vm.editingTarget!==t)vm.setEditingTarget(t.id)},sprite);await page.waitForTimeout(1200)};
   const own=figure.sprite?t(figure.sprite):await page.evaluate(()=>vm.runtime.targets[1].getName());
   await select(own);
   for(const e of figure.edit??[])await page.evaluate(({block,nth=0,input,value})=>{
    const all=vm.editingTarget.blocks._blocks,b=Object.values(all).filter(b=>!b.shadow&&b.opcode===block).sort((a,b)=>a.id.slice(1)-b.id.slice(1))[nth];
    const shadow=all[b.inputs[input].block],field=Object.keys(shadow.fields)[0];
    vm.editingTarget.blocks.blocklyListen({type:'change',blockId:shadow.id,element:'field',name:field,newValue:value});
    if(shadow.fields[field].value!==value)throw Error('edit failed '+block);
    vm.emitWorkspaceUpdate();
   },e);
   await page.waitForTimeout(800);
   const blocks=[];
   for(const part of figure.parts??[]){
    const sprite=part.sprite?t(part.sprite):own;await select(sprite);
    // 部品ごとに描き、その中にある赤い枠だけを渡す。
    const marks=await page.evaluate(({part,marks})=>{const all=vm.editingTarget.blocks._blocks,pick=({block,nth=0})=>Object.values(all).filter(b=>!b.shadow&&b.opcode===block).sort((a,b)=>a.id.slice(1)-b.id.slice(1))[nth];const root=pick(part.script??part.block);
     return marks.filter(m=>{for(let b=pick(m);b;b=all[b.parent])if(b===root)return true;return false})},{part,marks:(figure.highlight??[]).filter(h=>(h.sprite?t(h.sprite):own)===sprite)});
    blocks.push({...await page.evaluate(render,{parts:[part],highlight:marks}),marks:marks.length,sprite,label:t((part.sprite??'')+(part.sprite?'のコード':''))});
   }
   const drawn=blocks.reduce((n,b)=>n+b.marks,0);
   if(drawn!==(figure.highlight?.length??0))throw Error(`${unit} ${i+1}: ${drawn} of ${figure.highlight.length} highlights`);
   const shots=[];
   for(const [op,a,b] of figure.do){
    if(op==='flag')await page.evaluate(()=>vm.greenFlag());
    else if(op==='wait')await page.waitForTimeout(a);
    else if(op==='random')await page.evaluate(v=>{let n=0;Math.random=()=>v[n++%v.length]},[a,b].filter(v=>v!==undefined));
    else if(op==='answer')await page.evaluate(v=>vm.runtime.emit('ANSWER',v),t(a));
    else if(op==='click')await page.evaluate(n=>{vm.runtime.startHats('event_whenthisspriteclicked',null,vm.runtime.targets.find(t=>t.getName()===n))},t(a));
    else if(op==='key')await page.evaluate(k=>{vm.runtime.startHats('event_whenkeypressed',{KEY_OPTION:k})},a);
    else if(op==='snap')shots.push(await page.evaluate(({label,extra})=>{
     const svg=t=>t.getCostumes()[t.currentCostume].asset.decodeText();
     const [stage,...rest]=vm.runtime.targets;
     return {label,extra,backdrop:svg(stage),sprites:rest.map(t=>({name:t.getName(),x:t.x,y:t.y,size:t.size,svg:svg(t),say:t.getCustomState('Scratch.looks')?.text})),
      variables:Object.values(stage.variables).filter(v=>v.type==='').map(v=>[v.name,v.value]),lists:Object.values(stage.variables).filter(v=>v.type==='list').map(v=>[v.name,v.value])};
    },{label:t(a),extra:b?.startsWith('ask:')?'ask:'+t(b.slice(4)):b}));
    else throw Error('Unknown '+op);
    if(op!=='snap'&&op!=='wait')await page.waitForTimeout(120);
   }
   await page.evaluate(()=>vm.stopAll());
   // 上にブロック、下にステージ。二場面なら縦に並べる（会話の欄は幅が狭い）。
   let y=10,w=0,body='';
   for(const b of blocks){
    if(new Set(blocks.map(b=>b.sprite)).size>1){body+=text(12,y+16,b.label,17,'font-weight="bold"');y+=22}
    const k=Math.min(1,760/b.width);
    body+=`<g transform="translate(4,${round(y)}) scale(${round(k*100)/100})">${b.svg.replace(/^<svg[^>]*>/,'').replace(/<\/svg>$/,'').replace(/<rect width="\d+" height="\d+" fill="#f9f9f9"\/>/,'')}</g>`;
    y+=b.height*k+4;w=Math.max(w,b.width*k+8);
   }
   shots.forEach((s,j)=>{body+=`<g transform="translate(12,${round(y+4+436*j)})">${stageSvg(s)}</g>`});
   if(shots.length){w=Math.max(w,512);y+=436*shots.length}
   w=Math.ceil(Math.max(w,300));y=Math.ceil(y);
   const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${y}" viewBox="0 0 ${w} ${y}" role="img" aria-label="${esc(t(figure.alt))}"><title>${esc(t(figure.title))}</title><rect width="${w}" height="${y}" fill="#f9f9f9"/>${body}</svg>\n`;
   if(/url\(|<style|<script|data:|<image/.test(svg))throw Error(unit+': unsupported SVG content');
   await fs.writeFile(`${out}/${unit}-${i+1}.svg`,svg);
   console.log(unit,i+1,w+'x'+y,svg.length,JSON.stringify(shots.map(s=>[s.label,s.sprites.map(t=>[t.name,Math.round(t.x),Math.round(t.y),t.say].join(' ')).join('|'),s.variables.join(' '),s.lists.join(' ')])));
  }
 }
}finally{await browser.close();await fs.rm(edited,{recursive:true,force:true})}
