// The coloured dress is reserved for a later chapter and is never loaded here.
export function brideGuide(T,{scene,rig,view,flash,lite,translate,coffin,graves,paused,opacity=()=>1,rise=()=>0,mouth=()=>0,speaking=()=>false}){
  const loader=new T.TextureLoader(),poses=new Map();
  function portrait(id){
    if(!poses.has(id)){
      const tex=loader.load(new URL('assets/photos/sposa-221/'+id+(lite?'-lite':'')+'.webp',import.meta.url).href);
      tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=lite?1:4;
      poses.set(id,tex);
    }
    return poses.get(id);
  }
  const clock={value:0},geo=new T.PlaneGeometry(1.34,2.01,lite?20:38,lite?28:52);
  function figure(id){
    const g=new T.Group();scene.add(g);g.visible=false;
    const uniforms={portrait:{value:portrait(id)},clock,fade:{value:0},jaw:{value:0},standing:{value:id==='attesa'?1:0}};
    const m=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,
      vertexShader:`
      uniform sampler2D portrait; varying vec2 coord;
      void main(){
        coord=uv;
        vec4 texel=texture2D(portrait,uv);
        vec3 p=position;
        p.z+=texel.a*(1.-abs(uv.x-.5)*1.8)*(.08+.06*texel.g);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
      fragmentShader:`
      uniform sampler2D portrait;uniform float clock,fade,jaw,standing; varying vec2 coord;
      void main(){
        vec2 st=coord;
        if(jaw>.001){
          // Each pose has a different lip centre. Keep the veil and fingers still.
          vec2 q=vec2(coord.x,1.-coord.y)*vec2(512.,768.)-mix(vec2(302.8,229.3),vec2(262.,83.),standing);
          q.y-=q.x*mix(.105,-.095,standing);
          float width=1.-smoothstep(4.,14.,abs(q.x));
          float lower=smoothstep(-.4,2.1+2.*jaw,q.y);
          float chin=(1.-smoothstep(7.,19.,abs(q.x)))*(1.-smoothstep(14.,25.,q.y));
          float lips=width*(1.-smoothstep(5.,14.,abs(q.y)));
          st.y+=jaw*(lower*(1.55*lips+2.35*chin)-.22*lips)/768.;
          st.x+=q.x*.072*jaw*lips/512.;
        }
        vec4 picture=texture2D(portrait,st);
        float mask=smoothstep(.04,.18,picture.a)*picture.a;
        float border=min(min(coord.x,1.-coord.x),min(coord.y,1.-coord.y));
        mask*=smoothstep(0.,.022,border)*smoothstep(0.,.084,coord.y);
        float rim=4.*mask*(1.-mask);
        vec3 cool=picture.rgb*vec3(.82,.98,1.08)+vec3(.024,.049,.071);
        cool+=rim*vec3(.07,.17,.22)*(.75+.25*sin(clock*1.6+coord.y*12.));
        gl_FragColor=vec4(cool,mask*fade*(.835+.045*sin(clock*2.+coord.y*6.)));
        #include <colorspace_fragment>
      }`});
    const veil=new T.Mesh(geo,m);veil.renderOrder=12;g.add(veil);g.userData.uniforms=uniforms;return g;
  }
  const cryptGhost=figure('pianto'),guide=figure('attesa');
  const standingGhost=figure('attesa');
  standingGhost.scale.setScalar(.87);
  cryptGhost.name='La sposa • pianto presso il sarcofago';guide.name='La sposa • viale';
  cryptGhost.scale.setScalar(.777);
  // A small in-world line remains legible in the headset and leaves the HUD alone.
  const canvas=document.createElement('canvas');canvas.width=768;canvas.height=96;
  const ctx=canvas.getContext('2d'),map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  const word=new T.Mesh(new T.PlaneGeometry(2.10,.2625),new T.MeshBasicMaterial({
    map,transparent:true,toneMapped:false,depthWrite:false
  }));
  word.position.set(0,1.14,0);word.renderOrder=13;guide.add(word);
  let caption='';
  function say(line){
    line=translate(line);if(caption===line)return;caption=line;
    ctx.clearRect(0,0,768,96);ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font='italic 52px Georgia';ctx.shadowBlur=10;ctx.shadowColor='#081018';
    ctx.lineWidth=5;ctx.strokeStyle='#10171ac9';ctx.strokeText(line,384,50,739);
    ctx.fillStyle='#ddf9f8';ctx.fillText(line,384,50,739);map.needsUpdate=true;
  }
  const eye=new T.Vector3(),forward=new T.Vector3();
  function show(g,v){
    g.visible=v>.002;g.userData.uniforms.fade.value=v;
    if(g.visible)g.rotation.y=Math.atan2(eye.x-g.position.x,eye.z-g.position.z);
  }
  function locate(p){
    // Select a free patch in sight, outside the two chapels and the tool shed.
    for(const range of [5.4,4.2,6.6,3.55])for(const offset of [0,-.8,.8,-1.45,1.45]){
      const x=p.x+forward.x*range-forward.z*offset,z=p.z+forward.z*range+forward.x*offset;
      if(Math.abs(x)>26.8||z>28.7||z< -20.1||(x>21.2&&z>6&&z<15.2))continue;
      if(graves.some(t=>Math.abs(t.x-x)<t.w+.44&&Math.abs(t.z-z)<t.d+.13))continue;
      if(Math.abs(Math.abs(x)-2.4)<.65&&[21,8,-8,-19].some(v=>Math.abs(z-v)<.6))continue;
      guide.position.set(x,1.13,z);return true;
    }
    return false;
  }
  function heading(p){
    // The central aisle is unobstructed. Screen right = forward cross world up.
    let dx=-p.x,dz=-21.92-p.z;
    if(Math.abs(p.x)>2.05){
      // First reach the gap between rows, then turn into the central avenue.
      // End positions of the gaps leave space for the grave stone plinths.
      const row=graves.find(t=>Math.abs(p.z-t.z)<1.76&&Math.abs(t.x)<Math.abs(p.x)&&t.x*p.x>0);
      if(row&&row.z> -18.4){dx=0;dz=row.z-2.4-p.z;}
      else if(row){dx=0;dz=row.z+2.4-p.z;}
      else dz=0;
    }
    const dist=Math.max(.001,Math.hypot(dx,dz));
    const across=(-forward.z*dx+forward.x*dz)/dist;
    const ahead=(forward.x*dx+forward.z*dz)/dist;
    if(ahead<-.9)return ['attesa','Voltati…'];
    if(Math.abs(across)<.205)return ['attesa','Prosegui dritto…'];
    return across<0?['sinistra','Alla tua sinistra…']:['destra','Alla tua destra…'];
  }
  let swapped=-1,since=-1,next=0,lastFlash=-1,began=-1,nearAt=-1,leaving=-1,selection='',pending='',change=0;
  function animateGhosts(time){
    const p=rig.position,cam=view();cam.getWorldPosition(eye);clock.value=time*.001;
    const under=p.y<-.3&&p.z< -29.18&&p.x> -1.1&&p.x<3.6;
    const d=Math.hypot(p.x-coffin.x,p.z-coffin.z);
    const near=under&&d<3.23;
    cryptGhost.userData.uniforms.jaw.value=near?mouth():0;
    if(near&&nearAt<0)nearAt=time;
    if(!near){nearAt=-1;leaving=-1;}
    // She kneels on the rim, clear of the face of the bride and the secret portrait.
    if(near){
      if(speaking())leaving=-1;
      else if(d<1.53&&time-nearAt>3500&&leaving<0)leaving=time;
      cryptGhost.position.set(coffin.x-.673,coffin.y+.744+.009*Math.sin(time*.004),coffin.z+.977);
    }
    const dissolve=leaving<0?1:Math.max(0,1-(time-leaving)/1250);
    if(!near)standingGhost.userData.risen=false;
    if(near&&rise()>=1)standingGhost.userData.risen=true;
    const up=standingGhost.userData.risen?1:near?rise():0,blend=T.MathUtils.smoothstep(up,.65,1);
    const alphaGhost=near?Math.min(1,(time-nearAt)/850,(3.23-d)/.49)*dissolve*opacity():0;
    if(near)cryptGhost.position.y+=up*.17;
    standingGhost.position.copy(cryptGhost.position);
    standingGhost.position.y-=.32*(1-up)+up*.265;
    standingGhost.userData.uniforms.jaw.value=cryptGhost.userData.uniforms.jaw.value;
    show(cryptGhost,alphaGhost*(1-T.MathUtils.smoothstep(up,0,.32)));
    show(standingGhost,alphaGhost*blend);
    const yard=p.y>-.15&&p.y<.34&&Math.abs(p.x)<27.7&&p.z<29.3&&p.z> -20.2&&!(p.x>21.5&&p.z>6&&p.z<15);
    if(!yard||paused()){
      since=began=-1;show(guide,0);return;
    }
    if(since<0){since=time;next=time+3100;lastFlash=flash();}
    const strike=flash()!==lastFlash;lastFlash=flash();
    if(began<0&&time<next&&!(strike&&time>next-3600&&time-since>2100))return;
    cam.getWorldDirection(forward);forward.y=0;forward.normalize();
    if(began<0){
      if(forward.lengthSq()<.5||!locate(p)){next=time+1500;return;}
      began=time;next=time+19200;selection=pending='';change=time;
    }
    const age=time-began;
    const dist=Math.hypot(guide.position.x-eye.x,guide.position.z-eye.z);
    if(age>5500||dist<1.15){began=-1;show(guide,0);return;}
    const [pose,line]=heading(p),tex=portrait(pose);
    if(pending!==line){pending=line;change=time;}
    const changing=!!selection&&selection!==pending&&!!tex.image;
    if(tex.image&&(!selection||time-change>312)&&selection!==pending){
      swapped=time;
      guide.userData.uniforms.portrait.value=tex;selection=line;say(line);
    }
    guide.position.y=1.13+.037*Math.sin(time*.002);
    const transition=changing?1-T.MathUtils.smoothstep(time-change,167,313):T.MathUtils.smoothstep(time-swapped,0,220);
    const alpha=selection?Math.min(1,age/730,(5500-age)/1280,(dist-1.15)/1.35)*transition:0;
    word.material.opacity=alpha;show(guide,alpha);
  }
  return {cryptGhost,animateGhosts};
}
