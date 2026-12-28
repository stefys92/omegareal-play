// All marks live in the plaque's coordinate system. The same stroke is used by
// the tool and by the shader, so the revealed name follows the edge of the rag.
export function restoration(T,scene,hand,can,tools,inscription){
  const [pad,cloth]=['Tools_Sponge','Tools_Rag'].map(n=>tools.getObjectByName(n));
  const drops=new T.InstancedMesh(new T.SphereGeometry(1,6,4),
    new T.MeshBasicMaterial({color:0xb8deea,transparent:true,opacity:.68,depthWrite:false}),48);
  drops.frustumCulled=false;drops.visible=false;drops.name='DevLAN • acqua e spruzzi';scene.add(drops);
  const mark={value:0},wet={value:0},name={value:inscription.map};
  const overlay=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{mark,wet,nameMap:name,oldMap:{value:inscription.map}},
    vertexShader:`
    varying vec2 coord;
    void main(){coord=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`
    uniform sampler2D nameMap,oldMap;uniform float mark,wet;varying vec2 coord;
    float hash(vec2 p){return fract(sin(dot(p,vec2(34.15,78.233)))*4375.55);}
    float noise(vec2 p){
      vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.)),f.x),f.y);
    }
    float wiped(float pass,vec2 uv){
      float covered=0.;
      for(int i=0;i<4;i++){
        float row=float(i),cy=.875-row*.25;
        float x=mod(row,2.)<.5?uv.x:1.-uv.x;
        float until=.065+.87*(.5-.5*cos(3.141593*clamp(pass*4.-row,0.,1.)));
        vec2 delta=vec2(max(0.,x-until),uv.y-cy);
        float revealed=1.-smoothstep(.72,1.07,length(delta/vec2(.169,.171)));
        covered=max(covered,revealed*smoothstep(row,row+.19,pass*4.));
      }
      return mix(covered,1.,smoothstep(.92,1.,pass));
    }
    void main(){
      vec2 p=coord;float n=noise(p*vec2(46.,24.))*.43+noise(p*vec2(13.,6.))*.57;
      float soaked=1.-smoothstep(wet*1.45-.28,wet*1.45+.03,length((p-vec2(.51,.72))*vec2(.82,1.))+.18*n);
      float wash=wiped(clamp(mark,0.,1.),p+.031*(n-.5));
      float dry=wiped(clamp(mark-1.,0.,1.),vec2(p.x,1.-p.y)+.014*(n-.5));
      float rim=smoothstep(.0,.23,min(min(p.x,1.-p.x),min(p.y,1.-p.y))+.14*(n-.58));
      vec4 gold=texture2D(nameMap,p),dirty=texture2D(oldMap,p);
      vec3 mud=mix(vec3(.109,.074,.034),vec3(.027,.036,.035),soaked)*(.43+n);
      float scum=wash*(1.-dry);
      vec3 film=mix(mud,vec3(.30,.32,.25),scum*(.14+.52*smoothstep(.48,.77,n)));
      vec4 ink=mix(dirty,gold,dry);
      float amount=rim*(1.-dry)*(.25+.43*soaked+.24*scum);
      gl_FragColor=vec4(mix(film,ink.rgb,ink.a),max(ink.a,amount));
      #include <colorspace_fragment>
    }`
  }));
  overlay.name='DevLAN • patina della lapide';overlay.visible=false;scene.add(overlay);
  const stream=new T.Mesh(new T.CylinderGeometry(.0028,.006,1,7,1,true),new T.MeshBasicMaterial({color:0xa9d9e2,transparent:true,opacity:.45,depthWrite:false}));
  const direction=new T.Vector3(),up=new T.Vector3(0,1,0);scene.add(stream);
  const helper=new T.Object3D(),target=new T.Vector3(),start=new T.Vector3(),point=new T.Vector3();
  const normal=new T.Vector3(),rotation=new T.Quaternion(),scale=new T.Vector3(),spin=new T.Quaternion();
  const axis=new T.Vector3(0,0,1),ease=(a,b,t)=>T.MathUtils.smoothstep(t,a,b);
  function reset(){
    stream.visible=overlay.visible=drops.visible=false;can.rotation.z=0;
    pad.visible=cloth.visible=true;pad.scale.setScalar(1);cloth.scale.setScalar(1);
    pad.position.set(0,.012,.008);cloth.position.set(.007,-.021,.009);cloth.rotation.z=-.16;
    tools.rotation.set(.16,-.16,-.11);
  }
  reset();
  function splash(j,x,y,z,w,h){
    helper.position.set(x,y,z);helper.scale.set(w,h,w);helper.updateMatrix();drops.setMatrixAt(j,helper.matrix);
  }
  function apply(g,pouring,f,seconds,label){
    g.p.updateWorldMatrix(true,false);g.p.matrixWorld.decompose(target,rotation,scale);
    normal.copy(axis).applyQuaternion(rotation);name.value=label;
    overlay.position.copy(target).addScaledVector(normal,.002);overlay.scale.copy(scale);
    overlay.quaternion.copy(rotation);overlay.visible=true;g.p.visible=false;
    wet.value=pouring?ease(.1,.94,f):1;
    // The cloth starts at the end of the last wet stroke and travels upwards.
    const pass=f<.5?T.MathUtils.clamp((f-.07)/.39,0,1):1+T.MathUtils.clamp((f-.54)/.39,0,1);
    mark.value=pouring?0:pass;
    drops.visible=pouring||f<.47;stream.visible=pouring;
    if(pouring){
      const tilt=ease(0,.16,f)*(1-ease(.74,1,f));
      can.rotation.z=1.19*tilt;
      // Move the spout above the letters. Keep the stream below the metal lip.
      if(!hand.userData.tracked){
        point.set(.006+.07*Math.sin(seconds*4.1),.406,.24).applyQuaternion(rotation).add(target);
        can.updateWorldMatrix(true,false);
        start.set(-.238,.102,0).applyMatrix4(can.matrixWorld).sub(hand.position);
        hand.position.lerp(point.sub(start),tilt)
      }
      can.updateWorldMatrix(true,true);
      start.set(-.238,.102,0).applyMatrix4(can.matrixWorld);
      const pressure=ease(.03,.16,f)*(1-ease(.76,.97,f));
      point.set(Math.sin(seconds*4.1)*.142,.066,.02).applyQuaternion(rotation).add(target);
      direction.subVectors(point,start);stream.visible=pressure>.025&&direction.y<0;
      stream.position.lerpVectors(start,point,.5);stream.scale.set(pressure,direction.length(),pressure);
      stream.quaternion.setFromUnitVectors(up,direction.normalize());
      for(let j=0;j<36;j++){
        const u=((seconds*1.72+j/36)%1)**1.62;
        point.set((Math.sin(seconds*4.1)*.142+.012*Math.cos(j*2.31)),.066+.024*Math.sin(j),.02);
        point.applyQuaternion(rotation).add(target).lerp(start,1-u);
        point.y+=.034*u*(1-u);
        splash(j,point.x,point.y,point.z,.0024*pressure,.006*pressure);
      }
    }else{
      const dry=f>=.5,travel=(dry?pass-1:pass)*4,row=Math.min(3,Math.floor(travel)),u=travel-row;
      const x=.435*(row%2?1:-1)*Math.cos(Math.PI*u);
      const y=(dry?-1:1)*(.375-.25*row-.125*((row<3?1:0)*ease(.78,1,u)-(1-ease(0,.22,u))*(row>0?1:0)));
      const pressure=ease(0,.11,f)*(1-ease(.86,1,f))*(.8+.2*Math.sin(seconds*21));
      const lift=1-ease(0,.057,Math.abs(f-.5));
      point.set(x*scale.x,y*scale.y+.007*Math.sin(seconds*17),.087*lift+(dry?-.011:.035-pressure*.012));
      point.applyQuaternion(rotation).add(target);
      hand.position.lerp(point,ease(0,.072,f)*(1-ease(.93,1,f)));
      spin.setFromAxisAngle(axis,.13*Math.sin(seconds*11));
      hand.quaternion.slerp(rotation,ease(0,.065,f)*(1-ease(.93,1,f))).multiply(spin);
      tools.rotation.set(0,0,0);pad.visible=f<.53;cloth.visible=f>.47;
      pad.position.set(.13*ease(.47,.53,f),0,0);
      cloth.position.set(-.13*(1-ease(.47,.53,f)),0,0);cloth.rotation.z=0;
      pad.scale.set(1.16+.045*pressure,1.13+.06*pressure,1-.34*pressure).multiplyScalar(1-ease(.47,.53,f));
      cloth.scale.setScalar(ease(.47,.53,f));
    }
    if(!drops.visible)return;
    const first=pouring?36:0;
    for(let i=first;i<48;i++){
      const u=(seconds*2.3+i*.618)%1,spread=.024+u*.048;
      point.set(spread*Math.sin(i*17),spread*Math.cos(i*17)-.175*u*u,.028+.081*u*(1-u));
      point.applyQuaternion(rotation).add(pouring?target:hand.position);
      if(pouring)point.x+=Math.sin(seconds*4.1)*.142;
      const r=.006*(1-u)*ease(0,.18,f)*(1-ease(.82,1,f));splash(i,point.x,point.y,point.z,r,r*1.33);
    }
    drops.instanceMatrix.needsUpdate=true;
  }
  return {apply,reset};
}
