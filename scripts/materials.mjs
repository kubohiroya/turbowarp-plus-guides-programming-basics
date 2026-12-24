import fs from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {figures} from './figures.mjs';
const data=JSON.parse(await fs.readFile('story/units.json','utf8'));
const details=JSON.parse(await fs.readFile('story/unit-details.json','utf8'));
const base=JSON.parse(await fs.readFile('scripts/dialogue-base.json','utf8'));
const write=(file,obj)=>fs.writeFile(file,JSON.stringify(obj,null,2)+'\n');
await fs.mkdir('story/lessons',{recursive:true});await fs.mkdir('docs/practice',{recursive:true});
const diagrams=await figures();
execFileSync('python3',['scripts/projects.py'],{stdio:'inherit'});
const title='プラとモコのScratch／TurboWarp Plusプログラミング入門';
const course={version:1,id:'programming-basics',title,summary:'標準Scratchブロックで小さな作品を自分で組み立て、試して改善する全19単元。アカウント不要。',lessons:[],extras:[{href:'en.html',label:'English overview'},{href:'connections.html',label:'次に学ぶ講座'}]};
const prerequisites={
 'first-project':'なし。スプライト・画面・保存は本単元で学ぶ',
 'coordinates':'01：ブロックの接続と実行順',
 'input-events':'01–02：スプライト・旗・座標',
 'repeat':'01–02：実行順・座標',
 'forever':'03–04：イベント・固定回数の繰り返し',
 'conditions':'02–03：位置と入力イベント',
 'variables':'01、03：旗・クリックで処理を始める',
 'logic-stop':'04–07：繰り返し・比較・変数の初期化と更新',
 'messages':'03：イベントとスプライト',
 'lists':'07：変数と値、03：入力イベント',
 'custom-blocks':'01、04：順序・重複した処理',
 'arguments':'11：定義・呼び出し',
 'debug-test':'06–08：予想・条件と値の確認',
 'touching':'05、07、08：ずっと・変数・条件の組み合わせ',
 'ask-answer':'03、06：クリックのイベント・条件分岐',
 'random-costume':'06、07：条件分岐・変数の設定',
 'plan':'03–09、11：入力・制御・データ・分担または部品化。ゲームやクイズなら14–16も参照',
 'build':'17：自分で書いた計画',
 'present':'18：自分で作った作品',
};
const parts=[['first-project','何もないところから'],['forever','制御と状態'],['messages','データと部品'],['touching','ゲームやクイズの部品'],['plan','自分の作品を作る']];
const partOf=index=>parts.findLast(([first])=>data.findIndex(u=>u[0]===first)<=index)[1];
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const root='https://kubohiroya.github.io/turbowarp-plus-guides-programming-basics/';
const editor=p=>'https://kubohiroya.github.io/turbowarp-plus-editor/editor.html?lang=ja&screen=editor'+(p?'&project_url='+encodeURIComponent(root+p):'');
const header='<script type="module" src="https://kubohiroya.github.io/turbowarp-plus-site-header/dist/auto.js"></script>';
const page=(title,body,lang='ja',up='')=>'<!doctype html><html lang="'+lang+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+esc(title)+'</title><link rel="stylesheet" href="'+up+'practice-style.css">'+header+'</head><body><turbowarp-plus-header family-only></turbowarp-plus-header><main>'+body+'</main></body></html>\n';
await fs.writeFile('docs/practice-style.css',`*{box-sizing:border-box}body{margin:0;color:#172a3b;background:#f4f7fb;font:16px/1.7 system-ui,sans-serif}main{max-width:900px;margin:auto;padding:24px}a{color:#145caa}h1,h2,h3{line-height:1.35}h2{font-size:1.3rem}section,article{background:white;padding:18px;border:1px solid #dce6ef;border-radius:12px;margin:16px 0}.actions{display:flex;gap:12px;flex-wrap:wrap;align-items:center}.primary,button{display:inline-block;padding:10px 16px;background:#185fa0;color:#fff;border:0;border-radius:8px;text-decoration:none;font:inherit;font-weight:700;cursor:pointer}a:focus-visible,button:focus-visible,input:focus-visible,textarea:focus-visible{outline:3px solid #047857;outline-offset:3px}nav{display:flex;gap:12px;flex-wrap:wrap}.hint{padding:12px;background:#e8f2ff;border-left:4px solid #185fa0}figure{margin:16px auto;max-width:580px}figure img{display:block;max-width:100%;height:auto;border:1px solid #dce6ef;border-radius:8px}figcaption{font-size:.95rem}.record{width:100%;min-height:5em;font:inherit;border:1px solid #9caec0;border-radius:6px;padding:8px}label{display:block;margin:8px 0}table{width:100%;border-collapse:collapse;table-layout:fixed}td,th{text-align:left;padding:8px;border-bottom:1px solid #dde5ee;overflow-wrap:anywhere}summary{cursor:pointer;font-weight:700}ol li{margin:10px 0}details{margin:12px 0}details summary{color:#145caa}details > p{margin-left:8px}.examples{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:10px}.examples article{margin:0;padding:12px} @media(max-width:480px){main{padding:12px}section,article{padding:12px}h1{font-size:1.5rem}}@media print{.actions,nav,turbowarp-plus-header{display:none}body{background:white}main{max-width:none}}`);
const table=(u,ix)=>'<tr><th>'+String(ix+1).padStart(2,'0')+'</th><td><a href="talk-lessons/index.html#chapter-'+String(ix+1).padStart(2,'0')+'">'+esc(u[2])+'</a></td><td>'+esc(u[3])+'</td><td>'+u[4]+' min</td></tr>';
const field=(id,label)=>'<label for="'+id+'">'+esc(label)+'</label><textarea class="record" id="'+id+'" data-label="'+esc(label)+'"></textarea>';
const examples='<div class="examples"><article><h3>案内</h3><p>クリック → 場所を選択 → 案内を表示。回数・初期化、終了条件。</p></article><article><h3>クイズ</h3><p>答えを選ぶ → 正誤を比較 → 得点と説明。0点・上限・再開始。</p></article><article><h3>ミニゲーム</h3><p>キーで移動 → 条件を判定 → 到着を知らせる。回数や進行状態。</p></article><article><h3>対話する物語</h3><p>登場人物をクリック → 選択に応じた処理 → 発話。次の場面をメッセージで知らせる。</p></article></div>';
const extra={
 plan:'<section><h2>制作計画（この単元の成果物）</h2><p>この単元はコード制作を終えることが目標ではありません。</p>'+examples+field('purpose','使う人・目的')+field('ipo','入力 → 処理 → 結果')+field('data','必要な値と初期値・分担または部品化')+field('minimum','最小版の機能／後で追加する機能')+field('plan-tests','通常・境界・再開始の期待結果')+'</section>',
 build:'<section><h2>制作の中間記録</h2><p>最小版・機能追加版・制作版を区別して保存する。リストやすべての制御ブロックを必ず使う必要はない。</p>'+field('mvp','最初に動いた機能・確認結果')+field('changes','追加した機能とテスト結果')+field('choice','選んだ分担・部品化と理由')+field('build-tests','計画の通常・境界・再開始と実測')+'</section>',
 present:'<section><h2>試用と改善の記録</h2><p>以下の記録は自分の作品について記入する。個人名は不要。</p>'+field('trial','他者試用／自己テスト（条件）')+field('observed','起きたこと・気づいたこと')+field('improvement','変更点・根拠・同じ条件で比較した結果')+field('retest','通常・境界・再開始・再読込の結果')+field('explain','作品の目的・操作方法・自分の工夫・残った課題')+'</section>'
};
const rubric=Object.create(null);
const cues={
 'first-project':['feature',1,'palette.events'],
 'coordinates':['practice',1,'code.workspace'],
 'input-events':['practice',3,'code.workspace'],
 'repeat':['practice',1,'code.workspace'],
 'forever':['practice',1,'editor.greenFlag'],
 'conditions':['practice',1,'code.workspace'],
 'variables':['practice',1,'palette.variables'],
 'logic-stop':['practice',1,'code.workspace'],
 'messages':['feature',3,'sprite.list'],
 'lists':['practice',1,'palette.variables'],
 'custom-blocks':['feature',1,'code.workspace'],
 'arguments':['feature',1,'code.workspace'],
 'debug-test':['feature',3,'code.workspace'],
 'touching':['practice',1,'code.workspace'],
 'ask-answer':['feature',1,'code.workspace'],
 'random-costume':['feature',1,'panel.costumes'],
 'plan':['feature',1,'editor.stage'],
 'build':['motivation',3,'editor.fileMenu'],
 'present':['practice',1,'editor.fileMenu'],
};
for(let i=0;i<data.length;i++){
 const [id,name,en,stage,minutes,term,definition,goal,question,action,modify,summary]=data[i];
 const info=details[id],diagram=diagrams[id],num=String(i+1).padStart(2,'0');
 if(!info||!diagram)throw Error('missing unit '+id);
 const d=structuredClone(base);d.variables.title=name;d.variables.summary=goal;
 // A local SVG in the DSL enables the common story figure thumbnail/viewer.
 d.assets.lessonFigure={kind:'image',file:diagram.file};
 for(const [j,sec] of ['motivation','feature','practice','more'].entries()){
  const prefix=d.scenes[sec].filter(a=>!Object.keys(a)[0].endsWith('.say')&&!a.goto);
  const speeches=info.dialogue[j].map((line,k)=>{
   const actor=k%2===0?'Moko':'Pura';
   const first=line.indexOf(term),styled=first>=0?[line.slice(0,first),{span:{style:'keyword',text:term}},line.slice(first+term.length)].filter(x=>x!==''):line;
   return {[actor+'.say']:{text:styled,waitFor:'advance',anchor:sec+'Line'+k,styles:[actor.toLowerCase()],...(sec===cues[id][0]&&k===cues[id][1]?{point:cues[id][2]}:{}),...(sec==='feature'&&k===1?{figure:{asset:'lessonFigure',alt:diagram.alt,caption:diagram.title}}:{})}};
  });
  d.scenes[sec]=[...prefix,...speeches,...(sec==='practice'?[{'Pura.say':{text:id==='plan'?'単元の「自分で組む実習」で制作計画を記録しよう。':id==='present'?'単元の「自分で組む実習」から、自分の制作SB3を開いて改善しよう。':'単元の「自分で組む実習」から標準Scratch作品を別に開いて、ここでの予想を試そう。',waitFor:'advance',anchor:'practiceLink',styles:['pura']}}]:[]),...(j<3?[{goto:['motivation','feature','practice','more'][j+1]}]:[])];
 }
 rubric[id]=summary;
 const p={version:1,id,goal,part:partOf(i),term,definition,practice:modify.length<=90?modify:goal,question,rubric:summary,project:'practice/'+id+'-example.sb3',page:'practice/'+id+'.html',requires:prerequisites[id],sequence:['予想・操作','結果を比較','記録・説明'],minutes,stage,titleEn:en};
 await write('story/lessons/'+id+'.k4.yml',d);await write('story/lessons/'+id+'.presentation.json',p);
 course.lessons.push({id,source:'lessons/'+id+'.k4.yml',presentation:'lessons/'+id+'.presentation.json'});
 const nav='<nav><a href="../talk-lessons/index.html#chapter-'+num+'">単元へ戻る</a><a href="../index.html">講座トップ</a><a href="https://kubohiroya.github.io/turbowarp-plus-packages/courses.html">全講座一覧</a></nav>';
 const practice=id==='plan'?'<p class="hint">この単元では計画書を作る。下の制作計画の記録欄を利用する。</p>':id==='present'?'<p class="hint">ファイルから第18単元の自作SB3を開く。自作がない場合だけ、改善練習用の案内例を利用する。</p><div class="actions"><a class="primary" href="'+esc(editor())+'" target="_blank" rel="noopener">自作SB3を開くエディター</a><a href="'+esc(editor('practice/'+id+'-start.sb3'))+'" target="_blank" rel="noopener">改善練習用の開始例</a><a download href="'+id+'-start.sb3">開始例SB3</a></div>':'<div class="actions"><a class="primary" href="'+esc(editor(id==='first-project'||id==='build'?null:'practice/'+id+'-start.sb3'))+'" target="_blank" rel="noopener">'+(id==='first-project'||id==='build'?'新規作品を作る（エディター）':'開始作品を開く')+'</a>'+(id==='first-project'||id==='build'?'<a href="'+esc(editor('practice/'+id+'-start.sb3'))+'" target="_blank" rel="noopener">コードが空の素材例</a>':'')+'<a download href="'+id+'-start.sb3">開始SB3を保存</a></div>';
 const completed=id==='plan'?'<p>計画の解答は一つではありません。下の題材例は入力・処理・結果を考えるための参考です。<a href="'+esc(editor('practice/'+id+'-example.sb3'))+'" target="_blank" rel="noopener">動作を考えるための素材例</a>（完成課題ではない）</p>':'<p>一つの解答例です。自分で試してから確認し、変更内容と根拠を説明してください。</p><div class="actions"><a class="primary" target="_blank" rel="noopener" href="'+esc(editor('practice/'+id+'-example.sb3'))+'">'+(id==='present'?'改善された参考例を開く':'完成例を開く')+'</a><a href="'+id+'-example.sb3" download>参考SB3を保存</a></div>';
 const h=nav+'<h1>'+num+' '+esc(name)+'</h1><p>'+minutes+'分（目安）・'+esc(stage)+'</p><p>'+esc(goal)+'</p><section><h2>1. 予想する</h2><p>'+esc(question)+'</p><figure><a href="../work/'+diagram.file+'" target="_blank" rel="noopener"><img src="../work/'+diagram.file+'" alt="'+esc(diagram.alt)+'" width="560" height="445"></a><figcaption>'+esc(diagram.title)+' — 図を開くと拡大できます。</figcaption></figure><p><strong>'+esc(term)+'</strong>：'+esc(definition)+'</p></section><section><h2>2. '+(id==='plan'?'計画する':'自分で組む')+'</h2><p class="hint">前提：'+esc(prerequisites[id])+'。'+(['plan','build','present'].includes(id)?'自作の計画・作品を優先します。':'前単元のファイルがなくても始められます。')+'</p>'+practice+'<ol>'+info.steps.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ol><details><summary>困ったときのヒント</summary><p>'+esc(info.hint)+'</p></details></section><section><h2>3. 結果を比べる</h2><p>最初に自分の予想を書き、操作して確かめた後で期待結果を確認してください。</p><table><thead><tr><th>試す条件</th><th>予想と実際</th></tr></thead><tbody>'+info.cases.map(([a,b],k)=>'<tr><th scope="row">'+esc(a)+'</th><td><label for="case-'+k+'">予想／実際</label><textarea id="case-'+k+'" data-label="'+esc(a)+'：予想／実際" class="record"></textarea><details><summary>期待する結果</summary>'+esc(b)+'</details></td></tr>').join('')+'</tbody></table><h3>'+(['repeat','logic-stop','arguments'].includes(id)?'統合課題':'自分で応用する')+'</h3><p>'+esc(info.challenge)+'</p><details><summary>'+(id==='plan'?'計画の参考':'完成例（自分で試した後に）')+'</summary>'+completed+'</details></section>'+(extra[id]||'')+'<section><h2>4. 確認して記録する</h2>'+info.assessment.map((s,k)=>'<label><input type="checkbox" data-label="'+esc(s)+'"> '+esc(s)+'</label>').join('')+field('record','変更点・理由／自分の言葉で説明')+'<div class="actions"><button type="button" id="download-record" data-unit="'+id+'">学習記録をテキストで保存</button><span id="record-status" role="status"></span></div><p>このページの入力は自動保存されません。記録は端末に保存できます。'+(id==='plan'?'計画書を次の単元で使います。':'作品は別にSB3として保存し、再度読み込んで確かめます。')+'</p></section><nav>'+(i?'<a href="'+data[i-1][0]+'.html">← 前の実習</a>':'')+(i+1<data.length?'<a href="'+data[i+1][0]+'.html">次の実習 →</a>':'<a href="../connections.html">次に学ぶ講座</a>')+'</nav><script src="../practice-record.js" defer></script>';
 await fs.writeFile('docs/practice/'+id+'.html',page(name,h,'ja','../'));
}
await fs.writeFile('docs/practice-record.js',`document.getElementById('download-record')?.addEventListener('click',()=>{const b=document.getElementById('download-record');const lines=[document.title,...Array.from(document.querySelectorAll('[data-label]'),e=>e.dataset.label+'\\n'+(e.type==='checkbox'?(e.checked?'確認済み':'未確認'):e.value))];const url=URL.createObjectURL(new Blob([lines.join('\\n\\n')+'\\n'],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download=b.dataset.unit+'-record.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);document.getElementById('record-status').textContent='記録のダウンロードを開始しました。';});\n`);
await write('story/course.json',course);
await write('story/assessment-checks.json',rubric);
await fs.writeFile('docs/en.html',page('Programming basics — Pura and Moko','<nav><a href="index.html">日本語</a><a href="https://kubohiroya.github.io/turbowarp-plus-packages/courses.html">All courses</a></nav><h1>Scratch / TurboWarp Plus programming basics</h1><p>19 units. Estimated times; build, test and improve your own project using standard Scratch blocks; no account required. Detailed practice and dialogue are in Japanese.</p><table><thead><tr><th>#</th><th>Unit</th><th>Stage (JA)</th><th>Time</th></tr></thead><tbody>'+data.map(table).join('')+'</tbody></table>','en'));
const guides=[['イベント','events','03・09の入力とメッセージ'],['状態設計','state-design','07・10の変数・リスト'],['アルゴリズムとデータ構造','algorithms','04・06・07・10の制御とデータ'],['関数','functions','11・12の定義と引数'],['再利用のための部品づくり','component-design','11・12・13の部品と確認（契約・スコープは専門講座で補う）'],['デバッグ','debugging','13の再現・修正・確認、14の数えすぎの修正'],['プレイテスト','playtesting','19の試用と改善']];
await fs.writeFile('docs/connections.html',page('次に学ぶ講座','<nav><a href="index.html">講座トップ</a><a href="https://kubohiroya.github.io/turbowarp-plus-packages/courses.html#recommended-learning-paths">全講座の学習経路・単元リンク</a></nav><h1>次に学ぶ講座</h1><p>全単元修了は必須ではありません。必要な単元から学びます。</p><section><h2>学習を始めるとき</h2><ul><li><a href="https://kubohiroya.github.io/turbowarp-plus-guides-intro/programming/">40分体験教材</a>（任意）</li><li><a href="https://kubohiroya.github.io/turbowarp-plus-guides-intro/talk-lessons/">Plusエディター案内</a>（操作の参照）</li></ul></section><section><h2>専門講座</h2><ul>'+guides.map(([name,id,desc])=>'<li><a href="https://kubohiroya.github.io/turbowarp-plus-guides-'+id+'/talk-lessons/">'+name+'</a>：'+desc+'</li>').join('')+'</ul></section>'));
