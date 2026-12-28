import * as T from 'three';

// Three different depths: receding filaments, the dial, and particles that pass the lens.
export function timegate(scene,focus,eye,palette,maps,small){
 const root=new T.Group();scene.add(root);root.position.copy(focus);root.lookAt(eye);
 const tau=Math.PI*2,ink=palette.map(n=>new T.Color(n));
 const clock={value:0},fade={value:0},travel={value:0};
 const c=document.createElement('canvas');c.width=c.height=small?768:1536;
 const a=c.getContext('2d'),k=c.width*.5;a.translate(k,k);a.scale(k/768,k/768);
 a.textAlign='center';a.textBaseline='middle';a.font='bold 54px Georgia';
 for(let i=0;i<60;i++){
  a.fillStyle=i%5?'#f0ca85':'#fff4c9';
  a.fillRect(-2,-725,i%5?3:6,i%5?12:21);
  if(i%5===0)a.fillText(['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][i/5],0,-667);
  a.rotate(tau/60)
 }
 for(let r of [590,597,616,701,735,743]){
  a.lineWidth=r===597?6:1.75;a.strokeStyle='#edbf72';a.beginPath();a.arc(0,0,r,0,tau);a.stroke()
 }
 for(let i=0;i<180;i++){
  a.fillStyle='#ffeab0';a.fillRect(-2,-610,4,8);a.rotate(tau/180)
 }
 const nums=new T.CanvasTexture(c);nums.colorSpace=T.SRGBColorSpace;maps.add(nums);
 const dial=new T.Mesh(new T.PlaneGeometry(1.71,1.71),new T.MeshBasicMaterial({map:nums,transparent:true,depthWrite:false,depthTest:true,fog:false}));
 root.add(dial);dial.position.z=.19;dial.renderOrder=23;
 const mist=new T.Mesh(new T.PlaneGeometry(3,3),new T.ShaderMaterial({
  transparent:true,depthTest:true,depthWrite:false,uniforms:{clock,fade,travel,ink:{value:ink}},
  vertexShader:`varying vec2 v;void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform float clock,fade,travel;uniform vec3 ink[7];varying vec2 v;
   float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
   float noise(vec2 p){vec2 u=fract(p),i=floor(p);u=u*u*(3.-2.*u);
    return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);}
   float clouds(vec2 p){
    mat2 w=mat2(1.6,1.2,-1.2,1.6);
    float h=.52*noise(p);p=w*p+7.;h+=.28*noise(p);p=w*p+11.;h+=.14*noise(p);p=w*p;return h+.06*noise(p);
   }
   void main(){
    float t=clock,r=length(v),z=-log(r+.008);
    if(r>1.31)discard;
    vec2 d=v/max(.0001,r);float spin=z*1.72-.72*t-.033*t*t;
    vec2 u=d*mat2(cos(spin),sin(spin),-sin(spin),cos(spin));
    float whorl=clouds(u*3.1+vec2(z*2.3,t*.73));
    float w=clouds(u*9.+vec2(1.12*whorl,z*7.-t*1.8));
    float dust=clouds(vec2(z*29.+t*4.,w*4.)+u*52.);
    float a=atan(u.y,u.x)+(whorl-.5)*.81+w*.19;
    vec3 silk=vec3(0.);
    for(int i=0;i<7;i++){
     float b=max(0.,cos(a-float(i)*.8975979));
     silk+=ink[i]*(.14*pow(b,8.)+.7*pow(b,69.)+.69*pow(b,446.));
    }
    float veil=smoothstep(.22,.91,w*.62+whorl*.18+dust*.34);
    float f=pow(veil,2.4)*3.2;
    vec3 col=vec3(.008,.015,.05)+vec3(.058,.22,.35)*f;
    col+=(silk+vec3(.048,.089,.15))*(.2+f*.79)*smoothstep(.0,.11,r);
    col+=vec3(.33,.79,.96)*pow(dust,6.)*6.;
    float ring=abs(r-.74-.061*(whorl-.5)-.027*(w-.5));
    col+=vec3(1.,.58,.22)*(.012/(.007+ring))*(.34+veil);
    col+=vec3(.34,.85,1.)*.013/(.003+abs(r-.095-.031*w));
    col*=smoothstep(.025,.112,r);
    col+=vec3(.72,.93,1.)*pow(max(0.,1.-r*14.),3.)*(.46+travel*4.);
    float alpha=fade*(1.-smoothstep(.79,1.16+.25*whorl,r));
    gl_FragColor=vec4(col,alpha);
   }`
 }));mist.renderOrder=21;root.add(mist);
 // Individual golden sparks follow seven helices. A single instanced draw keeps the mobile cost bounded.
 const n=small?430:1150,geo=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1,1));
 const seed=new Float32Array(n*3);
 for(let i=0;i<n;i++)seed.set([(i*.61803398875)%1,Math.random(),Math.random()],i*3);
 geo.setAttribute('seed',new T.InstancedBufferAttribute(seed,3));geo.instanceCount=n;
 const embers=new T.Mesh(geo,new T.ShaderMaterial({
  uniforms:{clock,fade,travel},transparent:true,depthTest:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`attribute vec3 seed;uniform float clock,travel;varying vec2 v;varying float strength;
   void main(){
    float t=clock,u=fract(seed.x-.136*t-.24*travel);
    float rad=.064+u*(.5+.54*seed.y);
    float angle=floor(seed.y*7.)*.8976+log(rad)*1.72+1.1*t+.63*seed.z;
    vec2 dir=vec2(cos(angle),sin(angle));
    vec2 pos=dir*rad+mat2(dir,vec2(-dir.y,dir.x))*vec2(.004*position.x,.034*position.y)*(.36+seed.z)*u;
    vec4 p=modelViewMatrix*vec4(pos,.09+.55*u*u*seed.y,1.);
    strength=sin(u*3.14159)*(.37+seed.z)*smoothstep(.036,.16,-p.z);
    v=uv*2.-1.;gl_Position=projectionMatrix*p;
   }`,
  fragmentShader:`varying vec2 v;varying float strength;uniform float fade;
   void main(){gl_FragColor=vec4(1.,.75,.39,fade*strength*max(0.,1.-dot(v,v)));}`
 }));
 embers.renderOrder=24;embers.frustumCulled=false;root.add(embers);
 return {update(t,vortex,pull){
  root.visible=t>1.6&&t<8;clock.value=t;travel.value=pull;fade.value=vortex;
  root.scale.setScalar(.21+.65*vortex-.48*pull);
  root.position.copy(focus).lerp(eye,.07*(1-pull));
  dial.rotation.z=.11*t+.05*t*t;dial.material.opacity=vortex*(1-pull);
  root.rotation.z=.16*pull
 }}
}
