// Desktop-only supersampling. Keep a safe draw-buffer size on HiDPI displays.
export function pcRatio(width,height,dpr,limit=8192){
 const w=Math.max(1,width),h=Math.max(1,height);
 return Math.min(3,Math.max(1,dpr||1)*1.5,Math.sqrt(12960000/(w*h)),limit/w,limit/h);
}
const key='villa4-pc-resolution';
export function pcResolution(mode){
 if(mode!=='pc')return false;
 const q=new URLSearchParams(location.search).get('pcQuality');
 if(q)return q==='ultra';
 try{return localStorage.getItem(key)==='ultra'}catch{return false}
}
export function rememberResolution(on,base){
 const u=new URL(location.href);
 u.searchParams.set('pcQuality',on?'ultra':base);
 try{localStorage.setItem(key,on?'ultra':'standard')}catch{}
 history.replaceState(history.state,'',u.href);
}
