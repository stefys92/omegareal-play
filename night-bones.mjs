import * as THREE from 'three';
/** Lifts the baked bone texture so skeletons read in dim torch-lit spaces without extra lights. */
export function brightenBone(root) {
    root.traverse(o => {
        const m = o;
        if (!m.isMesh)
            return;
        m.castShadow = true;
        m.frustumCulled = false;
        const mat = m.material.clone();
        mat.emissive = new THREE.Color("#2a2420");
        mat.emissiveMap = mat.map ?? null;
        mat.color.multiplyScalar(.63);
        mat.roughness=.91;
        mat.emissiveIntensity = .19;
        m.material = mat;
    });
}
/** Measures the rigged skeleton from its bones (skinned Box3 on a fresh clone is unreliable with quantized meshes). Returns scale and floor offset for a target height. */
export function fitSkeleton(root, height) {
    root.updateMatrixWorld(true);
    let minY = Infinity, maxY = -Infinity, cx = 0, cz = 0, n = 0;
    const v = new THREE.Vector3();
    root.traverse(o => {
        if (!o.isBone)
            return;
        o.getWorldPosition(v);
        minY = Math.min(minY, v.y);
        maxY = Math.max(maxY, v.y);
        cx += v.x;
        cz += v.z;
        n++;
    });
    if (!n || maxY - minY < 1e-6) {
        const b = new THREE.Box3().setFromObject(root);
        minY = b.min.y;
        maxY = b.max.y;
    }
    const span = (maxY - minY) * 1.1; // la cima del cranio supera l'osso della testa
    const k = height / Math.max(span, 1e-6);
    return { k, y: -minY * k, x: n ? -cx / n * k : 0, z: n ? -cz / n * k : 0 };
}
