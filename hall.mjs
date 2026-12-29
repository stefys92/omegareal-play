import * as T from 'three';
import {plan} from './plan318.mjs';
import {obj,mesh,mat,grain,box,oval,cyl,ring,rod,path,lathe,bake,canvas,black,patina,gold,ivory,pi,tau} from './craft.mjs?v=323';
import {candles} from './night-wick.mjs';
// Reflect rays through the physical floor plan. One pass, a bounded number of cell crossings, no recursive scene renders.
function silver(layout,low){
 const map=new T.DataTexture(layout.data,11,16,T.RGBAFormat);map.needsUpdate=true;
 return new T.ShaderMaterial({side:T.DoubleSide,uniforms:{chart:{value:map},clock:{value:0}},defines:{STEPS:low?10:21},
 vertexShader:`varying vec3 wp;varying vec3 norm;varying vec2 tile;void main(){
  vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;norm=normalize(mat3(modelMatrix)*normal);tile=uv;gl_Position=projectionMatrix*viewMatrix*w;
 }`,fragmentShader:`varying vec3 wp;varying vec3 norm;varying vec2 tile;
 uniform sampler2D chart;uniform float clock;
 float hash(vec2 p){return fract(sin(dot(p,vec2(71.411,39.97)))*3625.362);}
 float grain(vec2 p){vec2 f=fract(p),i=floor(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
 vec3 gild=vec3(.69,.43,.16),emerald=vec3(.026,.173,.132);
 vec3 stone(vec2 X,bool cap){
  vec2 p=fract(X+.5)-.5;float r=max(abs(p.x),abs(p.y));float line=step(.49,r)+.62*step(.475,r);
  float inset=step(.355,r)*step(r,.362)+step(abs(length(p)-.228),.009);
  if(cap)return vec3(.09,.054,.028)+gild*(line*.28+inset*.46)+emerald*.21;
  float noise=grain(X*3.)+.35*grain(X*13.);
  return mix(vec3(.023,.055,.052),vec3(.16,.244,.191),mod(floor(X.x+.5)+floor(X.y+.5),2.))*(.68+.46*noise)+gild*(inset*.45+line*.33);
 }
 void main(){
  vec3 o=wp-vec3(78.,0.,0.),v=normalize(wp-cameraPosition),n=normalize(norm);
  if(dot(n,v)>0.)n=-n;
  bool wall=abs(n.y)<.2;
  vec3 p=o+.007*n,d=reflect(v,n);
  float distance0=length(wp-cameraPosition),dist=0.,fac=1.;
  vec3 c=vec3(0.);
  if(!wall){c=stone(o.xz,o.y>1.);fac=.22+.57*pow(1.-abs(n.y*v.y),2.);}
  for(int k=0;k<STEPS;k++){
   vec2 cell=floor((p.xz+vec2(11.,16.))*.5);
   vec2 rel=p.xz-cell*2.+vec2(10.,15.);
   vec3 code=floor(texture2D(chart,(cell+.5)/vec2(11.,16.)).rgb*255.+.5);
   vec2 sg=sign(d.xz),hit=(1.-rel*sg)/max(abs(d.xz),vec2(.0001));
   bool horizontal=hit.x<hit.y;
   float t=min(hit.x,hit.y),flag=horizontal?(d.x>0.?1.:4.):(d.z>0.?2.:8.);
   bool mirror=mod(floor(code.r/flag),2.)>.5;
   vec2 h=horizontal?vec2(sg.x,0.):vec2(0.,sg.y);
   bool diagonal=false;
   if(code.g>0.){
    vec2 g=vec2(code.g==1.||code.g==4.?1.:-1.,code.g<3.?1.:-1.);
    float f=dot(g,d.xz);
    float corner=(2.-code.b*.01-dot(rel,g))/max(.0001,f);
    if(f>0.&&corner>0.&&corner<t){t=corner;h=normalize(g);mirror=true;diagonal=true;}
   }
   float tY=(d.y>0.?2.86-p.y:p.y)/max(.0001,abs(d.y));
   if(tY<t){
    c+=fac*stone(p.xz+tY*d.xz,d.y>0.);fac=0.;break;
   }
   t=max(.0001,t);p+=d*t;dist+=t;
   if(mirror){
    vec2 u=rel+d.xz*t;
    float edge=diagonal?min(1.-abs(u.x),1.-abs(u.y)):1.-abs(horizontal?u.y:u.x);
    float b=min(edge,min(p.y-.103,2.77-p.y));
    if(b<.061){
     float rib=pow(abs(cos(b*144.+.17*sin(p.y*59.))),6.);
     c+=fac*gild*(.22+.33*rib+.14*step(.8,cos(p.y*11.)));fac=0.;break;
    }
    float beam=length(vec2(edge-.14,p.y-1.865));
    float candle=1.-smoothstep(.028,.047,abs(edge-.14));
    float glow=exp(-8.*beam)*.63;
    c+=fac*vec3(.39,.275,.14)*candle*smoothstep(1.47,1.52,p.y)*(1.-smoothstep(1.74,1.78,p.y));
    c+=fac*(vec3(1.,.51,.13)*glow+emerald*.108);
    d.xz=reflect(d.xz,h);
    fac*=.81;
   }
   p+=d*.002;fac*=exp(-.029*t);
   if(fac<.042)break;
  }
  c+=fac*emerald*.72;
  float stain=grain(tile*14.)*.5+grain(tile*42.)*.21+grain(tile*86.)*.13;
  if(wall){
   float edge=min(min(tile.x,1.-tile.x),min(tile.y,1.-tile.y));
   c=c*vec3(.91,1.,.96)+vec3(.17,.14,.08)*stain*stain*(.16+1.-smoothstep(.0,.08,edge));
  }
  c=mix(c,vec3(.018,.073,.064),smoothstep(4.,24.,distance0));
  gl_FragColor=vec4(c,1.);
 }`
 })
}
// A small silvered pane needs no second scene render when the bedroom comes into view.
function bedroomPane(){
 const map=canvas(128,224,(c,w,h)=>{
  const wash=c.createLinearGradient(0,0,w,h);
  for(const [t,col] of [[0,'#1c3038'],[.25,'#53717a'],[.29,'#68858a'],[.39,'#395562'],[.43,'#486672'],[.47,'#324d59'],[.83,'#192e39'],[1,'#47646a']])wash.addColorStop(t,col);
  c.fillStyle=wash;c.fillRect(0,0,w,h);
  c.scale(w,h);
  const rim=c.createRadialGradient(.5,.5,.29,.5,.5,.5);
  rim.addColorStop(0,'rgba(9,24,31,0)');rim.addColorStop(.9,'rgba(12,21,24,.52)');rim.addColorStop(1,'rgba(205,186,141,.54)');
  c.fillStyle=rim;c.fillRect(0,0,1,1);
  c.fillStyle='rgba(220,219,192,.27)';
  for(let i=0;i<320;i++){
   const r=.49-.23*(i%37/37)**4;
   c.fillRect(.5+r*Math.cos(i*2.4),.5+r*Math.sin(i*2.4),.008,.0045)
  }
 });
 const pane=new T.MeshBasicMaterial({map});
 pane.name='Bedroom mirror';return pane
}
export function ovalGate(parent,x,y,z,preview){
 const p=obj(parent,x,y,z);
 const wood=preview?grain('noce-220',0xffe0b7,.64):null;
 if(wood)wood.emissive.setHex(0x1e0e06);
 const m=preview||mat(0x30514b,.6,.18,0x083b32);
 const g=mesh(p,new T.CircleGeometry(1,80),m,0,0,.03);g.scale.set(.635,1.13,1);
 for(let i=0;i<5;i++){
  const r=ring(p,wood||[gold,black,patina,gold,patina][i],0,0,.016+i*.006,1,.022+i%3*.008,80);
  if(wood){
   const uv=r.geometry.attributes.uv;
   for(let j=0;j<uv.count;j++)uv.setXY(j,uv.getX(j)*5,uv.getY(j)*.19+i*.17)
  }
  r.scale.set(.62+i*.036,1.105+i*.036,1.28)
 }
 const stud=mat(0xc0cfda,.57,.37,0x151b21);
 stud.map=canvas(64,64,c=>{
  c.fillStyle='#b9c3c6';c.fillRect(0,0,64,64);
  for(let i=0;i<320;i++){
   c.fillStyle=i%3?'#34415266':'#f3ffff88';
   c.fillRect(i*37%64,i*i*11%63,1+i%6,1)
  }
 });
 stud.bumpMap=stud.map;stud.bumpScale=.001;
 const studs=wood?12:48;
 for(let i=0;i<studs;i++){const a=i*tau/studs;oval(p,stud,.724*Math.sin(a),1.218*Math.cos(a),.068,.026,.026,.022,10)}
 for(const d of [-1,1]){
  path(p,wood||gold,.026,[[0,1.202,.04],[.18*d,1.336,.04],[.354*d,1.264,.04],[.29*d,1.164,.04],[.248*d,1.207,.04]]);
  for(let i=0;i<4;i++)oval(p,wood||patina,.105*d*i,1.349-i*.043,.061,.045,.111-i*.009,.046).rotation.z=d*i*.42
 }
 const garnet=mat(0xffeff2,.15,.17,0x841422);
 garnet.map=canvas(128,128,c=>{
  const glow=c.createRadialGradient(91,70,3,95,64,66);
  glow.addColorStop(0,'#ff7460');glow.addColorStop(.45,'#bc1936');glow.addColorStop(1,'#340918');
  c.fillStyle=glow;c.fillRect(0,0,128,128);
  c.strokeStyle='#ffac9a65';
  for(let i=0;i<12;i++){
   c.beginPath();c.moveTo(i*13,0);c.lineTo(i*13-23,49);c.lineTo(i*13-14,77);c.lineTo(i*13-49,128);c.stroke()
  }
 });
 garnet.emissiveMap=garnet.map;
 oval(p,stud,0,1.281,.117,.098,.134,.043,20);
 oval(p,garnet,0,1.281,.142,.082,.115,.049,20);
 return bake(p)
}
export function hall(scene,low){
 const maze=plan(),room=obj(scene,78,0,0);room.visible=false;
 const door=ovalGate(scene,43.38,4.38,20.845,bedroomPane());door.scale.setScalar(.225);door.rotation.y=pi;door.visible=false;
 let ready=false;
 function build(){
  if(ready)return;
  ready=true;
  const metal=grain('metallo_arrugginito',0xfac37f,.56,.52);metal.emissive.setHex(0x442608);
  const surfaces=obj(room),oak=grain('noce-220',0x563327);
  const glass=silver(maze,low),grid=obj(room);
  const coords=[],posts=new Map();
  for(let k=0;k<maze.walls.length;k++){
   const [x,z,u,v]=maze.walls[k],angle=-Math.atan2(v-z,u-x),len=Math.hypot(u-x,v-z);
   const p=obj(grid,(x+u)/2,0,(z+v)/2);p.rotation.y=angle;
   const panel=mesh(surfaces,new T.PlaneGeometry(len,2.84),glass,p.position.x,1.42,p.position.z);panel.rotation.y=angle;
   box(p,oak,0,.093,0,len,.186,.126);
   box(p,metal,0,2.779,0,len,.103,.119);
   for(const y of [.041,.166,2.71,2.847])box(p,gold,0,y,0,len,.021,.153);
   posts.set(x+':'+z,[x,z]);posts.set(u+':'+v,[u,v]);
  }
  let index=0;
  for(const [x,z] of posts.values()){
   cyl(grid,metal,x,1.44,z,.058,2.64,.073,8);
   for(let h of [.176,2.662])cyl(grid,gold,x,h,z,.089,.092,.096,8);
   if(index++%4===0){
    cyl(grid,patina,x,1.47,z,.114,.071,.061,12);
    coords.push({x,y:1.506,z,h:.244,r:.048})
   }
  }
  // The posts carry paired sconces that face both sides of each reflecting surface.
  for(let i=0;i<coords.length;i++){
   const a=coords[i],k=a.x>0?-1:1;
   rod(grid,patina,[a.x,1.366,a.z],[a.x+k*.138,1.472,a.z+(a.z>0?-.137:.137)],.023);
   a.x+=k*.138;a.z+=a.z>0?-.137:.137;
   cyl(grid,gold,a.x,1.48,a.z,.085,.045,.051,12)
  }
  for(const y of [.001,2.862])mesh(surfaces,new T.PlaneGeometry(22,32),glass,0,y,0).rotation.x=(y>1?1:-1)*pi/2;
  bake(surfaces);bake(grid);
  candles(room,coords);
  const mosaic=canvas(1024,1024,(g,w)=>{
   g.fillStyle='#15302b';g.fillRect(0,0,w,w);g.translate(512,512);
   for(let j=0;j<64;j++){
    g.fillStyle=['#a19863','#186655','#19493d','#d5ba77'][j%4];g.beginPath();g.moveTo(0,-469);g.lineTo(24,-401);g.lineTo(0,-314);g.lineTo(-24,-401);g.closePath();g.fill();g.rotate(pi/32)
   }
   for(let j=0;j<16;j++){
    g.beginPath();g.moveTo(0,-367);g.lineTo(64,-186);g.lineTo(0,-47);g.lineTo(-64,-186);g.closePath();g.strokeStyle='#e1b45e';g.lineWidth=7;g.stroke();g.fillStyle=j%2?'#37675c':'#d4bd7a';g.fill();g.rotate(pi/8)
   }
   for(let r=34;r<490;r+=10)for(let j=0;j<r*.61;j++){
    g.fillStyle=Math.random()>.5?'#07070024':'#deddda22';const a=j*tau/Math.floor(r*.61);g.fillRect(r*Math.cos(a),r*Math.sin(a),8,8)
   }
   for(let r of [306,370,463,485,499]){g.beginPath();g.arc(0,0,r,0,tau);g.lineWidth=5;g.strokeStyle='#e6c576';g.stroke()}
  });
  mesh(room,new T.CircleGeometry(2.89,64),new T.MeshStandardMaterial({map:mosaic,color:0xb1b29d,roughness:.48,metalness:.18,emissiveMap:mosaic,emissive:0x303828}),0,.01,0).rotation.x=-pi/2;
  const center=obj(room);
  lathe(center,oak,0,0,0,[[.414,0],[.414,.1],[.346,.141],[.294,.158],[.216,.364],[.126,.651],[.184,.948],[.273,1.117],[.337,1.179],[.312,1.251],[0,1.25]]);
  for(const [y,r] of [[.11,.407],[.166,.292],[.969,.207],[1.191,.337],[1.235,.323]])ring(center,gold,0,y,0,r,.017).rotation.x=pi/2;
  const glow=mat(0x00b281,.41,.19,0x05a672);
  oval(center,glow,0,1.295,0,.153,.05,.153);
  for(let j=0;j<8;j++){
   let x=Math.sin(j*pi/4)*1.58,z=Math.cos(j*pi/4)*1.58;
   rod(center,patina,[0,2.79,0],[x,2.51,z],.019);
   oval(center,glow,x,2.432,z,.028,.118,.028)
  }
  bake(center);
  const exit=ovalGate(room,0,1.29,15.845);exit.rotation.y=pi;
  const t=obj(room);for(let d of [-1,1])path(t,gold,.031,[[d*.106,1.027,15.705],[d*.106,1.16,15.705],[d*.201,1.234,15.705]]);
  const lamps=[];for(let i=0;i<8;i++){const a=i*pi/4;lamps.push({x:2.41*Math.sin(a),z:2.41*Math.cos(a),y:.043,h:.39+i%3*.12,r:.056})}candles(room,lamps)
 }
 return {room,door,maze,build}
}
