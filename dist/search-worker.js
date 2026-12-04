import {matchesWord,scoreDefinition} from './core.js';
import {DICTIONARIES,dictionaryFor} from './dictionaries.js';
const dictionaries={};
async function load(lang){
 if(dictionaries[lang])return;
 if(!DICTIONARIES.some(d=>d.code===lang))throw Error('Choose a supported dictionary.');
 const response=await fetch(new URL(`data/${lang}.json.gz`,import.meta.url));if(!response.ok)throw Error('The dictionary could not be downloaded. Please try again.');
 const stream=response.body.pipeThrough(new DecompressionStream('gzip'));
 dictionaries[lang]=JSON.parse(await new Response(stream).text());
}
self.onmessage=async({data})=>{
 const {id,languages,letters,repeat,extra,topics}=data;
 try{
  // Release dictionaries that are no longer selected rather than retaining every language.
  for(const lang of Object.keys(dictionaries))if(!languages.includes(lang))delete dictionaries[lang];
  let loaded=0;
  await Promise.all(languages.map(async lang=>{
   await load(lang);loaded++;
   self.postMessage({id,progress:'Loaded '+dictionaryFor(lang).name+' dictionary ('+loaded+' of '+languages.length+')…'});
  }));let found=[];
  for(const lang of languages){const rows=dictionaries[lang];for(let n=0;n<rows.length;n++){
   const [word,description,pos,source]=rows[n];if(!matchesWord(word,letters,repeat,extra))continue;
   const scored=scoreDefinition(word,description,topics);
   found.push({id:`${lang}:${n}`,word,description,pos,source,lang,...scored});
  }}
  found.sort((a,b)=>b.score-a.score||a.word.length-b.word.length||a.word.localeCompare(b.word));
  self.postMessage({id,results:found,counts:Object.fromEntries(languages.map(l=>[l,dictionaries[l].length]))});
 }catch(error){self.postMessage({id,error:error.message});}
};
