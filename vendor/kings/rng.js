// Adapted from King's Gambit, MIT. See vendor/kings/LICENSE.
function hashSeed(text) {
    let hash = 0x811c9dc5;
    for(let i = 0; i < text.length; i += 1){
        hash ^= text.charCodeAt(i);
        hash = Math.imul(hash, 0x01000193);
    }
    return hash >>> 0;
}
function splitmix32(seed) {
    let state = seed >>> 0;
    return ()=>{
        state = state + 0x9e3779b9 >>> 0;
        let z = state;
        z = Math.imul(z ^ z >>> 16, 0x21f0aaad);
        z = Math.imul(z ^ z >>> 15, 0x735a2d97);
        return (z ^ z >>> 15) >>> 0;
    };
}
function rotl(x, k) {
    return (x << k | x >>> 32 - k) >>> 0;
}
export class RandomStream {
    seed;
    s0;
    s1;
    s2;
    s3;
    constructor(seed){
        this.seed = seed;
        const next = splitmix32(hashSeed(seed));
        this.s0 = next();
        this.s1 = next();
        this.s2 = next();
        this.s3 = next();
    }
    nextUint32() {
        const result = Math.imul(rotl(Math.imul(this.s1, 5) >>> 0, 7), 9) >>> 0 >>> 0;
        const t = this.s1 << 9 >>> 0;
        this.s2 = (this.s2 ^ this.s0) >>> 0;
        this.s3 = (this.s3 ^ this.s1) >>> 0;
        this.s1 = (this.s1 ^ this.s2) >>> 0;
        this.s0 = (this.s0 ^ this.s3) >>> 0;
        this.s2 = (this.s2 ^ t) >>> 0;
        this.s3 = rotl(this.s3, 11);
        return result;
    }
    next() {
        return this.nextUint32() / 4294967296;
    }
    range(min, max) {
        return min + this.next() * (max - min);
    }
    signed(spread = 1) {
        return (this.next() * 2 - 1) * spread;
    }
    int(minInclusive, maxExclusive) {
        return Math.floor(this.range(minInclusive, maxExclusive));
    }
    pick(items) {
        return items[this.int(0, items.length)];
    }
}
export class Rng {
    seed;
    streams = new Map();
    constructor(seed = "kings-gambit"){
        this.seed = seed;
    }
    fork(name) {
        let stream = this.streams.get(name);
        if (!stream) {
            stream = new RandomStream(`${this.seed}::${name}`);
            this.streams.set(name, stream);
        }
        return stream;
    }
    reset() {
        this.streams.clear();
    }
}
export const rng = new Rng(typeof window !== "undefined" && window.location?.search?.includes("seed=") ? new URLSearchParams(window.location.search).get("seed") ?? "kings-gambit" : "kings-gambit");
