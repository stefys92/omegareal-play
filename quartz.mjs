import * as T from 'three';
import {colors} from './vows.mjs?v=323';
// Two pointed crowns cut around a heptagonal girdle. The facets sample a coloured internal reflection field.
export function quartz(parent,r=.105){
 const p=[],levels=[[-2.2,.001,0],[-1.18,.79,.43],[-.69,.99,0],[.81,1,0],[1.3,.73,.43],[2.16,.001,0]];
 function vertex(k,i){let [h,w,d]=levels[k],a=(i+d)*Math.PI*2/7;return [w*Math.sin(a),h,w*Math.cos(a)]}
 for(let k=0;k<levels.length-1;k++)for(let i=0;i<7;i++){
  const a=vertex(k,i),b=vertex(k,i+1),c=vertex(k+1,i+1),d=vertex(k+1,i);
  p.push(...a,...b,...c,...a,...c,...d)
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.computeVertexNormals();
 const material=new T.ShaderMaterial({
  uniforms:{t:{value:0},ink:{value:colors.map(x=>new T.Color(x))}},side:T.DoubleSide,
  vertexShader:`varying vec3 n,eye,local;void main(){local=position;vec4 s=modelViewMatrix*vec4(position,1.);eye=-s.xyz;n=normalMatrix*normal;gl_Position=projectionMatrix*s;}`,
  fragmentShader:`varying vec3 n,eye,local; uniform vec3 ink[7];uniform float t;
   void main(){
    vec3 N=normalize(n),V=normalize(eye),R=reflect(-V,N);
    float rim=pow(1.-abs(dot(N,V)),2.);
    vec3 T=refract(-V,N,.69);
    float a=atan(R.x,R.z)+.31*T.y+.16*sin(t*.71);
    float dispersion=.6*dot(T,normalize(vec3(.71,.95,.16)));
    float w=sin(a*3.7+.3*local.y+R.y*3.+dispersion);
    vec3 c=vec3(.004,.028,.085);
    for(int i=0;i<7;i++)c+=ink[i]*pow(max(0.,cos(a-.897598*float(i))),9.)*(.076+.28*abs(w)+.37*rim);
    float l=exp(-19.*abs(R.y+.49*R.x-.15));
    float vein=abs(local.x+.32*local.z+.26*sin(local.y*2.+t));
    float seam=1.-smoothstep(.005,.024,abs(w));
    c+=vec3(.14,.57,.79)*(.63*rim+.17*seam+.31*exp(-6.*vein)+.17*abs(T.y));
    c+=vec3(.88,.96,1.)*(.78*l+.23*pow(w*w,15.)+.55*exp(-13.*vein)*exp(-1.85*abs(local.y)));
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
   }`
 });
 const gem=new T.Mesh(geo,material);gem.scale.setScalar(r);
 gem.onBeforeRender=()=>material.uniforms.t.value=performance.now()*.001;
 const rim=new T.LineSegments(new T.EdgesGeometry(geo,20),new T.LineBasicMaterial({color:0xc2ecff,transparent:true,opacity:.46}));gem.add(rim);parent.add(gem);return gem
}
