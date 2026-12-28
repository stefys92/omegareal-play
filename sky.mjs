import * as T from 'three';
let queued;
export function prepare(){
 if(queued)return queued;
 const video=document.createElement('video');video.muted=true;video.loop=false;video.defaultPlaybackRate=.78;video.playsInline=true;video.preload='auto';
 video.defaultMuted=true;video.src='assets/anime/ascensione318.mp4';video.load();
 return queued=video
}
export function spirits(parent,start,end){
 const video=prepare();queued=null;video.playbackRate=.78;video.play().catch(()=>{});
 const movie=new T.VideoTexture(video);movie.generateMipmaps=false;
 function portrait(star,i,tint){
  const material=new T.ShaderMaterial({
   uniforms:{film:{value:movie},tile:{value:new T.Vector2(i%4,1-Math.floor(i/4))},ink:{value:new T.Color(tint)},clock:{value:0}},transparent:true,depthWrite:false,
   vertexShader:`varying vec2 v;void main(){v=uv;vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);p.xy+=position.xy*length(modelMatrix[0].xyz);gl_Position=projectionMatrix*p;}`,
   fragmentShader:`uniform float clock;uniform sampler2D film;uniform vec2 tile;uniform vec3 ink;varying vec2 v;
    void main(){
     vec2 st=v;st.x+=.018*sin(st.y*13.+clock*2.)*pow(1.-v.y,2.);
     vec3 c=texture2D(film,(tile+clamp(st,.002,.998))/vec2(4.,2.)).rgb;
     float green=c.g-max(c.r,c.b);
     float matte=1.-smoothstep(.037,.184,green)*smoothstep(.14,.37,c.g);
     c.g=min(c.g,max(c.r,c.b)+.014);
     float l=dot(c,vec3(.31,.59,.1));
     float alpha=smoothstep(.001,.028,l)*matte*smoothstep(.02,.31,v.y)*(1.-smoothstep(.85,1.,v.y))*(1.-smoothstep(.32,.5,abs(v.x-.5)));
     vec3 glow=mix(vec3(l)*vec3(.93,1.,1.14),c,.31)*1.16+ink*(.19+.57*(1.-v.y));
     gl_FragColor=vec4(glow,alpha*.97);
    }`
  });
  const a=new T.Mesh(new T.PlaneGeometry(4.47,3.98),material);star.add(a);a.renderOrder=6;return a
 }
 const strip=new T.BufferGeometry(),pts=[],uv=[],indices=[];
 for(let i=0;i<=96;i++){
  const t=i/96,u=new T.Vector3().lerpVectors(start,end,t);u.y+=8.7*4*t*(1-t);
  const tangent=new T.Vector3(end.x-start.x,end.y-start.y+34.8*(1-2*t),end.z-start.z).normalize();
  const normal=new T.Vector3(-tangent.y,tangent.x,0).normalize();
  for(let d of [-1,1]){pts.push(...u.clone().addScaledVector(normal,d*(.42+1.59*Math.sin(Math.PI*t))).toArray());uv.push(t,(d+1)/2)}
  if(i<96){const k=i*2;indices.push(k,k+1,k+2,k+1,k+3,k+2)}
 }
 strip.setAttribute('position',new T.Float32BufferAttribute(pts,3));strip.setAttribute('uv',new T.Float32BufferAttribute(uv,2));strip.setIndex(indices);
 const arc=new T.Mesh(strip,new T.ShaderMaterial({
  uniforms:{clock:{value:0}},transparent:true,depthWrite:false,side:T.DoubleSide,
  vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform float clock;varying vec2 v;
   void main(){
    float u=clamp((v.y-.2)*1.666,0.,1.);
    vec3 c=mix(vec3(.58,.13,1.),vec3(.15,.23,1.),smoothstep(0.,.17,u));
    c=mix(c,vec3(.13,.74,1.),smoothstep(.17,.33,u));
    c=mix(c,vec3(.12,.99,.43),smoothstep(.33,.5,u));
    c=mix(c,vec3(1.,.92,.17),smoothstep(.5,.67,u));
    c=mix(c,vec3(1.,.42,.09),smoothstep(.67,.83,u));
    c=mix(c,vec3(1.,.06,.15),smoothstep(.83,1.,u));
    float glow=exp(-pow(abs(v.y-.5)*3.,2.));
    float edge=smoothstep(.0,.21,v.y)*(1.-smoothstep(.79,1.,v.y));
    float travel=clamp((clock-9.2)/2.27,0.,1.12);
    float shimmer=pow(.5+.5*cos(212.*v.y+14.*v.x-3.*clock),6.);
    float a=(1.-smoothstep(travel-.09,travel,v.x))*(1.-smoothstep(12.,13.98,clock));
    gl_FragColor=vec4(c*(.84+.06*shimmer)+glow*.076,edge*a*(.47+.31*glow)*smoothstep(9.2,9.52,clock));
   }`
 }));arc.renderOrder=4;parent.add(arc);
 return {portrait,get ready(){return video.readyState>=2},update(t){arc.material.uniforms.clock.value=t;arc.visible=t>9.2&&t<14;if(t>11&&!video.paused)video.pause()},dispose(){video.pause();movie.dispose();video.removeAttribute('src');video.load()}}
}
