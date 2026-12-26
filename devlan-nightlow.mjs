// Nightlow uses linear R for height and G for roughness on a single HR texture.
// Callers keep their native UV convention (GLTF vs. authored Three meshes).
export function finishMaps(name) {
  const map=name+'.jpg', hr=name+'-hr.png';
  if(name==='castle-wall'||name==='wrought-iron')
    return {map,bumpMap:name+'-height.jpg',roughnessMap:name+'-roughness.jpg'};
  if(name==='ch2-antique-brass')return {map,normalMap:name+'-normal.jpg',roughnessMap:hr};
  return {map,bumpMap:hr,roughnessMap:hr};
}

// Load once per material family, including clones in moving/baked assemblies.
// Use the villa's existing cache, so the mill and house share the same GPU maps.
const sets=new Map();
export function bindNightlow(T,load,material,name,aniso,depth=.016,emissive=false){
  const key=name+':'+aniso;
  if(!sets.has(key)){
    const requests=new Map();
    const maps=Object.entries(finishMaps(name)).map(async ([slot,file])=>{
      if(!requests.has(file))requests.set(file,new Promise(resolve=>
        load(T,'assets/devlan-materials/nightlow/'+file,resolve,aniso,{data:slot!=='map'})));
      return [slot,await requests.get(file)];
    });
    sets.set(key,Promise.all(maps));
  }
  return sets.get(key).then(channels=>{
    if(channels.some(([,t])=>!t)){sets.delete(key);return;}
    Object.assign(material,Object.fromEntries(channels));
    if(material.normalMap)material.normalScale.setScalar(.42);
    if(material.bumpMap)material.bumpScale=depth;
    if(emissive&&material.emissive.getHex()!==0)material.emissiveMap=material.map;
    material.needsUpdate=true;
  });
}
