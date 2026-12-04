let engine=null;
self.onmessage=async({data})=>{
 const {id,type}=data;
 try{
  if(type==='load'){
   if(!navigator.gpu)throw new Error('Free AI needs a WebGPU-enabled browser. Dictionary search still works.');
   const adapter=await navigator.gpu.requestAdapter();
   if(!adapter)throw new Error('No compatible GPU was found. Try a current browser with hardware acceleration enabled.');
   const modelId=adapter.features.has('shader-f16')?'Qwen3-0.6B-q4f16_1-MLC':'Qwen3-0.6B-q4f32_1-MLC';
   const {CreateMLCEngine}=await import('./vendor/web-llm-0.2.89.js');
   engine=await CreateMLCEngine(modelId,{
    initProgressCallback:progress=>self.postMessage({id,progress}),
    logLevel:'ERROR'
   },{context_window_size:4096});
   self.postMessage({id,result:{modelId}});
  }else if(type==='rank'){
   if(!engine)throw new Error('The model is not loaded.');
   const result=await engine.chat.completions.create(data.options);
   self.postMessage({id,result});
  }else throw new Error('Unknown AI request.');
 }catch(error){self.postMessage({id,error:error.message||'Free AI could not start on this device.'});}
};
