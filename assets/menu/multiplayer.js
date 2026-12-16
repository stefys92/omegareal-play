// Multiplayer alpha: private rooms, player presence and interpolated avatars.
export function createMultiplayer({T,scene,snapshot,onStart,onChange}){
let ws=null,id=null,room=null,active=false,error='',profile={name:'Giocatore1',character:'male'};
try{Object.assign(profile,JSON.parse(localStorage.getItem('villa4-multiplayer-profile')||'{}'));}catch{}
const avatars=new Map();let last=0;
function send(m){if(ws?.readyState===1)ws.send(JSON.stringify(m));}
function drop(key){const a=avatars.get(key);if(!a)return;scene.remove(a.root);a.root.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose();});avatars.delete(key);}
function avatar(p){const root=new T.Group(),body=new T.Group();root.add(body);const female=p.character==='female';
const mesh=(g,c,x,y,z)=>{const a=new T.Mesh(g,new T.MeshStandardMaterial({color:c,roughness:.8}));a.position.set(x,y,z);body.add(a);return a;};
mesh(new T.CapsuleGeometry(.18,.33,4,8),female?0x49332b:0x9b805c,0,1.22,0);
mesh(new T.SphereGeometry(.125,12,8),0xd6ac87,0,1.65,0);mesh(new T.SphereGeometry(.132,12,8),female?0xd4ad54:0x281b15,0,1.71,-.025);
if(female)mesh(new T.CapsuleGeometry(.09,.26,4,8),0xc9a14d,0,1.48,-.10);
mesh(new T.BoxGeometry(.30,.23,.14),0x483021,0,1.28,-.16);
if(female)mesh(new T.CylinderGeometry(.15,.23,.27,12),0x282323,0,.92,0);
const legs=[-.09,.09].map(x=>mesh(new T.CapsuleGeometry(.075,.48,4,8),female?0x302b2d:0x242326,x,.42,0));
const arms=[-.23,.23].map(x=>mesh(new T.CapsuleGeometry(.058,.37,4,8),0x79624a,x,1.15,0));
for(const x of [-.09,.09])mesh(new T.BoxGeometry(.15,.16,.24),0x171719,x,.13,.04);
const canvas=document.createElement('canvas');canvas.width=512;canvas.height=96;const ctx=canvas.getContext('2d');ctx.fillStyle='#160d12dd';ctx.fillRect(0,0,512,96);ctx.font='36px Georgia';ctx.textAlign='center';ctx.fillStyle='#f6d79d';ctx.fillText(p.name,256,61,480);
const label=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(canvas),depthTest:true}));label.scale.set(1.3,.24,1);label.position.y=2;root.add(label);scene.add(root);root.visible=false;
return {root,legs,arms,target:new T.Vector3(),yaw:0,seen:false,phase:0};}
function updateRoster(m){room=m;const others=m.players.filter(p=>p.id!==id);for(const key of avatars.keys())if(!others.some(p=>p.id===key))drop(key);for(const p of others)if(!avatars.has(p.id))avatars.set(p.id,avatar(p));}
function disconnect(){const old=ws;ws=null;if(old)old.close();room=null;id=null;active=false;for(const key of avatars.keys())drop(key);onChange();}
function connect(type,code,endpoint){disconnect();error='';let url;try{url=new URL(endpoint);if(!['ws:','wss:'].includes(url.protocol))throw Error();ws=new WebSocket(url);}catch{error='Indirizzo server WebSocket non valido';onChange();return;}
const socket=ws;socket.onopen=()=>send({type,code,name:profile.name,character:profile.character});socket.onerror=()=>{if(ws===socket){error='Server multiplayer non raggiungibile';onChange();}};socket.onclose=()=>{if(ws===socket){disconnect();error='Connessione terminata';onChange();}};socket.onmessage=e=>{if(ws!==socket)return;let m;try{m=JSON.parse(e.data);}catch{return;}if(m.type==='welcome')id=m.id;if(m.type==='error')error=m.message;if(m.type==='roster')updateRoster(m);if(m.type==='start'){active=true;onStart();}if(m.type==='pose'){const a=avatars.get(m.id);if(a&&Array.isArray(m.p)){a.target.fromArray(m.p);a.yaw=m.yaw;if(!a.seen){a.root.position.copy(a.target);a.root.visible=true;a.seen=true;}}return;}onChange();};onChange();}
return {get room(){return room;},get id(){return id;},get active(){return active;},get error(){return error;},profile,
setProfile(name,character){profile.name=name.trim().slice(0,24)||'Giocatore1';profile.character=character==='female'?'female':'male';try{localStorage.setItem('villa4-multiplayer-profile',JSON.stringify(profile));}catch{}},
connect,disconnect,start(){send({type:'start'});},
tick(time,paused){if(!active)return;if(!paused&&time-last>75){last=time;const s=snapshot();send({type:'pose',p:s.p,yaw:(s.yaw||0)+(s.rotation||0)});}for(const a of avatars.values()){if(!a.seen)continue;const moving=a.root.position.distanceTo(a.target)>.035;a.root.position.lerp(a.target,.22);a.root.rotation.y+=Math.atan2(Math.sin(a.yaw-a.root.rotation.y),Math.cos(a.yaw-a.root.rotation.y))*.22;a.phase+=moving?.25:0;a.legs.forEach((v,i)=>v.rotation.x=moving?Math.sin(a.phase+i*Math.PI)*.45:0);a.arms.forEach((v,i)=>v.rotation.x=moving?Math.sin(a.phase+i*Math.PI)*-.35:0);}}
};}
