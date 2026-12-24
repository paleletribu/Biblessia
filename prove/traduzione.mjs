// Prova del modello inglese -> italiano: node prove/traduzione.mjs
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {BatchTranslator,TranslatorBacking} from '@browsermt/bergamot-translator/translator.js';
const leggi=f=>{const b=gunzipSync(readFileSync('motore/enit/'+f));return b.buffer.slice(b.byteOffset,b.byteOffset+b.length);};
class Locale extends TranslatorBacking{
  async loadModelRegistery(){return [{from:'en',to:'it',files:{}}];}
  async loadTranslationModel(){return {model:leggi('model.bin.gz'),shortlist:leggi('lex.bin.gz'),vocabs:[leggi('vocab.spm.gz')],qualityModel:null,config:{}};}
}
const T=new BatchTranslator({},new Locale({}));
const frasi=[
 'The hands that had made the sun and stars were too small to reach the huge heads of the cattle.',
 'There is <i>really</i> a difference between the man who knows it and the man who does not.',
 'The word of God &lt;sic&gt; is <b>alive</b> &amp; active.',
 'He opened the door slowly, looked at the empty room, and said nothing. "Are you coming?" she asked. "I am not sure," he replied, "but I will try."',
 'It might be suggested, in a somewhat violent image, that nothing had happened in that fold or crack in the great grey hills except that the whole universe had been turned inside out.'];
const t0=Date.now();let n=0;
for(const text of frasi){const r=await T.translate({from:'en',to:'it',text,html:true,qualityScores:false});n+=text.split(' ').length;console.log('EN '+text+'\nIT '+r.target.text+'\n');}
const t1=Date.now();const lungo=Array(60).fill(frasi[4]);
await Promise.all(lungo.map((text,i)=>T.translate({from:'en',to:'it',text:text+' '+i,html:false,qualityScores:false})));
console.log('parole al minuto:',Math.round(60*frasi[4].split(' ').length/((Date.now()-t1)/60000)));
process.exit(0);
