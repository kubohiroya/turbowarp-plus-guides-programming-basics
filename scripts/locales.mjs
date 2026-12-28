// 英語版の訳のうち、この講座だけのもの（実習ページと図）。共通の仕組みはテンプレートの src/i18n.mjs。
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import YAML from 'yaml';
import {Catalog,readLocales} from '@kubohiroya/turbowarp-plus-guides-template/src/i18n.mjs';
const read=async file=>YAML.parse(await fs.readFile(file,'utf8'),{uniqueKeys:true});
/** finish() は、原文がなくなって使われていない訳を見つけたら止める。 */
const catalog=(where,own,...shared)=>{
 const result=new Catalog(where,...shared,own);
 result.finish=()=>assert.deepEqual(result.unused(own),[],where+': unused translations');
 return result;
};
export async function locales(){
 return Promise.all((await readLocales('.')).map(async locale=>{
  const folder='story/locales/'+locale,shared=(await read(folder+'/common.yml')).strings;
  const figures=await read(folder+'/practice/figures.yml'),page=(await read(folder+'/practice/page.yml')).strings;
  return {locale,folder,pageWords:page,
   drawings:catalog(locale+' diagrams',figures.diagrams),
   /** 実習ページと、その単元の作品に使う言葉。 */
   unit:async id=>catalog(`${locale}/practice/${id}`,(await read(`${folder}/practice/${id}.yml`)).strings,shared,(await read(`${folder}/${id}.yml`)).strings,page),
   results:async id=>catalog(`${locale} results`,figures.results,shared,(await read(`${folder}/${id}.yml`)).strings,(await read(`${folder}/practice/${id}.yml`)).strings)};
 }));
}
