// Seconds from insertion. All channels use the same clock, including after a pause.
export const passage=9.12, finished=14.62;
const ramp=(t,a,b)=>{
 const u=Math.max(0,Math.min(1,(t-a)/(b-a)));
 return u*u*(3-2*u)
};
export function activation(seconds,out={}){
 const t=Math.max(0,Math.min(finished,seconds));
 out.sweep=ramp(t,0,1.45);
 out.light=ramp(t,1.5,1.82);
 out.lever=.32*ramp(t,2.03,2.34)+.68*ramp(t,2.46,2.74);
 out.current=Math.max(0,t-1.5);
 out.gem=ramp(t,3.30,3.85)*(1-ramp(t,3.92,5.13));
 out.spiral=ramp(t,3.36,4.72);
 out.travel=ramp(t,5.12,passage);
 out.fade=ramp(t,8.12,passage)*(1-ramp(t,passage,10.18));
 out.past=t>=passage;
 out.done=t>=finished;
 return out
}
export function atDial(ray,center){
 const {origin:p,direction:v}=ray;
 if(v.z<=.001)return false;
 const d=(center.z-p.z)/v.z;
 return d>0&&d<=2.85&&Math.hypot(p.x+v.x*d-center.x,p.y+v.y*d-center.y)<=.32
}
