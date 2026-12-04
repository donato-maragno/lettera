import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {matchesWord,scoreDefinition} from '../dist/core.js';
import {DICTIONARIES,sourceFor,definitionLanguageFor} from '../dist/dictionaries.js';
test('all four combinations of letter rules',()=>{
 assert.equal(matchesWord('rat','art',false,false),true);
 assert.equal(matchesWord('tart','art',false,false),false);
 assert.equal(matchesWord('tart','art',true,false),true);
 assert.equal(matchesWord('water','art',false,true),true);
 assert.equal(matchesWord('starter','art',false,true),false);
 assert.equal(matchesWord('starter','art',true,true),true);
 assert.equal(matchesWord('water','art',true,false),false);
 assert.equal(matchesWord('ar','art',true,true),false);
});
test('multiplicity, accents, order and empty queries',()=>{
 assert.equal(matchesWord('ar','aar',true,true),false);
 assert.equal(matchesWord('ara','aar',false,false),true);
 assert.equal(matchesWord('aarra','aar',false,false),false);
 assert.equal(matchesWord('città','act',true,true),true);
 assert.equal(matchesWord('città','citta',false,false),true);
 assert.equal(matchesWord('Art','t r a',false,false),true);
 assert.equal(matchesWord('rat','',true,true),false);
});
test('topic ranking reads English and Italian definitions',()=>{
 assert.ok(scoreDefinition('x','A tree growing in a forest beside water.',['nature']).score>scoreDefinition('x','A mechanical instrument.',['nature']).score);
 assert.ok(scoreDefinition('x','(botanica) albero della foresta.',['nature']).score>0);
 assert.equal(scoreDefinition('x','A heart, not an art object.',['art']).tag,'Art & design');
 assert.equal(scoreDefinition('x','The heart.',['art']).tag,'Dictionary match');
});
test('bundled dictionaries contain real definitions and exact anagrams',()=>{
 for(const lang of ['en','it']){const rows=JSON.parse(gunzipSync(readFileSync(new URL('../dist/data/'+lang+'.json.gz',import.meta.url))));assert.ok(rows.length>80000);assert.ok(rows.every(r=>typeof r[0]==='string'&&r[1].length>0));assert.ok(rows.some(r=>r[0]===(lang==='en'?'art':'arte')));const results=rows.filter(r=>matchesWord(r[0],'art',false,false));assert.ok(lang==='it'||results.some(r=>r[0]==='rat'));}
});
test('all eight dictionaries match their declared counts and have usable source definitions',()=>{
 const manifest=JSON.parse(readFileSync(new URL('../dist/data/manifest.json',import.meta.url)));
 assert.equal(DICTIONARIES.length,8);
 const examples={en:'art',it:'arte',es:'amor',de:'Wald',fr:'forêt',pt:'amor',nl:'kunst',pl:'miłość'};
 for(const d of DICTIONARIES){
  const rows=JSON.parse(gunzipSync(readFileSync(new URL('../dist/data/'+d.code+'.json.gz',import.meta.url))));
  assert.equal(rows.length,manifest[d.code],d.name+' count');
  assert.ok(rows.every(r=>typeof r[0]==='string'&&typeof r[1]==='string'&&r[1].length>0),d.name+' definitions');
  assert.ok(rows.some(r=>r[0]===examples[d.code]),d.name+' example word');
  if(d.kaikki)assert.ok(rows.every(r=>r[3]==='wiktionary'),d.name+' provenance');
 }
});
test('accented and capitalized words preserve display spelling and match letter constraints',()=>{
 assert.equal(matchesWord('Wald','wald',false,false),true);
 assert.equal(matchesWord('forêt','foret',false,false),true);
 assert.equal(matchesWord('corazón','corazon',false,false),true);
 assert.equal(matchesWord('coração','coracao',false,false),true);
 assert.equal(matchesWord('Straße','straße',false,false),true);
 assert.equal(matchesWord('Straße','strasse',false,false),false);
 assert.equal(matchesWord('miłość','miłość',false,false),true);
});
test('foreign words link to their actual dictionary section and declare the definition language',()=>{
 const row={lang:'de',word:'Straße',source:'wiktionary'};
 assert.equal(definitionLanguageFor(row),'en');
 assert.equal(definitionLanguageFor({lang:'it'}),'it');
 assert.ok(sourceFor(row).url.endsWith('Stra%C3%9Fe#German'));
 assert.ok(sourceFor(row).credit.includes('CC BY-SA 4.0'));
 assert.ok(sourceFor({lang:'fr',word:'forêt',source:'wiktionary'}).url.endsWith('for%C3%AAt#French'));
});
