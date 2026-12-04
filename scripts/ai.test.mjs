import test from 'node:test';
import assert from 'node:assert/strict';
import {rankWithLocalAI,LocalAI,REVIEW_LIMIT} from '../dist/ai.js';
const rows=[{id:'en:1',word:'art',description:'The creation of beautiful things.',tag:'Art & design'},{id:'it:2',word:'arte',description:'Attività artistica.',tag:'Art & design'},{id:'en:3',word:'rat',description:'A rodent.',tag:'Dictionary match'}];
const reply=ranking=>({choices:[{message:{content:JSON.stringify({ranking})}}]});
test('local AI reorders real entries, preserves meanings, deduplicates and retains remaining matches',async()=>{
 let request;
 const model={complete:async options=>{request=options;return reply([1,1,300,-1,'0']);}};
 const result=await rankWithLocalAI(rows,['art'],model);
 assert.deepEqual(result.map(r=>r.id),['it:2','en:1','en:3']);
 assert.equal(result[0].description,rows[1].description);
 assert.equal(result[0].ai,true);
 assert.deepEqual(JSON.parse(request.messages[1].content).interests,['Art & design']);
 assert.equal(request.extra_body.enable_thinking,false);
 assert.equal(request.response_format.type,'json_object');
 assert.deepEqual(JSON.parse(request.response_format.schema).properties.ranking.items.enum,[0,1,2]);
});
test('model context is bounded for a small browser model',async()=>{
 const large=Array.from({length:100},(_,i)=>({id:String(i),word:'art',description:'x'.repeat(5000)}));
 await rankWithLocalAI(large,[],{complete:async options=>{
  const entries=JSON.parse(options.messages[1].content).entries;
  assert.equal(entries.length,REVIEW_LIMIT);assert.ok(entries.every(r=>r.meaning.length<=420));return reply([0]);
 }});
});
test('bad output is surfaced for a transparent dictionary fallback',async()=>{
 await assert.rejects(rankWithLocalAI(rows,['art'],{complete:async()=>reply([])}),/no usable ranking/);
 await assert.rejects(rankWithLocalAI(rows,['art'],{complete:async()=>reply([100])}),/no matching entries/);
 assert.deepEqual(await rankWithLocalAI([],[],{complete:()=>{throw Error('Should not run');}}),[]);
});
test('worker loads model, reports progress, completes inference and releases resources',async()=>{
 let worker,progress=0;
 const model=new LocalAI(()=>worker={terminate(){this.stopped=true;},postMessage(message){queueMicrotask(()=>{
  if(message.type==='load')this.onmessage({data:{id:message.id,progress:{progress:.5,text:'Loading'}}});
  this.onmessage({data:{id:message.id,result:message.type==='rank'?reply([0]):{modelId:'qwen'}}});
 });}});
 await model.load(()=>progress++);assert.equal(progress,1);assert.equal(model.ready,true);
 assert.deepEqual((await model.complete({})).choices[0].message.content,JSON.stringify({ranking:[0]}));
 model.dispose();assert.equal(worker.stopped,true);assert.equal(model.ready,false);
 await assert.rejects(model.complete({}),/Enable free AI first/);
});
test('cancelled downloads reject pending work and leave the model disabled',async()=>{
 const model=new LocalAI(()=>({postMessage(){},terminate(){}}));
 const loading=model.load();model.dispose('Cancelled by visitor');
 await assert.rejects(loading,/Cancelled by visitor/);assert.equal(model.ready,false);assert.equal(model.pending.size,0);
});
