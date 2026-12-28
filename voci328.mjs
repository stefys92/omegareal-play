// One dialogue channel per level. Cinematic cues follow the scene clock on resume.
export function dialogue(context,volume){
 const files=new Map();
 let current=null,node,gain,offset=0,start=0,paused=false,queue=[];
 function preload(id){
  if(!files.has(id))files.set(id,fetch(new URL('./voci328/'+id+'.mp3',import.meta.url))
   .then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()})
   .catch(err=>{files.delete(id);console.warn(id,err);return null}));
  return files.get(id)
 }
 function detach(){
  if(node){node.onended=null;node.stop();node.disconnect();node=null}
  gain?.disconnect();gain=null
 }
 function stop(){detach();current=null;queue=[];offset=0}
 function next(){detach();current=null;offset=0;if(queue.length)play(...queue)}
 function resume(){
  if(!current?.buffer||paused||node)return;
  const {ac,buffer}=current;
  if(offset>=buffer.duration)return next();
  node=ac.createBufferSource();node.buffer=buffer;
  gain=ac.createGain();gain.gain.value=volume();
  node.connect(gain);gain.connect(ac.destination);
  start=ac.currentTime-offset;node.onended=next;node.start(0,offset)
 }
 async function play(id,...rest){
  stop();queue=rest;
  const cue=current={id,ac:context()};
  if(!cue.ac)return next();
  try{
   const bytes=await preload(id);
   if(current!==cue)return;
   if(!bytes)return next();
   cue.buffer=await cue.ac.decodeAudioData(bytes.slice(0));
   if(current===cue)resume()
  }catch(err){console.warn(id,err);if(current===cue)next()}
 }
 function pause(value){
  paused=value;
  if(paused&&node){offset=current.ac.currentTime-start;detach()}
  if(!paused)resume();
  if(gain&&gain.gain.value!==volume())gain.gain.value=volume()
 }
 function sync(time){
  if(!current||paused)return;
  if(node&&Math.abs(current.ac.currentTime-start-time)<.12)return;
  detach();offset=time;resume()
 }
 return {get id(){return current?.id},
  pending(prefix){return !!current?.id.startsWith(prefix)||queue.some(id=>id.startsWith(prefix))},preload,play,stop,pause,sync,
  append(...ids){if(current)queue.push(...ids);else play(...ids)}}
}
