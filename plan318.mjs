// Two metre cells. Walls are shared by the collision solver and the optical grid.
export function plan(){
 const W=11,H=16,grid=Array.from({length:W*H},()=>15),links=grid.map(()=>[]),walls=[],bits=[1,2,4,8];
 const cell=(x,y)=>x+W*y,off=[1,W,-1,-W],inside=(x,y)=>x>=4&&x<=6&&y>=6&&y<=9;
 let seed=317001;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function link(i,k){const j=i+off[k];if(!(grid[i]&bits[k]))return;grid[i]^=bits[k];grid[j]^=bits[(k+2)%4];links[i].push(j);links[j].push(i)}
 function options(i){
  const x=i%W,y=i/W|0;
  return [0,1,2,3].filter(k=>!([x===10,y===15,x===0,y===0][k])&&!inside((i+off[k])%W,(i+off[k])/W|0))
 }
 const start=cell(5,15),stack=[start],seen=new Set(stack);
 while(stack.length){
  const i=stack.at(-1),q=options(i).filter(k=>!seen.has(i+off[k]));
  if(!q.length){stack.pop();continue}
  const k=q[Math.floor(random()*q.length)];link(i,k);seen.add(i+off[k]);stack.push(i+off[k])
 }
 for(let i=0;i<176;i++){
  const x=i%W,y=i/W|0;
  if(inside(x,y)){if(x<6)link(i,0);if(y<9)link(i,1)}
  else if(i!==start&&links[i].length===1&&random()<.29){
   const q=options(i).filter(k=>grid[i]&bits[k]);if(q.length)link(i,q[0])
  }
 }
 link(cell(5,9),1);link(cell(5,6),3);
 const data=new Uint8Array(176*4);
 for(let i=0;i<176;i++){
  const x=i%11*2-10,z=(i/11|0)*2-15,g=grid[i];data[4*i]=g;data[4*i+3]=255;
  if(g&1)walls.push([x+1,z-1,x+1,z+1]);
  if(g&2)walls.push([x-1,z+1,x+1,z+1]);
  if(x===-10)walls.push([-11,z-1,-11,z+1]);
  if(z===-15)walls.push([x-1,-16,x+1,-16]);
  for(let k=0;k<4;k++){
   const a=k===0||k===3?1:-1,b=k<2?1:-1;
   if(!(g&(a>0?1:4))||!(g&(b>0?2:8)))continue;
   const hub=inside(i%W,i/W|0);
   if(!hub&&(random()>.43||i===start))continue;
   const r=hub?1.88:.84;
   walls.push([x+a*(1-r),z+b,x+a,z+b*(1-r)]);
   data[i*4+1]=k+1;data[i*4+2]=Math.round(r*100);
   break
  }
 }
 const bins=grid.map(()=>[]);
 walls.forEach(([a,b,c,d])=>{
  const u=c-a,v=d-b,l=u*u+v*v;
  for(let i=0;i<176;i++){
   const x=i%11*2-10,z=(i/11|0)*2-15;
   if(Math.abs(x-(a+c)/2)<=2.65&&Math.abs(z-(b+d)/2)<=2.65)bins[i].push([a,b,u,v,l])
  }
 });
 function block(x,z){
  if(Math.abs(x)>10.79||Math.abs(z)>15.79||x*x+z*z<.58*.58)return true;
  const i=cell(Math.floor((x+11)/2),Math.floor((z+16)/2));
  for(const [a,b,u,v,l] of bins[i]){
   const t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/l));
   if((x-a-t*u)**2+(z-b-t*v)**2<.24**2)return true
  }
  return false
 }
 const q=[start],parent=new Map([[start,null]]);
 for(const i of q)for(const j of links[i])if(!parent.has(j)){parent.set(j,i);q.push(j)}
 const route=[];for(let i=cell(5,8);i!=null;i=parent.get(i))route.unshift([i%11*2-10,(i/11|0)*2-15]);
 return {route,walls,block,data,grid,links}
}
