// Local metres, projected on the face axes. Do not rotate a shared sampler:
// colour, normal and roughness must follow exactly the same UVs.
export function projectBox(g,w,h,d,x,y,z,tile,axis='') {
 const {position:p,normal:n,uv}=g.attributes;
 for(let i=0;i<uv.count;i++){
  const X=p.getX(i)+x,Y=p.getY(i)+y,Z=p.getZ(i)+z;
  const nx=n.getX(i),ny=n.getY(i),nz=n.getZ(i);
  const u=(nx?-nx*Z:nz?nz*X:X)/tile,v=(ny?-ny*Z:Y)/tile;
  const longV=(ny?d:h)>(nx?d:w);
  if(axis&&(axis==='u'?longV:!longV))uv.setXY(i,v,-u);
  else uv.setXY(i,u,v);
 }
 return g
}
export function woodAxis(name){
 if(name==='legno_porta_verticale')return 'v';
 if(['noce-220','legno_vecchio','salvia-220'].includes(name))return 'u';
 return ''
}
// Unwrap the side independently of the circular caps. The grain on turned
// pieces runs along the shaft, regardless of the orientation of its parent.
export function projectCylinder(g,r,h,axis='',tile=1.45) {
 const {position:p,normal:n,uv}=g.attributes;
 for(let i=0;i<uv.count;i++){
  if(Math.abs(n.getY(i))>.9999){uv.setXY(i,p.getX(i)/tile,-Math.sign(n.getY(i))*p.getZ(i)/tile);continue}
  const arc=uv.getX(i)*2*Math.PI*r/tile,height=(p.getY(i)+h*.5)/tile;
  if(axis==='u')uv.setXY(i,height,-arc);
  else uv.setXY(i,arc,height);
 }
 return g
}
