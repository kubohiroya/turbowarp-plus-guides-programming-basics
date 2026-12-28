import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {addGuideNavigation} from '@kubohiroya/turbowarp-plus-guides-template/src/guide-navigation.mjs';
import {translatePractice} from '@kubohiroya/turbowarp-plus-guides-template/src/locale-course.mjs';
import {locales} from './locales.mjs';
import {practicePage,practiceStyle,recordScript} from './practice-page.mjs';
const json=async file=>JSON.parse(await fs.readFile(file,'utf8'));
const units=await json('story/units.json'),details=await json('story/unit-details.json');
// The conversation opens in the editor: the pop-out guide points at the sample blocks there.
// Learners build their own version afterwards in a separate standard SB3.
const japanese={
 opening:'「単元を開く」でPlus Editorの会話と実習コードが開きます。',
 intro:'<p>「会話を開く」でPlus Editorが開き、左に見本のブロック、右にプラとモコの会話が表示されます。拡張の提供元を確認し、信頼できる場合だけ実行してください。会話の下の「タップで次へ」で進みます。「とびだすガイド」をオンにすると、二人が操作するブロックを矢印と赤い点線で示します。言われたとおりに操作し、会話に出る結果の図と比べましょう。会話中は旗と矢印キーが話の進行に使われるので、見本は「実習スタートを送る」やブロックのかたまりをクリックして動かします（▼ではなく文字の部分）。図はクリックで拡大し、Escで閉じられます。自分でプログラムを組むときは、各単元の「自分で組む実習」を選んで、独立した標準Scratch作品を編集します。</p>',
 operation:['「実習スタートを送る」をクリック','単元の「自分で組む実習」から作品を開く'],
 card:[['を開いて始める ↗','：会話を開く ↗'],['実習のみ（緑の旗）','動きの見本SB3（緑の旗）'],['実験手順・解答例','自分で組む実習・完成例']],
 own:'自分で組む実習',link:'自分で組む実習・完成例',gap:'　',picture:['「実習スタートを送る」をクリック','単元の「自分で組む実習」へ'],
};
const english={
 opening:'"Open unit" opens the conversation and the practice code in Plus Editor.',
 intro:'<p>"Open the conversation" opens Plus Editor, with the sample blocks on the left and the conversation of Pura and Moko on the right. Check who provides the extensions, and run them only if you trust them. Click "Tap to continue" under the conversation to go on. Turn on "guide", and an arrow and a red dotted line show you the blocks that the two talk about. Do what they say, and compare with the figure of the result in the conversation. The flag and the arrow keys move the conversation on, so run the sample by clicking "broadcast Start practice" or a script (click the words, not the ▼). Click a figure to enlarge it, and press Esc to close it. To build a program yourself, choose "Build it yourself" in each unit. It opens a separate, ordinary Scratch project that you can edit.</p>',
 operation:['Click \\"broadcast Start practice\\"','Open the project from \\"Build it yourself\\" in the unit'],
 card:[['Open and start: ','Open the conversation: '],['Practice only (green flag)','Sample of the behavior, SB3 (green flag)'],['Steps and sample answers','Build it yourself: steps and finished sample']],
 own:'Build it yourself',link:'Build it yourself: steps and finished sample',gap:' ',picture:['Click &quot;broadcast Start practice&quot;','Open &quot;Build it yourself&quot; in the unit'],
};
/** Fit the generated pages of one edition to this course. base is docs or docs/<locale>. */
async function finish(base,words){
 const replace=(text,[from,to],where)=>{if(!text.includes(from))throw Error(where+': missing '+from);return text.replaceAll(from,()=>to)};
 for(const file of ['index.html','talk-lessons/index.html','practice-guide.html'].map(name=>base+'/'+name)){
  let html=await fs.readFile(file,'utf8');
  const start=html.indexOf('<p>'+words.opening);if(start<0)throw Error(file+': missing introduction');
  html=html.slice(0,start)+words.intro+html.slice(html.indexOf('</p>',start)+4);
  if(!file.endsWith('practice-guide.html'))html=replace(html,words.operation,file);
  if(file.endsWith('talk-lessons/index.html')){
   for(const pair of words.card)html=replace(html,pair,file);
   for(const [i,[id]] of units.entries()){
    const marker='<article id="chapter-'+String(i+1).padStart(2,'0')+'">';
    const start=html.indexOf(marker),end=html.indexOf('</article>',start);
    if(start<0||end<0)throw Error('missing '+id);
    let card=html.slice(start,end);
    const link='<a href="../practice/'+id+'.html">'+words.link+'</a>';
    if(!card.includes(link))throw Error('missing practice '+id);
    card=card.replace(link,'').replace('</a>','</a>'+words.gap+'<a class="practice-start" href="../practice/'+id+'.html">'+words.own+' ↗</a>');
    html=html.slice(0,start)+card+html.slice(end);
   }
  }
  await fs.writeFile(file,html);
 }
 const indexFile=base+'/talk-lessons/index.json',index=await json(indexFile);
 for(const unit of index.lessons)unit.launchHref=unit.launchHref.replaceAll('&amp;','&');
 await fs.writeFile(indexFile,JSON.stringify(index,null,2)+'\n');
 // Use the content-specific figure in the template's mechanism diagram slot.
 // Fix its generic action-mode SVG to describe the separate conversation/practice paths.
 for(const [id] of units){
  await fs.copyFile(base+'/work/figures/'+id+'.svg',base+'/talk-lessons/assets/'+id+'-0.svg');
  const operation=base+'/talk-lessons/assets/'+id+'-2.svg';
  await fs.writeFile(operation,replace(await fs.readFile(operation,'utf8'),words.picture,operation));
  const meta=base+'/talk-lessons/'+id+'.json',unit=await json(meta);
  unit.diagrams[0].captions=[unit.title,unit.term,unit.goal];
  unit.diagrams[2].captions[1]=words.picture[1].replaceAll('&quot;','"');
  await fs.writeFile(meta,JSON.stringify(unit,null,2)+'\n');
 }
}
const hash=async file=>createHash('sha256').update(await fs.readFile(file)).digest('hex');
/** Record the files that this course adds to the template's build. */
async function record(base,figures,sources){
 const path=base+'/talk-lessons/build-manifest.json',manifest=await json(path);
 for(const [id] of units){
  sources=[...sources,figures+'/'+id+'.svg'];
  for(const file of ['work/figures/'+id+'.svg','talk-lessons/assets/'+id+'-0.svg','talk-lessons/assets/'+id+'-2.svg','practice/'+id+'.html','practice/'+id+'-start.sb3','practice/'+id+'-example.sb3'])manifest.files[base+'/'+file]='';
 }
 for(const file of sources)manifest.sources[file]=await hash(file);
 manifest.files[base+'/practice-record.js']='';
 for(const file of Object.keys(manifest.files))manifest.files[file]=await hash(file);
 await fs.writeFile(path,JSON.stringify(manifest,null,2)+'\n');
}
await finish('docs',japanese);
await record('docs','story/lessons/figures',['story/unit-details.json']);

// The template has made the conversations and the finished samples of each other edition. Add the pages for
// building it yourself and the starter projects, with the same content as the Japanese ones.
for(const {locale,folder,unit,pageWords} of await locales()){
 assert.equal(locale,'en');
 const base='docs/'+locale,used=new Set();
 await finish(base,english);
 for(const [i,[id]] of units.entries()){
  const words=await unit(id),t=text=>words.text(text);
  const {requires}=await json('story/lessons/'+id+'.presentation.json');
  const {figure}=Object.values((await json('story/lessons/'+id+'.k4.yml')).scenes.feature.find(action=>Object.values(action)[0].figure))[0];
  const html=practicePage({data:units,i,info:details[id],requires,diagram:{title:figure.caption,alt:figure.alt,file:'figures/'+id+'.svg'}},t,locale);
  await fs.writeFile(base+'/practice/'+id+'.html',html);
  await fs.writeFile(base+'/practice/'+id+'-start.sb3',translatePractice(await fs.readFile('docs/practice/'+id+'-start.sb3'),words));
  if(!i)await fs.writeFile(base+'/practice-record.js',recordScript(t));
  words.finish();
  for(const text of words.used)used.add(text);
 }
 assert.deepEqual(pageWords.map(({ja})=>ja).filter(ja=>!used.has(ja)),[],locale+'/practice/page: unused translations');
 await fs.writeFile(base+'/practice-style.css',practiceStyle);
 await addGuideNavigation('.','programming-basics',{locale});
 const names=['page','figures',...units.map(([id])=>id)];
 await record(base,folder+'/figures',['story/unit-details.json',...names.map(name=>folder+'/practice/'+name+'.yml')]);
}
