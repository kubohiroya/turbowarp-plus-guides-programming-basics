import fs from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {figures} from './figures.mjs';
import {locales} from './locales.mjs';
import {guideSpeeches,resolvePoint} from './guide.mjs';
import {page,practicePage,practiceStyle,recordScript,root} from './practice-page.mjs';
const data=JSON.parse(await fs.readFile('story/units.json','utf8'));
const details=JSON.parse(await fs.readFile('story/unit-details.json','utf8'));
const base=JSON.parse(await fs.readFile('scripts/dialogue-base.json','utf8'));
const write=(file,obj)=>fs.writeFile(file,JSON.stringify(obj,null,2)+'\n');
await fs.mkdir('story/lessons',{recursive:true});await fs.mkdir('docs/practice',{recursive:true});
const english=await locales();
for(const {folder,drawings} of english)await figures(s=>drawings.text(s),folder+'/figures');
const diagrams=await figures();
for(const {drawings} of english)drawings.finish();
execFileSync('python3',['scripts/projects.py'],{stdio:'inherit'});
const title='プラとモコのScratch／TurboWarp Plusプログラミング入門';
const course={version:1,id:'programming-basics',title,summary:'標準Scratchブロックで小さな作品を自分で組み立て、試して改善する全19単元。アカウント不要。',lessons:[],extras:[{href:'connections.html',label:'次に学ぶ講座'}]};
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
await fs.writeFile('docs/practice-style.css',practiceStyle);
const rubric=Object.create(null);
const cues={
 'first-project':['feature',1,{block:'event_whenflagclicked'}],
 'forever':['practice',1,'editor.greenFlag'],
 'variables':['practice',1,{block:'data_setvariableto'}],
 'messages':['feature',3,'sprite.list'],
 'lists':['practice',1,{block:'data_addtolist'}],
 'custom-blocks':['feature',1,'code.workspace'],
 'arguments':['feature',1,'code.workspace'],
 'debug-test':['feature',3,'code.workspace'],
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
 const shown=await guideSpeeches(id),cue=cues[id]&&await resolvePoint(id,cues[id][2]);Object.assign(d.assets,shown.assets);
 for(const [j,sec] of ['motivation','feature','practice','more'].entries()){
  const prefix=d.scenes[sec].filter(a=>!Object.keys(a)[0].endsWith('.say')&&!a.goto);
  const speeches=info.dialogue[j].map((line,k)=>{
   const actor=k%2===0?'Moko':'Pura';
   const first=line.indexOf(term),styled=first>=0?[line.slice(0,first),{span:{style:'keyword',text:term}},line.slice(first+term.length)].filter(x=>x!==''):line;
   return {[actor+'.say']:{text:styled,waitFor:'advance',anchor:sec+'Line'+k,styles:[actor.toLowerCase()],...(sec===cues[id]?.[0]&&k===cues[id][1]?{point:cue}:{}),...(sec==='feature'&&k===1?{figure:{asset:'lessonFigure',alt:diagram.alt,caption:diagram.title}}:{})}};
  });
  d.scenes[sec]=[...prefix,...speeches,...(sec==='practice'?[...shown.speeches,{'Pura.say':{text:id==='plan'?'単元の「自分で組む実習」で、制作計画を記録してくださいね。':id==='present'?'単元の「自分で組む実習」から、自分の制作SB3を開いて改善しましょう。':'単元の「自分で組む実習」から標準Scratch作品を別に開いて、ここでの予想を試してみましょう。',waitFor:'advance',anchor:'practiceLink',styles:['pura']}}]:[]),...(j<3?[{goto:['motivation','feature','practice','more'][j+1]}]:[])];
 }
 rubric[id]=summary;
 const p={version:1,id,goal,part:partOf(i),term,definition,practice:modify.length<=90?modify:goal,question,rubric:summary,project:'practice/'+id+'-example.sb3',page:'practice/'+id+'.html',requires:prerequisites[id],sequence:['予想・操作','結果を比較','記録・説明'],minutes,stage,titleEn:en};
 await write('story/lessons/'+id+'.k4.yml',d);await write('story/lessons/'+id+'.presentation.json',p);
 course.lessons.push({id,source:'lessons/'+id+'.k4.yml',presentation:'lessons/'+id+'.presentation.json'});
 await fs.writeFile('docs/practice/'+id+'.html',practicePage({data,i,info,diagram,requires:prerequisites[id]}));
}
await fs.writeFile('docs/practice-record.js',recordScript());
await write('story/course.json',course);
await write('story/assessment-checks.json',rubric);
// The English edition is in docs/en/. This page had a short English overview before that.
await fs.writeFile('docs/en.html','<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Programming basics — Pura and Moko</title><meta http-equiv="refresh" content="0;url=en/index.html"><link rel="canonical" href="'+root+'en/index.html"></head><body><a href="en/index.html">Programming basics with Pura and Moko</a></body></html>\n');
const guides=[['イベント','events','03・09の入力とメッセージ'],['状態設計','state-design','07・10の変数・リスト'],['アルゴリズムとデータ構造','algorithms','04・06・07・10の制御とデータ'],['関数','functions','11・12の定義と引数'],['再利用のための部品づくり','component-design','11・12・13の部品と確認（契約・スコープは専門講座で補う）'],['デバッグ','debugging','13の再現・修正・確認、14の数えすぎの修正'],['プレイテスト','playtesting','19の試用と改善']];
await fs.writeFile('docs/connections.html',page('次に学ぶ講座','<nav><a href="index.html">講座トップ</a><a href="https://kubohiroya.github.io/turbowarp-plus-packages/courses.html#recommended-learning-paths">全講座の学習経路・単元リンク</a></nav><h1>次に学ぶ講座</h1><p>全単元修了は必須ではありません。必要な単元から学びます。</p><section><h2>学習を始めるとき</h2><ul><li><a href="https://kubohiroya.github.io/turbowarp-plus-guides-editor/programming/">40分体験教材</a>（任意）</li><li><a href="https://kubohiroya.github.io/turbowarp-plus-guides-editor/talk-lessons/">Plusエディター案内</a>（操作の参照）</li></ul></section><section><h2>専門講座</h2><ul>'+guides.map(([name,id,desc])=>'<li><a href="https://kubohiroya.github.io/turbowarp-plus-guides-'+id+'/talk-lessons/">'+name+'</a>：'+desc+'</li>').join('')+'</ul></section>'));
