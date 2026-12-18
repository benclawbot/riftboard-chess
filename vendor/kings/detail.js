// Adapted from King's Gambit, MIT. See vendor/kings/LICENSE.
import * as THREE from "/three.module.min.js";
function createCanvas(size) {
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d", {
        willReadFrequently: true
    });
    if (!ctx) throw new Error("2D canvas context unavailable");
    return {
        canvas,
        ctx
    };
}
function makeRng(seed) {
    let s = seed >>> 0;
    return ()=>{
        s ^= s << 13;
        s >>>= 0;
        s ^= s >> 17;
        s ^= s << 5;
        s >>>= 0;
        return s / 4294967296;
    };
}
function heightField(size, seed, octaves, gain) {
    const out = new Float32Array(size * size);
    const rng = makeRng(seed);
    let amplitude = 1;
    let total = 0;
    for(let o = 0; o < octaves; o += 1){
        const cells = 4 << o;
        const lattice = new Float32Array(cells * cells);
        for(let i = 0; i < lattice.length; i += 1)lattice[i] = rng();
        const scale = size / cells;
        for(let y = 0; y < size; y += 1){
            const fy = y / scale;
            const y0 = Math.floor(fy) % cells;
            const y1 = (y0 + 1) % cells;
            const ty = fy - Math.floor(fy);
            const wy = ty * ty * (3 - 2 * ty);
            for(let x = 0; x < size; x += 1){
                const fx = x / scale;
                const x0 = Math.floor(fx) % cells;
                const x1 = (x0 + 1) % cells;
                const tx = fx - Math.floor(fx);
                const wx = tx * tx * (3 - 2 * tx);
                const a = lattice[y0 * cells + x0];
                const b = lattice[y0 * cells + x1];
                const c = lattice[y1 * cells + x0];
                const d = lattice[y1 * cells + x1];
                const top = a + (b - a) * wx;
                const bottom = c + (d - c) * wx;
                out[y * size + x] += (top + (bottom - top) * wy) * amplitude;
            }
        }
        total += amplitude;
        amplitude *= gain;
    }
    for(let i = 0; i < out.length; i += 1)out[i] /= total;
    return out;
}
function normalFromHeight(height, size, strength) {
    const { canvas, ctx } = createCanvas(size);
    const image = ctx.createImageData(size, size);
    const data = image.data;
    const at = (x, y)=>height[(y + size) % size * size + (x + size) % size];
    for(let y = 0; y < size; y += 1){
        for(let x = 0; x < size; x += 1){
            const dx = at(x - 1, y - 1) + 2 * at(x - 1, y) + at(x - 1, y + 1) - (at(x + 1, y - 1) + 2 * at(x + 1, y) + at(x + 1, y + 1));
            const dy = at(x - 1, y - 1) + 2 * at(x, y - 1) + at(x + 1, y - 1) - (at(x - 1, y + 1) + 2 * at(x, y + 1) + at(x + 1, y + 1));
            let nx = dx * strength;
            let ny = dy * strength;
            const nz = 1;
            const len = Math.hypot(nx, ny, nz) || 1;
            nx /= len;
            ny /= len;
            const i = (y * size + x) * 4;
            data[i] = Math.round((nx * 0.5 + 0.5) * 255);
            data[i + 1] = Math.round((ny * 0.5 + 0.5) * 255);
            data[i + 2] = Math.round((nz / len * 0.5 + 0.5) * 255);
            data[i + 3] = 255;
        }
    }
    ctx.putImageData(image, 0, 0);
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.anisotropy = 8;
    texture.colorSpace = THREE.NoColorSpace;
    return texture;
}
function roughnessFromHeight(height, size, low, high, seed) {
    const { canvas, ctx } = createCanvas(size);
    const image = ctx.createImageData(size, size);
    const data = image.data;
    const rng = makeRng(seed);
    for(let i = 0; i < height.length; i += 1){
        const worn = 1 - height[i];
        const speckle = (rng() - 0.5) * 0.06;
        const value = Math.max(0, Math.min(1, low + (high - low) * worn + speckle));
        const v = Math.round(value * 255);
        const o = i * 4;
        data[o] = v;
        data[o + 1] = v;
        data[o + 2] = v;
        data[o + 3] = 255;
    }
    ctx.putImageData(image, 0, 0);
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.anisotropy = 8;
    texture.colorSpace = THREE.NoColorSpace;
    return texture;
}
function build(size, seed, octaves, gain, strength, roughLow, roughHigh) {
    const height = heightField(size, seed, octaves, gain);
    const normalMap = normalFromHeight(height, size, strength);
    const roughnessMap = roughnessFromHeight(height, size, roughLow, roughHigh, seed ^ 0x9e3779b9);
    return {
        normalMap,
        roughnessMap,
        dispose: ()=>{
            normalMap.dispose();
            roughnessMap.dispose();
        }
    };
}
const cache = new Map();
function cached(key, make) {
    const hit = cache.get(key);
    if (hit) return hit;
    const made = make();
    cache.set(key, made);
    return made;
}
export function stoneSurface() {
    return cached("stone", ()=>build(512, 0x51a3f1, 5, 0.52, 2.6, 0.72, 0.99));
}
export function marbleSurface() {
    return cached("marble", ()=>build(512, 0x2bd7c4, 4, 0.45, 0.9, 0.18, 0.55));
}
export function earthSurface() {
    return cached("earth", ()=>build(512, 0x7f31ab, 5, 0.58, 3.4, 0.86, 1.0));
}
export function metalSurface() {
    return cached("metal", ()=>build(256, 0x1c9d55, 4, 0.5, 1.1, 0.22, 0.68));
}
export function wearSurface() {
    return cached("wear", ()=>build(256, 0x6ab41d, 5, 0.62, 0.7, 0.26, 0.92));
}
export function disposeSurfaces() {
    for (const entry of cache.values())entry.dispose();
    cache.clear();
}
