// Adapted from King's Gambit, MIT. See vendor/kings/LICENSE.
import * as THREE from "/three.module.min.js";
import { rng } from "./rng.js";
const burstRng = rng.fork("effects:burst");
const smokeRng = rng.fork("effects:smoke");
import { radialTexture, smokeTexture, sparkTexture } from "./textures.js";
const MAX_PUFFS = 220;
export class EffectsSystem {
    group = new THREE.Group();
    bursts = [];
    flashes = [];
    puffs = [];
    sparkMap = sparkTexture();
    flashMap = radialTexture("rgba(255,240,200,0.95)", "rgba(255,150,60,0)");
    smokeMap = smokeTexture();
    constructor(){
        this.group.name = "effects";
    }
    spawnBurst(position, color, count, options) {
        if (count <= 0) return;
        const speed = options?.speed ?? 2.2;
        const life = options?.life ?? 0.9;
        const radius = options?.radius ?? 0;
        const rise = options?.rise ?? 0;
        const size = options?.size ?? 0.13;
        const positions = new Float32Array(count * 3);
        const velocities = new Float32Array(count * 3);
        for(let i = 0; i < count; i += 1){
            const scatterTheta = burstRng.next() * Math.PI * 2;
            const scatter = radius * Math.pow(burstRng.next(), 0.55);
            positions[i * 3] = position.x + Math.cos(scatterTheta) * scatter;
            positions[i * 3 + 1] = position.y + (burstRng.next() - 0.5) * radius * 1.4;
            positions[i * 3 + 2] = position.z + Math.sin(scatterTheta) * scatter;
            const theta = burstRng.next() * Math.PI * 2;
            const phi = Math.acos(burstRng.next() * 0.9);
            const magnitude = speed * (0.35 + burstRng.next() * 0.85);
            velocities[i * 3] = Math.sin(phi) * Math.cos(theta) * magnitude;
            velocities[i * 3 + 1] = Math.abs(Math.cos(phi)) * magnitude * 1.15 + rise * (0.5 + burstRng.next());
            velocities[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * magnitude;
        }
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
        const material = new THREE.PointsMaterial({
            size,
            map: this.sparkMap,
            color,
            transparent: true,
            opacity: 1,
            depthWrite: false,
            blending: THREE.AdditiveBlending
        });
        const points = new THREE.Points(geometry, material);
        points.frustumCulled = false;
        this.group.add(points);
        this.bursts.push({
            points,
            velocities,
            life: 0,
            maxLife: life,
            gravity: options?.gravity ?? 3.4,
            size,
            growth: options?.growth ?? 1.9,
            drag: options?.drag ?? 0
        });
    }
    spawnFlash(position, scale = 1.6, life = 0.28) {
        const material = new THREE.SpriteMaterial({
            map: this.flashMap,
            color: 0xfff0c8,
            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
            opacity: 1
        });
        const sprite = new THREE.Sprite(material);
        sprite.position.copy(position);
        sprite.scale.setScalar(scale * 0.4);
        this.group.add(sprite);
        this.flashes.push({
            sprite,
            life: 0,
            maxLife: life,
            scale
        });
    }
    spawnSmoke(position, options) {
        const count = Math.max(0, Math.round(options?.count ?? 8));
        if (count <= 0) return;
        const radius = options?.radius ?? 0.3;
        const scale = options?.scale ?? 0.7;
        const growth = options?.growth ?? 2.4;
        const maxLife = options?.life ?? 1.1;
        const speed = options?.speed ?? 0.9;
        const rise = options?.rise ?? 0.7;
        const color = options?.color ?? 0x8b8175;
        const peak = options?.opacity ?? 0.85;
        const drift = options?.drift;
        for(let i = 0; i < count; i += 1){
            if (this.puffs.length >= MAX_PUFFS) return;
            const theta = smokeRng.next() * Math.PI * 2;
            const spread = Math.pow(smokeRng.next(), 0.6);
            const offset = new THREE.Vector3(Math.cos(theta) * radius * spread, (smokeRng.next() - 0.25) * radius * 0.8, Math.sin(theta) * radius * spread);
            const material = new THREE.SpriteMaterial({
                map: this.smokeMap,
                color,
                transparent: true,
                depthWrite: false,
                opacity: 0,
                rotation: smokeRng.next() * Math.PI * 2
            });
            const sprite = new THREE.Sprite(material);
            sprite.position.copy(position).add(offset);
            const size = scale * (0.7 + smokeRng.next() * 0.6);
            sprite.scale.setScalar(size);
            sprite.renderOrder = 2;
            this.group.add(sprite);
            const velocity = new THREE.Vector3(offset.x, 0, offset.z).normalize().multiplyScalar(speed * (0.4 + smokeRng.next() * 0.8));
            velocity.y = speed * (0.2 + smokeRng.next() * 0.4);
            if (drift) velocity.add(drift);
            this.puffs.push({
                sprite,
                velocity,
                spin: (smokeRng.next() - 0.5) * 1.5,
                delay: smokeRng.next() * maxLife * 0.18,
                life: 0,
                maxLife: maxLife * (0.75 + smokeRng.next() * 0.5),
                from: size,
                to: size * growth,
                peak: peak * (0.6 + smokeRng.next() * 0.55),
                buoyancy: rise * (0.7 + smokeRng.next() * 0.6)
            });
        }
    }
    update(delta) {
        for(let i = this.puffs.length - 1; i >= 0; i -= 1){
            const puff = this.puffs[i];
            if (puff.delay > 0) {
                puff.delay -= delta;
                continue;
            }
            puff.life += delta;
            const t = Math.min(1, puff.life / puff.maxLife);
            const drag = Math.max(0, 1 - delta * 1.6);
            puff.velocity.multiplyScalar(drag);
            puff.velocity.y += puff.buoyancy * delta;
            puff.sprite.position.addScaledVector(puff.velocity, delta);
            const eased = 1 - Math.pow(1 - t, 2.2);
            puff.sprite.scale.setScalar(puff.from + (puff.to - puff.from) * eased);
            const material = puff.sprite.material;
            const fade = t < 0.16 ? t / 0.16 : Math.pow(1 - (t - 0.16) / 0.84, 1.5);
            material.opacity = Math.max(0, puff.peak * fade);
            material.rotation += puff.spin * delta;
            if (t >= 1) {
                this.group.remove(puff.sprite);
                material.dispose();
                this.puffs.splice(i, 1);
            }
        }
        for(let i = this.bursts.length - 1; i >= 0; i -= 1){
            const burst = this.bursts[i];
            burst.life += delta;
            const t = burst.life / burst.maxLife;
            const attribute = burst.points.geometry.getAttribute("position");
            const array = attribute.array;
            const drag = burst.drag > 0 ? Math.max(0, 1 - burst.drag * delta) : 1;
            for(let p = 0; p < burst.velocities.length; p += 3){
                burst.velocities[p + 1] -= burst.gravity * delta;
                if (drag < 1) {
                    burst.velocities[p] *= drag;
                    burst.velocities[p + 1] *= drag;
                    burst.velocities[p + 2] *= drag;
                }
                array[p] += burst.velocities[p] * delta;
                array[p + 1] += burst.velocities[p + 1] * delta;
                array[p + 2] += burst.velocities[p + 2] * delta;
            }
            attribute.needsUpdate = true;
            const material = burst.points.material;
            material.opacity = Math.max(0, 1 - t);
            material.size = burst.size * (1 + (burst.growth - 1) * t);
            if (t >= 1) {
                this.group.remove(burst.points);
                burst.points.geometry.dispose();
                material.dispose();
                this.bursts.splice(i, 1);
            }
        }
        for(let i = this.flashes.length - 1; i >= 0; i -= 1){
            const flash = this.flashes[i];
            flash.life += delta;
            const t = flash.life / flash.maxLife;
            const material = flash.sprite.material;
            material.opacity = Math.max(0, 1 - t);
            flash.sprite.scale.setScalar(flash.scale * (0.4 + t * 1.3));
            if (t >= 1) {
                this.group.remove(flash.sprite);
                material.dispose();
                this.flashes.splice(i, 1);
            }
        }
    }
    dispose() {
        for (const burst of this.bursts){
            burst.points.geometry.dispose();
            burst.points.material.dispose();
        }
        for (const flash of this.flashes)flash.sprite.material.dispose();
        for (const puff of this.puffs)puff.sprite.material.dispose();
        this.bursts = [];
        this.flashes = [];
        this.puffs = [];
        this.sparkMap.dispose();
        this.flashMap.dispose();
        this.smokeMap.dispose();
        this.group.clear();
    }
}
export class ShakeSystem {
    trauma = 0;
    elapsed = 0;
    offset = new THREE.Vector3();
    add(amount) {
        this.trauma = Math.min(1, this.trauma + amount);
    }
    update(delta) {
        this.elapsed += delta;
        if (this.trauma <= 0) {
            this.offset.set(0, 0, 0);
            return;
        }
        this.trauma = Math.max(0, this.trauma - delta * 1.9);
        const magnitude = this.trauma * this.trauma * 0.32;
        this.offset.set(Math.sin(this.elapsed * 47) * magnitude, Math.sin(this.elapsed * 61 + 1.3) * magnitude * 0.7, Math.sin(this.elapsed * 53 + 2.1) * magnitude);
    }
}
