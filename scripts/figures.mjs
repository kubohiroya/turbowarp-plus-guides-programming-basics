// Original, self-contained diagrams for the learner's lesson (one per unit).
import fs from 'node:fs/promises';
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const c={event:'#ffe4a3',motion:'#dcecff',looks:'#eadcff',control:'#ffead4',data:'#ffdfbd',logic:'#d8f3df',plain:'#edf2f7',good:'#d7efdf'};
// The wording of the edition being drawn; the Japanese one keeps the text below.
let say=s=>s;
const txt=(x,y,s,opt='')=>`<text x="${x}" y="${y}" ${opt}>${esc(say(s))}</text>`;
const width=s=>[...s].reduce((n,ch)=>n+(/[^\x00-\x7f]/.test(ch)?1:.57),0);
// A translated label that would be tiny on one line is split at the space nearest to its middle.
const wrap=(s,w)=>{const spaces=[...s.matchAll(/ /g)].map(m=>m.index);if(say(s)===s&&/[^\x00-\x7f]/.test(s)||!spaces.length||(w-12)/width(s)>=13)return [s];const k=spaces.sort((a,b)=>Math.abs(a-s.length/2)-Math.abs(b-s.length/2))[0];return [s.slice(0,k),s.slice(k+1)]};
const box=(x,y,w,h,source,color=c.plain)=>{let lines=source.map(say);if(lines.length===1)lines=wrap(lines[0],w);const gap=h<lines.length*25+10?19:25;return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${color}" stroke="#526d82"/>`+lines.map((s,i)=>{const chars=width(s);return txt(x+w/2,y+h/2+(i-(lines.length-1)/2)*gap+6,s,'text-anchor="middle" font-size="'+Math.min(17,Math.floor((w-12)/chars))+'"')}).join('')};
const arrow=(x1,y1,x2,y2)=>`<path d="M${x1} ${y1} L${x2} ${y2}" stroke="#486581" stroke-width="2.5" fill="none" marker-end="url(#arrow)"/>`;
const label=(x,y,text)=>txt(x,y,text,'font-weight="bold" text-anchor="middle"');
const row=(cells,y=130)=>cells.map((v,i)=>box(22+ i*178,y,150,72,Array.isArray(v)?v:[v],i===cells.length-1?c.good:c.plain)+(i<cells.length-1?arrow(172+i*178,y+36,197+i*178,y+36):'')).join('');
const stack=(x,y,lines)=>lines.map(([s,color],i)=>box(x,y+i*48,210,44,[s],color)+(i<lines.length-1?arrow(x+105,y+i*48+44,x+105,y+i*48+48):'')).join('');
function graph(){
 let s='<rect x="80" y="70" width="400" height="300" fill="#f0f7fc" stroke="#8196a8"/>';
 for(const x of [-240,-120,0,120,240]){let px=280+x*5/6;s+=`<line x1="${px}" x2="${px}" y1="70" y2="370" stroke="#cad6e1"/>`+txt(px,389,String(x),'text-anchor="middle" font-size="14"');}
 for(const y of [-180,-90,0,90,180]){let py=220-y*5/6;s+=`<line x1="80" x2="480" y1="${py}" y2="${py}" stroke="#cad6e1"/>`+txt(57,py+5,String(y),'text-anchor="end" font-size="14"');}
 return s+arrow(80,220,500,220)+arrow(280,370,280,58)+txt(508,216,'x')+txt(291,60,'y')+'<circle cx="180" cy="220" r="10" fill="#2563a6"/>'+arrow(190,220,205,220)+txt(180,202,'(-120,0)','text-anchor="middle" font-size="15"')+txt(225,257,'右へ30歩 → (-90,0)','text-anchor="middle" font-size="15"')+txt(55,421,'向き：90度＝右、0度＝上','font-size="19"');
}
function table(headers,rows,widths,x=40,y=75){
 let s='',pos=x;headers.forEach((h,i)=>{s+=box(pos,y,widths[i],44,[h],c.logic);pos+=widths[i]+5;});
 rows.forEach((r,j)=>{let pos=x;r.forEach((h,i)=>{s+=box(pos,y+(j+1)*50,widths[i],44,[h],j%2?c.plain:'#fff');pos+=widths[i]+5;});});return s;
}
const specs=()=>({
'first-project':['同じ命令、違う順番','旗から始まる2つの命令の順を入れ替える',label(155,74,'話してから動く')+label(410,74,'動いてから話す')+stack(50,93,[['緑旗が押されたとき',c.event],['こんにちは と2秒言う',c.looks],['30歩動かす',c.motion]])+stack(305,93,[['緑旗が押されたとき',c.event],['30歩動かす',c.motion],['こんにちは と2秒言う',c.looks]])+box(50,265,210,60,['先に発話、次に移動'],c.good)+box(305,265,210,60,['先に移動、次に発話'],c.good)],
'coordinates':['位置と向き','x・yの座標と右・上の方向を比較',graph()],
'input-events':['入力ごとに別スクリプト','右・左・クリックが異なる役割のスクリプトを始める',label(280,70,'帽子ブロックは互いにつながない')+['右キー','左キー','クリック'].map((v,i)=>box(25+178*i,95,155,62,[v+'のイベント'],c.event)+arrow(102+178*i,157,102+178*i,185)+box(25+178*i,190,155,78,[[ 'xを30増やす','xを30減らす','案内を言う'][i]],i===2?c.looks:c.motion)).join('')+box(65,315,440,54,['旗 → 初期位置（-120, 0）へ戻る'],c.control)],
'repeat':['4回の繰り返し','20歩と0.3秒待つを4回。動作と到着点を比較',label(126,70,'同じ命令を4組')+label(399,70,'繰り返しでまとめる')+['20歩→待つ','20歩→待つ','20歩→待つ','20歩→待つ'].map((v,i)=>box(24,93+52*i,205,45,[v],c.motion)).join('')+'<rect x="278" y="94" width="246" height="163" rx="10" fill="#ffead4" stroke="#526d82" stroke-width="2"/>'+txt(296,127,'4回繰り返す','font-weight="bold"')+box(300,142,202,42,['20歩動かす'],c.motion)+box(300,191,202,42,['0.3秒待つ'],c.control)+box(40,323,485,53,['-120 + (20 × 4) = -40'],c.good)],
'forever':['回数指定とずっと','指定回数の後で終わるのか、停止まで続くのか',box(38,73,220,72,['4回繰り返す','1 → 2 → 3 → 4'],c.control)+arrow(148,145,148,184)+box(38,190,220,50,['終了'],c.good)+box(302,73,220,72,['ずっと','駅 → 公園'],c.control)+arrow(412,145,412,185)+box(302,190,220,50,['駅 → 公園 → …'],c.looks)+'<path d="M522 216 H545 V108 H525" fill="none" stroke="#486581" stroke-width="2.5" marker-end="url(#arrow)"/>'+box(302,294,220,60,['赤い停止ボタン','動作を止める'],c.good)+arrow(412,240,412,290)],
'conditions':['条件が真か偽か','x座標が0より大きい時だけ東側',box(176,70,210,48,['クリック'],c.event)+arrow(281,118,281,138)+'<path d="M281 137 L399 185 L281 233 L163 185 Z" fill="#d8f3df" stroke="#526d82" stroke-width="2"/>'+label(281,188,'x > 0 ?')+arrow(163,185,121,262)+arrow(399,185,445,262)+txt(say('偽')==='偽'?111:98,224,'偽')+txt(426,224,'真')+box(23,266,225,90,['x=-50 または 0','中央・西側です'],c.looks)+box(320,266,218,90,['x=50','東側です'],c.looks)],
'variables':['設定と更新','現在の値を読む、0で初期化する、1ずつ増やす',table(['操作','設定/更新','回数'],[['旗','0にする','0'],['クリック','1ずつ変える','1'],['クリック','1ずつ変える','2'],['旗','0にする','0']],[140,210,125])+box(40,343,482,57,['「1にする」は毎回1。「1ずつ変える」は加算。'],c.data)],
'logic-stop':['終了条件と更新条件','または／かつの違い、終了後の更新防止',table(['回数=3','中止=1','または','かつ'],[['偽','偽','偽','偽'],['真','偽','真','偽'],['偽','真','真','偽'],['真','真','真','真']],[120,120,120,120],28,63)+box(28,327,508,69,['終了：回数=3 または 中止=1','更新：回数<3 かつ 中止=1ではない'],c.good)],
'messages':['送る側と受け取る側','同じ名前のメッセージを選んで処理を分担',label(134,73,'案内ロボット')+label(426,73,'案内板')+box(29,100,210,54,['クリック'],c.event)+arrow(134,154,134,183)+box(29,187,210,68,['「案内」を送る'],c.event)+arrow(239,221,320,221)+box(324,187,210,68,['「案内」を受け取る'],c.event)+arrow(429,255,429,282)+box(324,287,210,63,['駅は右です'],c.looks)+txt(282,198,'合図','text-anchor="middle" font-size="15"')+txt(45,358,'別名の合図なら反応しない','font-size="17"')],
'lists':['順番・項目番号・長さ','駅を2回、公園を1回追加すると重複して3項目',table(['項目番号','値'],[['1','駅'],['2','駅'],['3','公園']],[190,260],50,69)+box(50,278,450,56,['長さ = 3　　1番目 = 駅'],c.data)+arrow(275,334,275,354)+box(50,358,450,56,['旗 → すべて削除 → 長さ 0'],c.good)],
'custom-blocks':['重複した処理を一つに','定義を1箇所変えると2箇所の呼び出しに反映',box(22,86,210,48,['旗の処理'],c.event)+box(22,212,210,48,['クリックの処理'],c.event)+arrow(127,134,127,151)+arrow(127,260,127,277)+box(22,155,210,48,['少し進んで案内'],c.looks)+box(22,281,210,48,['少し進んで案内'],c.looks)+arrow(232,179,321,190)+'<path d="M232 305 H275 V207 H321" stroke="#486581" stroke-width="2.5" fill="none" marker-end="url(#arrow)"/>'+box(325,167,215,48,['定義 少し進んで案内'],c.looks)+box(325,220,215,48,['30歩動かす'],c.motion)+box(325,273,215,48,['こちらです と言う'],c.looks)+txt(282,385,'呼び出し側は共通の定義を使う','text-anchor="middle" font-size="18"')],
'arguments':['引数：入力による動作の違い','20、50、0、負の距離を同じ定義で使う',box(25,92,190,55,['進む (20)'],c.looks)+box(25,184,190,55,['進む (50)'],c.looks)+box(25,276,190,55,['進む (-20)'],c.looks)+[119,211,303].map(y=>arrow(215,y,315,175)).join('')+box(319,147,215,57,['定義 進む (距離)'],c.looks)+arrow(426,204,426,230)+box(319,234,215,65,['(距離) 歩 動かす'],c.motion)+txt(280,392,'距離は呼び出すたびに渡された値','text-anchor="middle" font-size="18"')],
'debug-test':['予想と実際を比較して修正','旗で初期化されない不具合を再現・推定・再テスト',box(45,70,470,50,['旗 → クリック2回 → 旗'],c.event)+arrow(280,120,280,140)+box(45,145,225,54,['期待：回数0'],c.good)+box(290,145,225,54,['実際：回数2'],c.data)+arrow(280,202,280,226)+box(45,230,470,60,['原因の推定 → 最小修正'],c.plain)+arrow(280,290,280,314)+box(45,318,470,56,['同じ手順＋0・1・複数回で再テスト'],c.good)],
'touching':['触れている間と、触れた瞬間','駅に触れてから離れるまでの時間。ずっと調べると何度も増え、離れるまで待つと1回だけ増える',label(280,76,'駅に触れてから離れるまで')+box(150,92,260,44,['触れている'],c.logic)+arrow(30,114,146,114)+arrow(414,114,530,114)+label(120,190,'ずっと調べる')+[0,1,2,3,4,5].map(i=>box(152+i*43,208,38,42,['+1'],c.data)).join('')+label(471,235,'数えすぎ')+label(120,300,'離れるまで待つ')+box(152,318,38,42,['+1'],c.data)+box(195,318,215,42,['離れるまで待つ'],c.control)+label(471,345,'1回')+txt(280,404,'右へ進むほど時間がたつ','text-anchor="middle" font-size="16"')],
'ask-answer':['答えを順に比べる','質問の答えを駅、公園と順に比べ、どちらでもなければ入力のしかたを伝える',box(155,62,250,46,['聞いて待つ → 答え'],c.motion)+arrow(280,108,280,130)+box(175,134,210,48,['答え = 駅 ?'],c.logic)+arrow(175,158,132,232)+txt(112,196,'はい')+arrow(280,182,280,212)+txt(290,202,'いいえ')+box(200,216,210,48,['答え = 公園 ?'],c.logic)+box(22,236,160,56,['駅は右です'],c.looks)+arrow(240,264,240,314)+txt(188,300,'はい')+arrow(370,264,420,314)+txt(414,290,'いいえ')+box(130,318,170,56,['公園は左です'],c.looks)+box(320,318,222,56,['駅か公園と入力してね'],c.good)+txt(280,412,'空欄や「えき」は、右下の案内になる','text-anchor="middle" font-size="17"')],
'random-costume':['選んだ番号を一度だけ残す','乱数を変数に一度だけ入れ、同じ番号で絵とセリフを選ぶ',box(25,82,160,62,['1から3までの','乱数'],c.logic)+arrow(185,113,216,113)+box(220,82,150,62,['行き先番号','例：2'],c.data)+arrow(370,100,406,88)+arrow(370,126,406,150)+box(410,62,125,46,['公園の絵'],c.looks)+box(410,130,125,46,['公園へ行こう'],c.looks)+table(['番号','絵','セリフ'],[['1','駅','駅へ行こう'],['2','公園','公園へ行こう'],['3','図書館','図書館へ行こう']],[90,140,230],45,200)+txt(280,428,'絵とセリフで別々に選ぶと、食い違うことがある','text-anchor="middle" font-size="16"')],
'plan':['計画：入力 → 処理 → 結果','クイズの例。最小の機能とテスト条件を先に決める',row([['答えを押す'],['正誤を判定'],['結果を表示']],100)+box(45,214,470,70,['必要なデータ：得点（初期値0）','部品または案内担当を決める'],c.data)+box(45,316,470,75,['通常：正解・不正解／境界：0点','再開始：得点0、最初の問題'],c.good)],
'build':['最小版から制作版へ','機能を一つ足すごとに実行・確認・保存',row([['入力と反応'],['値と初期化'],['条件・分担']],94)+box(45,213,470,58,['各段階：実行 → 比較 → 保存'],c.good)+arrow(280,271,280,299)+box(45,304,470,71,['制作版SB3','通常・境界・再開始を試す'],c.plain)],
'present':['試用の前後を記録する','同じ条件で比較し、改善版を別名保存',box(27,82,233,65,['改善前のSB3','終了後の操作が不明'],c.plain)+arrow(260,114,299,114)+box(303,82,233,65,['改善後のSB3','旗で再開と表示'],c.good)+box(27,190,233,65,['試用：迷った点','観察結果を記録'],c.data)+box(303,190,233,65,['同じ条件で再試用','効果・残った課題'],c.data)+arrow(143,147,143,185)+arrow(419,147,419,185)+box(45,310,470,66,['前後のSB3と記録を残す','改善版を開き直して確認'],c.good)]
});
/** Another edition passes its translation and folder; the returned title and alt stay in Japanese. */
export async function figures(translate=s=>s,target='story/lessons/figures'){
 say=translate;const drawn=specs();
 await fs.mkdir(target,{recursive:true});
 for(const [id,[title,alt,content]] of Object.entries(drawn)){
  // Consistent 560 × 445 logical canvas; text and math remain accessible.
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="560" height="445" viewBox="0 0 560 445" role="img" aria-label="${esc(say(alt))}"><title>${esc(say(title))}</title><desc>${esc(say(alt))}</desc><defs><marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="#486581"/></marker></defs><rect width="560" height="445" rx="12" fill="#fff"/><g font-family="system-ui, sans-serif" font-size="17" fill="#172f45">${txt(280,38,title,'text-anchor="middle" font-size="24" font-weight="bold"')}${content}</g></svg>\n`;
  await fs.writeFile(target+'/'+id+'.svg',svg);
 }
 return Object.fromEntries(Object.entries(drawn).map(([id,[title,alt]])=>[id,{title,alt,file:'figures/'+id+'.svg'}]));
}
