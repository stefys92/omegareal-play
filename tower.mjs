export function tower({T,scene,box,ball,rod,group,mesh,batch,plate,stone,oak,bronze,gilt,dark,mat,pi}){
 const root=group(scene,32.66,0,-9.15),base=group(root),arm=group(root,0,9.86,0);
 box(base,stone,0,3.54,0,3.32,7.36,3.32);
 for(const [h,w,d] of [[.25,3.94,.55],[.62,3.74,.19],[3.32,3.73,.19],[3.52,3.51,.1],[6.91,3.61,.14],[7.13,3.97,.28],[10.63,3.96,.28],[10.86,4.23,.17]])box(base,stone,0,h,0,w,d,w);
 for(const x of [-1.46,1.46])for(const z of [-1.46,1.46]){
  box(base,stone,x,3.65,z,.71,6.65,.71);
  for(const [y,r,h] of [[7.52,.46,.54],[8.95,.32,2.44],[10.21,.47,.23],[10.4,.51,.19],[11.28,.25,1.1]])rod(base,stone,x,y,z,r,h,r+.04,8);
  rod(base,bronze,x,12.12,z,.02,1.09,.36,6)
 }
 for(let side=0;side<4;side++){
  const wall=group(base);wall.rotation.y=side*pi/2;
  for(let j of [-1,1]){
   box(wall,bronze,j*.39,5.1,1.66,.47,1.95,.085);
   box(wall,dark,j*.39,5.1,1.71,.32,1.81,.06);
   for(let q=0;q<7;q++)box(wall,oak,.39*j,4.32+.215*q,1.76,.36,.078,.15).rotation.x=.38;
   for(let k=0;k<6;k++){
    let a=(k+.5)*pi/12;
    box(wall,stone,j*1.35*Math.cos(a),9.19+1.35*Math.sin(a),1.46,.57,.35,.47).rotation.z=j*a
   }
   box(wall,stone,j*.24,6.21,1.7,.22,.85,.29).rotation.z=j*.83
  }
  batch(wall)
 }
 box(base,oak,0,10.06,0,.26,.34,3.7);
 rod(base,bronze,0,13.07,0,.2,4.29,2.86,4).rotation.y=pi/4;
 ball(base,gilt,0,15.25,0,.17);box(base,bronze,0,15.88,0,.09,1.23,.1);box(base,bronze,0,16.06,0,.77,.1,.11);
 // The nave collapsed to the west. Keep the path on the south side clear.
 for(let k=0;k<7;k++){
  const h=[1.54,.91,.72,.24,.42,.67,.23][k];
  box(base,stone,-2.14-k*.65,h/2-.15,-1.47,.66,h,.61).rotation.z=.046*Math.sin(k*17);
  box(base,stone,-2.21-k*.61,.065,-.62+Math.sin(k*32)*.45,.42,.29,.45).rotation.set(.23,k,.27)
 }
 const bronzeBell=mat(0xe4a451,{metalness:.61,roughness:.43,emissive:0x432006,side:T.DoubleSide});
 const lathe=[[0,-.11],[.32,-.13],[.52,-.26],[.59,-.41],[.62,-.69],[.69,-1.09],[.83,-1.39],[1,-1.52],[1.04,-1.59],[.94,-1.62],[.74,-1.43],[.57,-1.07],[.48,-.41],[0,-.31]].map(p=>new T.Vector2(...p));
 mesh(arm,new T.LatheGeometry(lathe,40),bronzeBell);
 for(const [y,r] of [[-.43,.59],[-.52,.61],[-1.33,.81],[-1.51,1]])mesh(arm,new T.TorusGeometry(r,.037,6,40),gilt,0,y,0).rotation.x=pi/2;
 rod(arm,dark,0,-1.01,0,.053,1.37);ball(arm,bronze,0,-1.72,0,.19,.22,.19);
 const clock=group(root,0,1.93,1.74);
 rod(clock,bronze,0,0,.07,1.07,.23,1.12,48).rotation.x=pi/2;
 mesh(clock,new T.TorusGeometry(.98,.052,6,48),gilt,0,0,.206);
 batch(clock);
 plate(clock,0,0,.205,1.95,1.95,(a,c)=>{
  a.translate(256,256);const fill=a.createRadialGradient(0,0,5,0,0,250);
  fill.addColorStop(0,'#1d3c4a');fill.addColorStop(1,'#0e1117');
  a.fillStyle=fill;a.beginPath();a.arc(0,0,255,0,7);a.fill();a.strokeStyle='#c69142';a.fillStyle='#ffdc91';a.lineWidth=3;
  for(let r of [12,86,154,229,240]){a.beginPath();a.arc(0,0,r,0,7);a.stroke()}
  a.textAlign='center';a.font='36px Georgia';
  for(let i=0;i<60;i++){
   if(i%5===0){a.fillText(['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][i/5],0,-179);a.strokeRect(-5,-143,10,42)}
   a.fillRect(-1,-224,2,9);a.rotate(pi/30)
  }
  a.fillRect(-5,-161,10,194);a.rotate(-pi/2);a.fillRect(-7,-108,14,132)
 });
 batch(arm);batch(base);
 return {root,arm}
}
