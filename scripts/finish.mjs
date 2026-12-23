import {createHash} from 'node:crypto';
import fs from 'node:fs/promises';
for(const filename of ['docs/index.html','docs/talk-lessons/index.html','docs/practice-guide.html']){
 let html=await fs.readFile(filename,'utf8');
 html=html.replace('「単元を開く」でPlus Editorの会話と実習コードが開きます。','「単元を開く」でPlus Editorの会話と動きの見本が開きます。自分で組む標準Scratch実習は、各単元の「自分で組む実習・完成例」から開いてください。')
 if(filename.endsWith('talk-lessons/index.html')){
  html=html.replaceAll('実習のみ（緑の旗）','動きの見本SB3（緑の旗）').replaceAll('実験手順・解答例','自分で組む実習・完成例');

 }
 await fs.writeFile(filename,html);
}

const path='docs/talk-lessons/build-manifest.json';
const manifest=JSON.parse(await fs.readFile(path,'utf8'));
for(const file of Object.keys(manifest.files))manifest.files[file]=createHash('sha256').update(await fs.readFile(file)).digest('hex');
await fs.writeFile(path,JSON.stringify(manifest,null,2)+'\n');
