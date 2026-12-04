import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {matchesWord,scoreDefinition} from '../dist/core.js';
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
