import {createHash} from 'node:crypto';
import fs from 'node:fs/promises';
const units=JSON.parse(await fs.readFile('story/units.json','utf8'));
// The conversation opens in the editor: the pop-out guide points at the sample blocks there.
// Learners build their own version afterwards in a separate standard SB3.
for(const file of ['docs/index.html','docs/talk-lessons/index.html','docs/practice-guide.html']){
 let html=await fs.readFile(file,'utf8');
 html=html.replace(/<p>「単元を開く」でPlus Editorの会話と実習コードが開きます。.*?<\/p>/s,'<p>「会話を開く」でPlus Editorが開き、左に見本のブロック、右にプラとモコの会話が表示されます。拡張の提供元を確認し、信頼できる場合だけ実行してください。会話の下の「タップで次へ」で進みます。「とびだすガイド」をオンにすると、二人が操作するブロックを矢印と赤い点線で示します。言われたとおりに操作し、会話に出る結果の図と比べましょう。会話中は旗と矢印キーが話の進行に使われるので、見本は「実習スタートを送る」やブロックのかたまりをクリックして動かします（▼ではなく文字の部分）。図はクリックで拡大し、Escで閉じられます。自分でプログラムを組むときは、各単元の「自分で組む実習」を選んで、独立した標準Scratch作品を編集します。</p>');
 html=html.replaceAll('「実習スタートを送る」をクリック','単元の「自分で組む実習」から作品を開く');
 if(file.endsWith('talk-lessons/index.html')){
  html=html.replaceAll('を開いて始める ↗','：会話を開く ↗').replaceAll('実習のみ（緑の旗）','動きの見本SB3（緑の旗）').replaceAll('実験手順・解答例','自分で組む実習・完成例');
  for(const [i,[id]] of units.entries()){
   const marker='<article id="chapter-'+String(i+1).padStart(2,'0')+'">';
   const start=html.indexOf(marker),end=html.indexOf('</article>',start);
   if(start<0||end<0)throw Error('missing '+id);
   let card=html.slice(start,end);
   const link='<a href="../practice/'+id+'.html">自分で組む実習・完成例</a>';
   if(!card.includes(link))throw Error('missing practice '+id);
   card=card.replace(link,'').replace('</a>','</a>　<a class="practice-start" href="../practice/'+id+'.html">自分で組む実習 ↗</a>');
   html=html.slice(0,start)+card+html.slice(end);
  }
 }
 await fs.writeFile(file,html);
}
const indexFile='docs/talk-lessons/index.json';
const index=JSON.parse(await fs.readFile(indexFile,'utf8'));
for(const unit of index.lessons)unit.launchHref=unit.launchHref.replaceAll('&amp;','&');
await fs.writeFile(indexFile,JSON.stringify(index,null,2)+'\n');
// Use the content-specific figure in the template's mechanism diagram slot.
// Fix its generic action-mode SVG to describe the separate conversation/practice paths.
for(const [id] of units){
 const svg=await fs.readFile('story/lessons/figures/'+id+'.svg','utf8');
 await fs.writeFile('docs/talk-lessons/assets/'+id+'-0.svg',svg);
 const operation='docs/talk-lessons/assets/'+id+'-2.svg';
 await fs.writeFile(operation,(await fs.readFile(operation,'utf8')).replace('「実習スタートを送る」をクリック','単元の「自分で組む実習」へ'));
 const meta='docs/talk-lessons/'+id+'.json';
 const unit=JSON.parse(await fs.readFile(meta,'utf8'));
 unit.diagrams[0].captions=[unit.title,unit.term,unit.goal];
 unit.diagrams[2].captions[1]='単元の「自分で組む実習」へ';
 await fs.writeFile(meta,JSON.stringify(unit,null,2)+'\n');
}
const path='docs/talk-lessons/build-manifest.json';
const manifest=JSON.parse(await fs.readFile(path,'utf8'));
for(const [id] of units){
 const figure='story/lessons/figures/'+id+'.svg';
 manifest.sources[figure]=createHash('sha256').update(await fs.readFile(figure)).digest('hex');
 for(const file of ['docs/work/figures/'+id+'.svg','docs/talk-lessons/assets/'+id+'-0.svg','docs/talk-lessons/assets/'+id+'-2.svg','docs/practice/'+id+'.html','docs/practice/'+id+'-start.sb3','docs/practice/'+id+'-example.sb3'])manifest.files[file]='';
}
manifest.sources['story/unit-details.json']=createHash('sha256').update(await fs.readFile('story/unit-details.json')).digest('hex');
manifest.files['docs/practice-record.js']='';
for(const file of Object.keys(manifest.files))manifest.files[file]=createHash('sha256').update(await fs.readFile(file)).digest('hex');
await fs.writeFile(path,JSON.stringify(manifest,null,2)+'\n');
