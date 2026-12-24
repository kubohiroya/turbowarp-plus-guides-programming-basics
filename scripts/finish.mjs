import {createHash} from 'node:crypto';
import fs from 'node:fs/promises';
const units=JSON.parse(await fs.readFile('story/units.json','utf8'));
// Present narration in the actual Player view; editing happens in a separate standard SB3.
// In the published Editor view the run-view launcher may initially be disabled.
for(const file of ['docs/index.html','docs/talk-lessons/index.html','docs/practice-guide.html']){
 let html=await fs.readFile(file,'utf8');
 html=html.replace(/<p>「単元を開く」でPlus Editorの会話と実習コードが開きます。.*?<\/p>/s,'<p>「会話を開く」で実行画面にプラとモコの会話が表示されます。拡張の提供元を確認し、信頼できる場合だけ実行してください。ステージをクリックして会話を進めます。会話内の図をクリックして拡大し、Escで閉じられます。自分でプログラムを組むときは、各単元の「自分で組む実習」を選んで、独立した標準Scratch作品を編集します。</p>');
 html=html.replaceAll('screen=editor','screen=player').replaceAll('「実習スタートを送る」をクリック','単元の「自分で組む実習」から作品を開く');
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
for(const unit of index.lessons)unit.launchHref=unit.launchHref.replace('screen=editor','screen=player').replaceAll('&amp;','&');
await fs.writeFile(indexFile,JSON.stringify(index,null,2)+'\n');
// Use the content-specific figure in the template's mechanism diagram slot.
// Fix its generic action-mode SVG to describe the separate player/editor paths.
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
