// Offline only. Run from the game root with Node and ImageMagick.
// Periodic, linear data. WebGL UVs point upward, raster rows downward.
import {execFileSync} from 'node:child_process';
const tau=2*Math.PI, mix=(a,b,t)=>a+(b-a)*t, smooth=t=>t*t*(3-2*t);
let seed=334;
const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
function grid(n){
 const data=Float32Array.from({length:n*n},()=>rng()*2-1);
 const at=(x,y)=>data[((y%n+n)%n)*n+(x%n+n)%n];
 return (u,v)=>{
  const x=u*n,y=v*n,i=Math.floor(x),j=Math.floor(y),t=smooth(x-i);
  return mix(mix(at(i,j),at(i+1,j),t),mix(at(i,j+1),at(i+1,j+1),t),smooth(y-j));
 };
}
const patch=grid(7),grain=grid(34),pore=grid(139),fleck=grid(245);
const cells=72,points=Array.from({length:cells*cells},()=>[rng(),rng()]);
function hide(u,v){
 const x=u*cells,y=v*cells;
 let a=10,b=10;
 for(let j=Math.floor(y)-1;j<=Math.floor(y)+1;j++)for(let i=Math.floor(x)-1;i<=Math.floor(x)+1;i++){
  const [dx,dy]=points[((j+cells)%cells)*cells+(i+cells)%cells],d=(x-i-dx)**2+(y-j-dy)**2;
  if(d<a){b=a;a=d}else if(d<b)b=d;
 }
 return 1-Math.exp(-5*(Math.sqrt(b)-Math.sqrt(a)));
}
const byte=x=>Math.round(Math.max(0,Math.min(255,x)));
function bake(name,n,sample){
 const h=new Float32Array(n*n),r=Buffer.alloc(n*n),normal=Buffer.alloc(3*n*n);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const u=x/n,v=y/n,[z,rough]=sample(u,v,patch(u,v),grain(u,v),pore(u,v),fleck(u,v));
  h[y*n+x]=z;r[y*n+x]=byte(rough);
 }
 const at=(x,y)=>h[(y+n)%n*n+(x+n)%n];
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const dx=(at(x-1,y)-at(x+1,y))*.5,dy=(at(x,y+1)-at(x,y-1))*.5;
  const scale=127.5/Math.hypot(dx,dy,1),k=3*(y*n+x);
  normal[k]=byte(127.5+dx*scale);normal[k+1]=byte(127.5+dy*scale);normal[k+2]=byte(127.5+scale);
 }
 for(const [suffix,buf,fmt] of [['normal',normal,'rgb'],['rough',r,'gray']]){
  execFileSync('convert',['-size',n+'x'+n,'-depth','8',fmt+':-','-strip','-define','webp:lossless=true','assets/devlan-materials/'+name+'-'+suffix+'.webp'],{input:buf});
 }
}
bake('sedile_pelle',512,(u,v,p,g,a,b)=>{
 const pad=hide(u+.003*g,v+.002*p+.001*a);
 return [.48*pad+.13*a+.09*b+.19*g,201-26*pad+18*p+10*g+6*b];
});
bake('lino_trama_v8',512,(u,v,p,g,a,b)=>{
 const x=tau*(88*u+.1*g+.16*p),y=tau*(84*v+.13*grain(v,u)+.08*p);
 const cross=Math.cos(x*.5)*Math.cos(y*.5);
 const weave=mix(Math.cos(x),Math.cos(y),.5+.46*cross);
 return [.32*weave+.04*b+.07*a,234-10*weave+5*g+4*p+3*b];
});
bake('smalto-fine',512,(u,v,p,g,a,b)=>[.045*a+.03*b+.06*g,202+25*p+13*g+7*a]);
// Warm ivory glaze, mineral deposits and sparse pinholes. All fields wrap.
const glaze=Buffer.alloc(512*512*3);
for(let y=0;y<512;y++)for(let x=0;x<512;x++){
 const u=x/512,v=y/512,p=patch(u,v),g=grain(u,v),a=pore(u,v),b=fleck(u,v);
 const stain=smooth(Math.max(0,Math.min(1,(p*.75+g*.24+a*.12+b*.035-.18)*2)));
 const pit=Math.max(0,b+.24*a-.88)*145;
 const l=7*p+4*g+2*a+2*b-32*stain-pit;
 const k=3*(y*512+x);
 glaze[k]=byte(222+l);glaze[k+1]=byte(212+l-5*stain);glaze[k+2]=byte(193+l-9*stain);
}
execFileSync('convert',['-size','512x512','-depth','8','rgb:-','-strip','-quality','94','assets/devlan-materials/smalto-fine.webp'],{input:glaze});
