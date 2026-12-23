// The headset pose and the controllers share the same tracking origin.
// Browser overlays (including the diary dialog) are not part of an XR frame.
export function createGraveVR(T,origin,pack,tokens,names){
 const head=new T.PerspectiveCamera();
 origin.add(head);
 function track(pose){
  const {position:p,orientation:q}=pose.transform;
  head.position.set(p.x,p.y,p.z);
  head.quaternion.set(q.x,q.y,q.z,q.w)
 }

 function panel(parent,width,height,w,h,x,y,z){
  const c=document.createElement('canvas');c.width=width;c.height=height;
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
  const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({
   map,toneMapped:false,transparent:true,depthWrite:false,depthTest:false,fog:false
  }));
  mesh.position.set(x,y,z);mesh.renderOrder=980;mesh.visible=false;parent.add(mesh);
  const a=c.getContext('2d');a.textAlign='center';a.textBaseline='middle';
  function paint(){
   a.clearRect(0,0,width,height);a.fillStyle='#160f0cf5';a.fillRect(0,0,width,height);
   a.strokeStyle='#cfa465';a.lineWidth=5;a.strokeRect(4,4,width-8,height-8);
   a.fillStyle='#ffe2a5';map.needsUpdate=true
  }
  return {mesh,a,paint}
 }

 // Reuse the seven models without consuming any of the eight tool slots.
 let shelf,models,signature='';
 function inventory(state){
  if(!state.taken){if(shelf)shelf.mesh.visible=false;return}
  if(!shelf){
   shelf=panel(pack,576,960,.47,.782,.6,0,.1);
   models=tokens.map(({root,gift})=>{
    const model=root.clone();model.position.set(0,0,0);model.visible=true;
    const box=new T.Box3().setFromObject(model),size=box.getSize(new T.Vector3());
    const scale=.068/Math.max(size.x,size.y,size.z);
    model.scale.setScalar(scale);model.position.copy(box.getCenter(new T.Vector3())).multiplyScalar(-scale);
    model.position.add(new T.Vector3(-.174,(480-150-121*gift)*.782/960,.025));
    model.traverse(o=>{if(o.isMesh){
     o.material=new T.MeshBasicMaterial({color:o.material.color,transparent:true,depthTest:false,depthWrite:false,toneMapped:false,fog:false});
     o.renderOrder=981
    }});
    shelf.mesh.add(model);return {model,gift}
   })
  }
  shelf.mesh.visible=true;
  const key=state.taken+'-'+state.mask;if(signature===key)return;signature=key;
  shelf.paint();const a=shelf.a;
  a.font='bold 41px Georgia';a.fillText('Oggetti delle tombe',288,52,530);
  for(const {model,gift} of models){
   const y=150+121*gift,bit=1<<gift;
   model.visible=!!(state.taken&bit);
   a.fillStyle='#5e4930';a.fillRect(24,y-60,528,2);
   if(!model.visible){a.fillStyle='#baab96';a.font='34px Georgia';a.fillText('—',300,y);continue}
   a.fillStyle='#fff0cc';a.font='bold 43px Georgia';a.fillText(names[gift],333,y-19,380);
   a.fillStyle=state.mask&bit?'#89dfba':'#f3bf7c';a.font='33px sans-serif';
   a.fillText(state.mask&bit?'Consegnato':'Nello zaino',333,y+26)
  }
 }

 let message,last='';
 function caption(text){
  if(!text){if(message)message.mesh.visible=false;return}
  message??=panel(head,1536,272,1.43,.253,0,.36,-1.45);
  message.mesh.visible=true;if(text===last)return;last=text;
  message.paint();const a=message.a,lines=[];let line='';
  a.font='bold 39px Georgia';
  for(const word of text.split(/\s+/)){
   const next=line?line+' '+word:word;
   if(line&&a.measureText(next).width>1460){lines.push(line);line=word}else line=next
  }
  if(line)lines.push(line);
  const step=Math.min(51,236/lines.length);
  a.font='bold '+Math.min(39,step*.82)+'px Georgia';
  lines.forEach((s,i)=>a.fillText(s,768,136+(i-(lines.length-1)/2)*step,1460))
 }

 // Same signal as the diary, selected by ray instead of an HTML dialog.
 let board,sequence=[],retry=false;
 const ray=new T.Raycaster(),words=['Casco','Campana','Piccone'];
 function resetSignal(){if(board)board.mesh.visible=false;sequence=[];retry=false}
 function paintSignal(){
  board.paint();const a=board.a;
  a.font='bold 47px Georgia';a.fillText('Pozzo XVII · Segnale di fine turno',600,58,1150);
  for(let i=0;i<3;i++){
   a.fillStyle='#51341f';a.fillRect(24+i*390,112,372,136);
   a.fillStyle='#ffe3ac';a.fillText(words[i],210+i*390,180)
  }
  a.font='36px Georgia';
  a.fillText(retry?'Segnale errato · Riprova':sequence.join(' · ')||'Punta un comando e premi il grilletto',600,306,1140)
 }
 function signal(controller,unlock){
  board??=panel(head,1200,360,1.17,.351,0,0,-1.36);
  if(!board.mesh.visible){board.mesh.visible=true;paintSignal()}
  if(!controller)return null;
  controller.updateWorldMatrix(true,false);board.mesh.updateWorldMatrix(true,false);
  ray.setFromXRController(controller);
  const hit=ray.intersectObject(board.mesh,false)[0];
  const x=hit?.uv.x*1200-24,y=(1-hit?.uv.y)*360,i=Math.floor(x/390);
  if(!hit||y<112||y>248||i<0||i>2||x%390>372)return {label:'Batti il segnale con il grilletto'};
  return {label:words[i],object:board.mesh,rayDistance:hit.distance,action(){
   retry=false;sequence.push(words[i]);
   if(sequence.length===3){
    if(sequence.join()==='Campana,Piccone,Casco'){resetSignal();unlock();return}
    sequence=[];retry=true
   }
   paintSignal()
  }}
 }
 return {head,track,inventory,caption,signal,resetSignal,get signaling(){return !!board?.mesh.visible}}
}
