import {loadCaretakerTexture} from './devlan-caretaker-quality.mjs?v=259';

export function loadCemeteryMaterial(T, renderer, name, repeatX, repeatY) {
  const loader = new T.TextureLoader();
  const anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const load = (channel) => {
    const file = `./assets/devlan-materials/${name}-${channel}.${name === 'grass' ? 'webp' : 'jpg'}`;
    // Only unit UV transforms are shared with the cellar and garden shed.
    if(repeatX===1 && repeatY===1)
      return loadCaretakerTexture(T,file,()=>{},anisotropy,{data:channel!=='color'});
    const url = new URL(file, import.meta.url);
    const texture = loader.load(url.href);
    texture.colorSpace = channel === 'color' ? T.SRGBColorSpace : T.NoColorSpace;
    texture.wrapS = texture.wrapT = T.RepeatWrapping;
    texture.repeat.set(repeatX, repeatY);
    texture.anisotropy = anisotropy;
    return texture;
  };
  return {
    map: load('color'),
    normalMap: load('normal'),
    ...(name === 'grass' ? {} : { roughnessMap: load('rough') }),
    ...(name === 'coarse-gravel' ? { bumpMap: load('height') } : {}),
  };
}

export function projectGroundMaterial(material, tileSize, verge) {
  const vergePaths = verge?.paths ?? [[0,0,4,65],[0,-5,50,2.4]];
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace('#include <uv_vertex>', `
      #include <uv_vertex>
      vec4 gravelPosition = vec4(position, 1.0);
      #ifdef USE_INSTANCING
        gravelPosition = instanceMatrix * gravelPosition;
      #endif
      vec2 gravelUv = (modelMatrix * gravelPosition).xz / ${tileSize.toFixed(2)};
      vMapUv = gravelUv;
      vNormalMapUv = gravelUv;
      #ifdef USE_ROUGHNESSMAP
        vRoughnessMapUv = gravelUv;
      #endif
      #ifdef USE_BUMPMAP
        vBumpMapUv = gravelUv;
      #endif
    `);
    if (verge) {
      shader.uniforms.devlanVergeMap = { value: verge.map };
      shader.uniforms.devlanVergeTint = { value: verge.tint };
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `
          #include <common>
          uniform sampler2D devlanVergeMap;
          uniform vec3 devlanVergeTint;
          float vergeHash(vec2 p) {
            vec3 q = fract(vec3(p.xyx) * 0.1031);
            q += dot(q, q.yzx + 33.33);
            return fract((q.x + q.y) * q.z);
          }
          float vergeNoise(vec2 p) {
            vec2 i = floor(p), f = fract(p);
            vec2 u = f * f * (3.0 - 2.0 * f);
            return mix(mix(vergeHash(i), vergeHash(i + vec2(1,0)), u.x),
              mix(vergeHash(i + vec2(0,1)), vergeHash(i + vec2(1,1)), u.x), u.y);
          }
        `)
        .replace('#include <color_fragment>', `
        #include <color_fragment>
        float gravelGray = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(gravelGray), 0.88) * vec3(0.90, 0.98, 1.06);
        vec2 groundXZ = vMapUv * ${tileSize.toFixed(2)};
        float pathInset = -1000.0;
        ${vergePaths.map(([x,z,width,depth])=>`pathInset = max(pathInset, min(
          ${(width/2).toFixed(3)} - abs(groundXZ.x - (${x.toFixed(3)})),
          ${(depth/2).toFixed(3)} - abs(groundXZ.y - (${z.toFixed(3)}))));`).join('\n')}
        if (pathInset < 0.75) {
          float edgeWidth = 0.12 + 0.30 * vergeNoise(groundXZ * 3.5);
          float crumbs = 0.17 * vergeNoise(groundXZ * 27.0);
          float gravelCover = smoothstep(0.035, edgeWidth + crumbs, pathInset);
          vec3 vergeColor = texture2D(devlanVergeMap, groundXZ / 4.2).rgb * devlanVergeTint;
          diffuseColor.rgb = mix(vergeColor, diffuseColor.rgb, gravelCover);
        }
      `);
    }
  };
  material.customProgramCacheKey = () => `world-ground-${tileSize}-${verge ? JSON.stringify(vergePaths) : "plain"}`;
}

export function makeLeafTexture(T, renderer) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const fill = ctx.createLinearGradient(0, 0, 256, 256);
  fill.addColorStop(0, '#69635a');
  fill.addColorStop(0.45, '#ded5bd');
  fill.addColorStop(0.72, '#b8af97');
  fill.addColorStop(1, '#786957');
  ctx.fillStyle = fill;
  ctx.fillRect(0, 0, 256, 256);
  let state = 191;
  const next = () => ((state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296);
  for (let i = 0; i < 1900; i++) {
    ctx.fillStyle = i % 3 ? 'rgba(63,39,26,.17)' : 'rgba(255,244,204,.26)';
    ctx.beginPath();
    ctx.ellipse(next() * 256, next() * 256, 0.5 + next() * 4, 0.4 + next() * 2, next() * 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#ede4c9';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(130, 254);
  ctx.bezierCurveTo(120, 194, 139, 86, 126, 3);
  ctx.stroke();
  for (const side of [-1, 1]) {
    for (let row = 0; row < 7; row++) {
      const y = 225 - row * 28;
      ctx.strokeStyle = 'rgba(237,228,201,.56)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(129, y);
      ctx.quadraticCurveTo(129 + side * 55, y - 10, 128 + side * (106 - row * 7), y - 34);
      ctx.stroke();
    }
  }
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  return map;
}

export function mapLeafUv(T, geometry) {
  geometry.computeBoundingBox();
  const { min, max } = geometry.boundingBox;
  const positions = geometry.getAttribute('position');
  const uv = [];
  for (let i = 0; i < positions.count; i++) {
    uv.push((positions.getX(i) - min.x) / (max.x - min.x), (positions.getY(i) - min.y) / (max.y - min.y));
  }
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
}

export function projectMasonryMaterial(material, tileSize) {
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace('#include <uv_vertex>', `
      #include <uv_vertex>
      vec4 masonryPosition = vec4(position, 1.0);
      vec3 masonryNormal = normal;
      #ifdef USE_INSTANCING
        masonryPosition = instanceMatrix * masonryPosition;
        masonryNormal = mat3(instanceMatrix) * masonryNormal;
      #endif
      vec3 face = abs(masonryNormal);
      vec2 masonryUv = (face.y > max(face.x, face.z) ? masonryPosition.xz :
        face.x > face.z ? masonryPosition.zy : masonryPosition.xy) / ${tileSize.toFixed(2)};
      #ifdef USE_MAP
        vMapUv = masonryUv;
      #endif
      #ifdef USE_NORMALMAP
        vNormalMapUv = masonryUv;
      #endif
      #ifdef USE_ROUGHNESSMAP
        vRoughnessMapUv = masonryUv;
      #endif
      #ifdef USE_EMISSIVEMAP
        vEmissiveMapUv = masonryUv;
      #endif
    `);
  };
  material.customProgramCacheKey = () => `masonry-projection-${tileSize}`;
}

export function makeGrassTuft(T) {
  const positions = [];
  for (let i = 0; i < 6; i++) {
    const angle = i * 2.399;
    const x = Math.cos(angle), z = Math.sin(angle), height = 0.62 + (i % 3) * 0.16;
    const root = [x * 0.12, 0, z * 0.12];
    const left = [root[0] + z * 0.15, 0, root[2] - x * 0.15];
    const right = [root[0] - z * 0.15, 0, root[2] + x * 0.15];
    const middle = [x * 0.43, height * 0.58, z * 0.43];
    const tip = [x * 0.87, height, z * 0.87];
    positions.push(...left, ...right, ...middle, ...right, ...tip, ...middle);
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geometry.computeVertexNormals();
  return geometry;
}

export function makeFlyingLeaf(T) {
  const positions = [], uv = [], indices = [];
  const rows = 8, columns = 4;
  for (let y = 0; y <= rows; y++) {
    const v = y / rows;
    const width = Math.max(0.018, Math.pow(Math.sin(Math.PI * v), 0.8) * (0.32 - 0.06 * v));
    for (let x = 0; x <= columns; x++) {
      const u = x / columns, across = u * 2 - 1;
      positions.push(across * width + 0.06 * v * v, v - 0.5,
        0.18 * across * across * Math.sin(Math.PI * v) + 0.19 * Math.pow(v - 0.45, 2));
      uv.push(0.5 + across * width / 0.64, v);
      if (x < columns && y < rows) {
        const i = y * (columns + 1) + x;
        indices.push(i, i + 1, i + columns + 1, i + 1, i + columns + 2, i + columns + 1);
      }
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

export function addGraveContactShadows(T, scene, graves) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createRadialGradient(32, 32, 8, 32, 32, 32);
  gradient.addColorStop(0, 'rgba(0,0,0,0.68)');
  gradient.addColorStop(0.65, 'rgba(0,0,0,0.34)');
  gradient.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 64, 64);
  const material = new T.MeshBasicMaterial({
    map: new T.CanvasTexture(canvas), transparent: true, depthWrite: false, polygonOffset: true,
    polygonOffsetFactor: -1, polygonOffsetUnits: -1,
  });
  const mesh = new T.InstancedMesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), material, graves.length);
  const transform = new T.Object3D();
  graves.forEach(({ x, z, w, d }, index) => {
    transform.position.set(x + 0.08, -0.015, z + 0.12);
    transform.scale.set(2 * w + 0.95, 1, 2 * d + 1.15);
    transform.updateMatrix();
    mesh.setMatrixAt(index, transform.matrix);
  });
  mesh.instanceMatrix.needsUpdate = true;
  mesh.computeBoundingSphere();
  scene.add(mesh);
}
