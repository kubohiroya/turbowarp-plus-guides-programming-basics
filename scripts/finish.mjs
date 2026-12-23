import {createHash} from 'node:crypto';
import fs from 'node:fs/promises';
const units=JSON.parse(await fs.readFile('story/units.json','utf8'));
// Present narration in the actual Player view; editing happens in a separate standard SB3.
// In the published Editor view the run-view launcher may initially be disabled.
for(const file of ['docs/index.html','docs/talk-lessons/index.html','docs/practice-guide.html']){
 let html=await fs.readFile(file,'utf8');
 html=html.replace(/<p>「単元を開く」でPlus Editorの会話と実習コードが開きます。.*?<\/p>/s,'<p>「会話を開く」で実行画面にプラとモコの会話が表示されます。拡張の提供元を確認し、信頼できる場合だけ実行してください。ステージをクリックして会話を進めます。自分でプログラムを組むときは、各単元の「自分で組む実習」を選んで、独立した標準Scratch作品を編集します。</p>');
 html=html.replaceAll('screen=editor','screen=player');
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
for(const unit of index.lessons)unit.launchHref=unit.launchHref.replace('screen=editor','screen=player');
await fs.writeFile(indexFile,JSON.stringify(index,null,2)+'\n');
// The capstone's explicit rubric is visible in the learner's practice pages.
const worksheets={
 plan:'<section><h2>制作計画</h2><label>誰が、何を操作する？<textarea class="record"></textarea></label><label>入力 → 処理 → 結果<textarea class="record"></textarea></label><label>必要な変数・分担する処理<textarea class="record"></textarea></label><label>通常・境界・再開始の予想結果<textarea class="record"></textarea></label><p>入力内容は保存されません。必要な内容はメモとして残してください。</p></section>',
 build:'<section><h2>完成課題の確認</h2><ul><li>入力イベントから処理が動く。</li><li>順序・繰り返し・条件を目的に応じて使う。</li><li>変数と初期化がある。リストは必要なときだけ使う。</li><li>メッセージまたは定義ブロックで分担し、理由を説明できる。</li><li>通常・境界・再開始で期待結果と比較し、SB3を保存する。</li></ul></section>',
 present:'<section><h2>試用と改善の記録</h2><label>試した人／条件（個人名は不要）<textarea class="record"></textarea></label><label>起きたこと・気づいたこと<textarea class="record"></textarea></label><label>変更点／改善前後の比較<textarea class="record"></textarea></label><label>再開・保存して開き直した結果<textarea class="record"></textarea></label><p>他の人に試してもらった結果と自己テストは区別します。入力はページを閉じると消えるので必要ならメモにコピーしてください。</p></section>'
};
for(const [id,worksheet] of Object.entries(worksheets)){
 const file='docs/practice/'+id+'.html';
 const html=await fs.readFile(file,'utf8');
 await fs.writeFile(file,html.replace('<section><h2>4. 確認して記録する</h2>',worksheet+'<section><h2>4. 確認して記録する</h2>'));
}
const path='docs/talk-lessons/build-manifest.json';
const manifest=JSON.parse(await fs.readFile(path,'utf8'));
for(const file of Object.keys(manifest.files))manifest.files[file]=createHash('sha256').update(await fs.readFile(file)).digest('hex');
await fs.writeFile(path,JSON.stringify(manifest,null,2)+'\n');
