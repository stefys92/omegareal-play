import {createBackpack} from './assets/menu/pack302.js?v=323';
import before from './edward-25b.mjs';
import after from './edward-615.mjs';

export function makeEdward(ctx,board){
 const {T}=ctx,table=board.group,seat=board.crownPoint.parent;
 const pieces=table.children.filter(o=>o!==seat);
 const assembly=new T.Group();assembly.name='Scacchiera di Edward';
 table.add(assembly);assembly.add(...pieces);
 const stage=new T.Group();stage.name='Edward';table.add(stage);
 const loader=new T.TextureLoader();
 function pose(url){
  const map=loader.load(url);map.colorSpace=T.SRGBColorSpace;
  const mat=new T.SpriteMaterial({map,transparent:true,opacity:0,depthWrite:false,toneMapped:false,fog:false});
  // The face is still. Clear the painted crown as its 3D counterpart takes over.
  const release={value:0};mat.userData.release=release;
  mat.onBeforeCompile=shader=>{
   shader.uniforms.release=release;
   shader.fragmentShader='uniform float release;\n'+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    float edge=vMapUv.y+.011*sin(vMapUv.x*37.)+.006*sin(vMapUv.x*81.);
    diffuseColor.a*=1.-release*${url===before?'smoothstep(.824,.882,edge)':'(1.-smoothstep(.41,.54,edge))'};
   `);
  };
  mat.customProgramCacheKey=()=>url===before?'edward-head':'edward-offer';
  const ghost=new T.Sprite(mat);ghost.renderOrder=12;stage.add(ghost);return ghost
 }
 const king=pose(before),thief=pose(after);
 const ease=(v,a,b)=>T.MathUtils.smootherstep(v,a,b);
 let opacity=0,playing=false,bag,lid,jewel,boardAlpha=1;
 const replacements=new Map();
 function dissolve(a){
  if(a===boardAlpha)return;
  boardAlpha=a;assembly.visible=a>0;
  if(a===1){
   for(const [mesh,old] of replacements){mesh.material.dispose();mesh.material=old;if(old.isShaderMaterial)mesh.visible=true}
   replacements.clear()
  }
  for(const part of pieces){

   if(a===0){if(part.visible){part.userData.edwardHidden=true;part.visible=false}continue}
   if(part.userData.edwardHidden){part.visible=true;delete part.userData.edwardHidden}
   if(a===1)continue;
   part.traverse(o=>{
    if(!o.isMesh||!o.material.visible)return;
    if(!replacements.has(o)){
     const old=o.material;
     replacements.set(o,old);
     o.material=old.clone();o.material.transparent=true;o.material.depthWrite=false
    }
    o.material.opacity=replacements.get(o).opacity*a;
    if(o.material.isShaderMaterial)o.visible=a>.45
   })
  }
 }
 function portrait(alpha,mix,h,y,z,x=0){
  opacity=alpha;
  king.material.userData.release.value=thief.material.userData.release.value=0;
  for(const [o,w] of [[king,1-mix],[thief,mix]]){
   o.position.set(x,y,z);o.scale.set(.8*h,h,1);
   o.material.opacity=alpha*w;o.visible=alpha*w>.001
  }
 }
 function prepare(){
  if(!bag){
   bag=createBackpack(T).root;stage.add(bag);
   const shell=bag.children[0];lid=bag.children[1];
   for(const o of shell.children)if(o.isGroup)o.visible=false;
   for(const o of bag.children.slice(2))o.visible=false;
   const panel=new T.Mesh(new T.BoxGeometry(.535,.39,.032),shell.children[0].material);
   panel.position.set(0,-.116,.153);shell.add(panel);
   bag.rotation.x=.14
  }
  if(!jewel){
   const src=ctx.tokens.find(t=>t.gift===0).root;
   const best=src.children.find(m=>m.userData.detail===0)||src.children[0];
   if(best){
    jewel=new T.Group();const copy=best.clone();copy.visible=true;jewel.add(copy);
    jewel.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.emissive?.setHex(0x9d621c);o.material.emissiveIntensity=.85}});
    stage.add(jewel)
   }
  }
 }
 function shot(cam,t,won,flash){
  king.material.depthTest=true;
  const rise=won ? 1:ease(t,0,.85),drop=won ? ease(t,.04,1.65):0;
  const fade=won ? 1-ease(t,5.55,7.15):1;
  const pull=won ? ease(t,2.4,4.2):0;
  cam.position.set(41.8-.18*pull,-2.05+.14*pull,-5.51);
  cam.lookAt(43.1,-2.15-.14*pull,-5.51);
  cam.fov=T.MathUtils.radToDeg(2*Math.atan(Math.max(.58,.448/cam.aspect)));cam.updateProjectionMatrix();
  portrait(.95*rise*fade,won ? ease(t,.49,1.24):0,1.06,.53-.2*(1-rise)+.012*Math.sin(2.6*t),-.45);
  flash.position.set(42.49,-2.05,-5.51);flash.intensity=1.5*fade*rise;flash.distance=2.7;
  if(!won)return;
  prepare();
  const show=ease(t,2.68,3.54)*(1-ease(t,5.4,6.1)),open=ease(t,3.24,3.94)-ease(t,4.87,5.44);
  bag.visible=show>.001;bag.scale.setScalar(.48*show);
  bag.position.set(.085,.20,.16);lid.rotation.x=-2.54*open;
  if(jewel){
   const flight=ease(t,3.18,4.86);
   const move=flight>0,side=Math.sin(drop*Math.PI);
   const lift=ease(drop,.015,.11),give=ease(drop,.82,.97);
   king.material.userData.release.value=lift;
   thief.material.userData.release.value=1-give+ease(t,3.18,3.48);
   jewel.visible=move?flight<.99:drop>.015&&drop<.97;
   const k=move ? .71*(1-ease(flight,.76,.99))*(1-.63*flight)*ease(t,3.18,3.43) : .71*lift*(1-give);
   jewel.scale.setScalar(k);
   jewel.position.set(move ? .085*flight-.23*Math.sin(Math.PI*flight):.32*side,
    move ? .42+.37*Math.sin(Math.PI*flight)-.22*flight:.96+.19*side-.55*drop,
    move?-.4+.56*ease(flight,0,.68):-.39+.17*side);
   jewel.rotation.y=t*1.1
  }

  dissolve(fade)
 }
 // The board methods invoke this.onVoice on exit. Keep the receiver through
 // both wrappers, including the automatic exit on the eighth queen.
 const begin=board.begin.bind(board),exit=board.exit.bind(board);
 board.begin=api=>{playing=true;king.material.depthTest=false;begin(api)};
 board.exit=()=>{playing=false;king.material.depthTest=true;exit()};
 board.at=[42.865,-2.62,-5.51];board.span=1.52;board.ratio=.96;
 function frame(time,dt,done,kind){
  if(kind==='challenge'||kind==='crown')return;
  dissolve(done?0:1);
  if(bag)bag.visible=false;if(jewel)jewel.visible=false;
  if(done){portrait(0,0,1,0,0);return}
  // Let the spirit hover beside his bones, with room for the crown.
  if(playing||opacity>0)portrait(playing?.92:Math.max(0,opacity-dt*1.35),0,.47,.19+.008*Math.sin(time*.002),-.665,-.554)
 }
 function reset(done){
  playing=false;portrait(0,0,1,0,0);
  if(bag)bag.visible=false;if(jewel)jewel.visible=false;
  dissolve(1);dissolve(done?0:1)
 }
 reset(false);
 return {frame,shot,reset}
}
