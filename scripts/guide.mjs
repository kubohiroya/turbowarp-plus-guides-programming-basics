// とびだすガイドで指す場所と、操作した結果の図。定義は story/guide.json。
import fs from 'node:fs/promises';
import {unzipSync,strFromU8} from 'fflate';
export const guide=JSON.parse(await fs.readFile('story/guide.json','utf8'));
/** 名前（code.workspace など）はそのまま、{block,nth,input} は完成例のブロックIDに直す。 */
export async function resolvePoint(id,point){
 if(typeof point==='string')return point;
 // 会話用の作品だけにある「実習スタートを送る」。全スプライトの旗の処理を始める。
 if(point.block==='puraSend')return {block:'puraSend'};
 const project=JSON.parse(strFromU8(unzipSync(await fs.readFile('docs/practice/'+id+'-example.sb3'))['project.json']));
 const found=Object.entries(project.targets[1].blocks).filter(([,b])=>!b.shadow&&b.opcode===point.block)
  .sort(([a],[b])=>a.slice(1)-b.slice(1))[point.nth??0];
 if(!found)throw Error(id+': guide block not found '+JSON.stringify(point));
 return {block:found[0],...(point.input?{input:point.input}:{})};
}
/** 使い方の場面に足す台詞：プラが指して頼み、モコが結果を図で見せる。 */
export async function guideSpeeches(id){
 const assets={},speeches=[];
 for(const [i,step] of guide[id].entries()){
  const asset='guideResult'+(i+1),file='figures/guide/'+id+'-'+(i+1)+'.svg';
  await fs.access('story/lessons/'+file).catch(()=>{throw Error('Missing '+file+': run npm run figures:guide')});
  assets[asset]={kind:'image',file};
  const say=(actor,line,text,rest)=>({[actor+'.say']:{text,waitFor:'advance',anchor:'guide'+(i+1)+line,styles:[actor.toLowerCase()],...rest}});
  speeches.push(say('Pura','Ask',step.ask,{point:await resolvePoint(id,step.point)}),
   say('Moko','Result',step.see,{figure:{asset,alt:step.figure.alt,caption:step.figure.title}}));
 }
 return {assets,speeches};
}
