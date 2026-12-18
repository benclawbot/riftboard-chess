// Adapted from King's Gambit, MIT. See vendor/kings/LICENSE.
import * as THREE from "/three.module.min.js";
import { RoundedBoxGeometry } from "./rounded.js";
import { marbleSurface, metalSurface } from "./detail.js";
import { boardBorderTexture, captureMarkerTexture, castleMarkerTexture, columnTexture, marbleTexture, moveMarkerTexture, promoteMarkerTexture, landingRingTexture, radialTexture, selectMarkerTexture, shockwaveTexture, tileMaskTexture } from "./textures.js";
export const TILE = 1.02;
export const BOARD_TOP = 0;
const FILES = "abcdefgh";
const HIGHLIGHT_COLORS = {
    select: 0xffc95e,
    move: 0xfff1b0, // warm ivory markers contrast with green turf and black steel
    capture: 0xff5a44,
    castle: 0x63b8ff,
    promote: 0xc784ff,
    last: 0xd9a441,
    check: 0xff3b30,
    hint: 0x6aa9ff
};
const SHROUD_OPACITY = 0.62;
const GLOW_OPACITY = {
    select: 0.5,
    move: 0.46,
    capture: 0.58,
    castle: 0.5,
    promote: 0.54,
    last: 0.22,
    check: 0.6,
    hint: 0.3
};
const MARKER_OPACITY = {
    select: 0.85,
    move: 0.9,
    capture: 1,
    castle: 0.95,
    promote: 1,
    last: 0,
    check: 0.8,
    hint: 0.5
};
const BEAM_OPACITY = {
    select: 0.16,
    move: 0.3,
    capture: 0.42,
    castle: 0.34,
    promote: 0.46,
    last: 0,
    check: 0.3,
    hint: 0.12
};
const MARKER_SPIN = {
    select: 0,
    move: 0.35,
    capture: -0.7,
    castle: 0.5,
    promote: 0.9,
    last: 0,
    check: 0.5,
    hint: 0.2
};
const POP_DURATION = 0.26;
function easeOutBack(t) {
    const c = 1.9;
    const p = t - 1;
    return 1 + (c + 1) * p * p * p + c * p * p;
}
export function squareToWorld(square, y = BOARD_TOP) {
    const file = FILES.indexOf(square[0]);
    const rank = Number(square[1]);
    return new THREE.Vector3((file - 3.5) * TILE, y, (3.5 - (rank - 1)) * TILE);
}
export function worldToSquare(x, z) {
    const file = Math.round(x / TILE + 3.5);
    const rank = Math.round(3.5 - z / TILE) + 1;
    if (file < 0 || file > 7 || rank < 1 || rank > 8) return null;
    return `${FILES[file]}${rank}`;
}
export function isLightSquare(square) {
    const file = FILES.indexOf(square[0]);
    const rank = Number(square[1]);
    return (file + rank) % 2 === 0;
}
export class BoardView {
    group = new THREE.Group();
    tiles = [];
    marbleSurface;
    metalSurface;
    slots = new Map();
    shrouds = new Map();
    markerMaps = {
        select: null,
        move: null,
        capture: null,
        castle: null,
        promote: null,
        last: null,
        check: null,
        hint: null
    };
    hoverRing;
    lightTileMaterial;
    darkTileMaterial;
    baseMaterial = null;
    borderMaterial = null;
    trimMaterial = null;
    disposables = [];
    elapsed = 0;
    tileBySquare = new Map();
    jolts = [];
    waves = [];
    waveCursor = 0;
    landings = [];
    landingCursor = 0;
    constructor(){
        this.group.name = "board";
        const lightMap = this.track(marbleTexture(false));
        const darkMap = this.track(marbleTexture(true));
        this.marbleSurface = marbleSurface();
        this.metalSurface = metalSurface();
        const marble = this.marbleSurface;
        const lightMaterial = this.track(new THREE.MeshPhysicalMaterial({
            map: lightMap,
            color: 0xf6efe0,
            roughness: 0.22,
            metalness: 0.02,
            clearcoat: 0.7,
            clearcoatRoughness: 0.18,
            envMapIntensity: 0.9,
            normalMap: marble.normalMap,
            normalScale: new THREE.Vector2(0.35, 0.35),
            roughnessMap: marble.roughnessMap
        }));
        const darkMaterial = this.track(new THREE.MeshPhysicalMaterial({
            map: darkMap,
            color: 0x2a2d35,
            roughness: 0.3,
            metalness: 0,
            clearcoat: 0.6,
            clearcoatRoughness: 0.25,
            envMapIntensity: 0.8,
            normalMap: marble.normalMap,
            normalScale: new THREE.Vector2(0.45, 0.45),
            roughnessMap: marble.roughnessMap
        }));
        this.lightTileMaterial = lightMaterial;
        this.darkTileMaterial = darkMaterial;
        const tileGeometry = this.track(new RoundedBoxGeometry(TILE * 0.97, 0.18, TILE * 0.97, 3, 0.035));
        for(let rank = 1; rank <= 8; rank += 1){
            for(let fileIndex = 0; fileIndex < 8; fileIndex += 1){
                const square = `${FILES[fileIndex]}${rank}`;
                const light = isLightSquare(square);
                const tile = new THREE.Mesh(tileGeometry, light ? lightMaterial : darkMaterial);
                const position = squareToWorld(square, -0.09);
                tile.position.copy(position);
                tile.receiveShadow = true;
                tile.castShadow = false;
                tile.userData.square = square;
                tile.userData.home = position.clone();
                this.tileBySquare.set(square, tile);
                this.tiles.push(tile);
                this.group.add(tile);
            }
        }
        this.buildBase();
        this.buildShroud();
        this.buildHighlights();
        this.buildImpactWaves();
        this.buildLandingRipples();
        const ringGeometry = this.track(new THREE.RingGeometry(TILE * 0.42, TILE * 0.48, 32));
        const ringMaterial = this.track(new THREE.MeshBasicMaterial({
            color: 0xffd88a,
            transparent: true,
            opacity: 0,
            depthWrite: false,
            blending: THREE.AdditiveBlending
        }));
        this.hoverRing = new THREE.Mesh(ringGeometry, ringMaterial);
        this.hoverRing.rotation.x = -Math.PI / 2;
        this.hoverRing.position.y = BOARD_TOP + 0.012;
        this.hoverRing.renderOrder = 5;
        this.group.add(this.hoverRing);
    }
    track(item) {
        this.disposables.push(item);
        return item;
    }
    buildBase() {
        const marble = this.marbleSurface;
        const metal = this.metalSurface;
        const size = TILE * 8 + 1.5;
        const geometry = this.track(new RoundedBoxGeometry(size, 0.62, size, 4, 0.09));
        const stone = this.track(new THREE.MeshStandardMaterial({
            color: 0x3b342b,
            roughness: 0.72,
            metalness: 0,
            normalMap: marble.normalMap,
            normalScale: new THREE.Vector2(0.6, 0.6),
            roughnessMap: marble.roughnessMap
        }));
        this.baseMaterial = stone;
        const top = this.track(new THREE.MeshStandardMaterial({
            map: this.track(boardBorderTexture()),
            color: 0xbfae8e,
            roughness: 0.55,
            metalness: 1,
            envMapIntensity: 1.1,
            normalMap: metal.normalMap,
            normalScale: new THREE.Vector2(0.55, 0.55),
            roughnessMap: metal.roughnessMap
        }));
        this.borderMaterial = top;
        const materials = [
            stone,
            stone,
            top,
            stone,
            stone,
            stone
        ];
        const base = new THREE.Mesh(geometry, materials);
        base.position.y = -0.42;
        base.castShadow = true;
        base.receiveShadow = true;
        this.group.add(base);
        const trimGeometry = this.track(new RoundedBoxGeometry(size + 0.18, 0.14, size + 0.18, 3, 0.06));
        const trim = this.track(new THREE.MeshStandardMaterial({
            color: 0x8a6a33,
            roughness: 0.28,
            metalness: 0.95,
            emissive: 0x2a1a06,
            emissiveIntensity: 0.4,
            envMapIntensity: 1.4
        }));
        this.trimMaterial = trim;
        const trimMesh = new THREE.Mesh(trimGeometry, trim);
        trimMesh.position.y = -0.7;
        trimMesh.castShadow = true;
        this.group.add(trimMesh);
    }
    buildHighlights() {
        const glowGeometry = this.track(new THREE.PlaneGeometry(TILE * 0.98, TILE * 0.98));
        const markerGeometry = this.track(new THREE.PlaneGeometry(TILE * 0.92, TILE * 0.92));
        const beamGeometry = this.track(new THREE.CylinderGeometry(TILE * 0.4, TILE * 0.44, 0.55, 20, 1, true));
        const glowMap = this.track(radialTexture("rgba(255,255,255,0.95)", "rgba(255,255,255,0)"));
        const beamMap = this.track(columnTexture());
        this.markerMaps = {
            select: this.track(selectMarkerTexture()),
            move: this.track(moveMarkerTexture()),
            capture: this.track(captureMarkerTexture()),
            castle: this.track(castleMarkerTexture()),
            promote: this.track(promoteMarkerTexture()),
            check: this.track(captureMarkerTexture()),
            hint: this.track(moveMarkerTexture()),
            last: null
        };
        let index = 0;
        for(let rank = 1; rank <= 8; rank += 1){
            for(let fileIndex = 0; fileIndex < 8; fileIndex += 1){
                const square = `${FILES[fileIndex]}${rank}`;
                const glowMaterial = this.track(new THREE.MeshBasicMaterial({
                    map: glowMap,
                    color: 0xffffff,
                    transparent: true,
                    opacity: 0,
                    depthWrite: false,
                    blending: THREE.AdditiveBlending
                }));
                const glow = new THREE.Mesh(glowGeometry, glowMaterial);
                glow.rotation.x = -Math.PI / 2;
                glow.position.copy(squareToWorld(square, BOARD_TOP + 0.008));
                glow.visible = false;
                glow.renderOrder = 2;
                this.group.add(glow);
                const markerMaterial = this.track(new THREE.MeshBasicMaterial({
                    color: 0xffffff,
                    transparent: true,
                    opacity: 0,
                    depthWrite: false,
                    blending: THREE.AdditiveBlending
                }));
                const marker = new THREE.Mesh(markerGeometry, markerMaterial);
                marker.rotation.x = -Math.PI / 2;
                marker.position.copy(squareToWorld(square, BOARD_TOP + 0.016));
                marker.visible = false;
                marker.renderOrder = 4;
                this.group.add(marker);
                const beamMaterial = this.track(new THREE.MeshBasicMaterial({
                    map: beamMap,
                    color: 0xffffff,
                    transparent: true,
                    opacity: 0,
                    depthWrite: false,
                    side: THREE.DoubleSide,
                    blending: THREE.AdditiveBlending
                }));
                const beam = new THREE.Mesh(beamGeometry, beamMaterial);
                beam.position.copy(squareToWorld(square, BOARD_TOP + 0.275));
                beam.visible = false;
                beam.renderOrder = 3;
                this.group.add(beam);
                this.slots.set(square, {
                    glow,
                    glowMaterial,
                    marker,
                    markerMaterial,
                    beam,
                    beamMaterial,
                    kind: null,
                    pulse: false,
                    age: 0,
                    phase: index % 7 * 0.42
                });
                index += 1;
            }
        }
    }
    buildShroud() {
        const geometry = this.track(new THREE.PlaneGeometry(TILE * 1.01, TILE * 1.01));
        const map = this.track(tileMaskTexture());
        for(let rank = 1; rank <= 8; rank += 1){
            for(let fileIndex = 0; fileIndex < 8; fileIndex += 1){
                const square = `${FILES[fileIndex]}${rank}`;
                const material = this.track(new THREE.MeshBasicMaterial({
                    map,
                    color: 0x05070e,
                    transparent: true,
                    opacity: 0,
                    depthWrite: false
                }));
                const mesh = new THREE.Mesh(geometry, material);
                mesh.rotation.x = -Math.PI / 2;
                mesh.position.copy(squareToWorld(square, BOARD_TOP + 0.004));
                mesh.visible = false;
                mesh.renderOrder = 1;
                this.group.add(mesh);
                this.shrouds.set(square, {
                    mesh,
                    material,
                    target: 0,
                    current: 0,
                    delay: 0
                });
            }
        }
    }
    setShroud(reachable, origin) {
        if (!reachable) {
            for (const slot of this.shrouds.values()){
                slot.target = 0;
                slot.delay = 0;
            }
            return;
        }
        const lit = new Set(reachable);
        const originPosition = origin ? squareToWorld(origin) : null;
        for (const [square, slot] of this.shrouds){
            const clear = lit.has(square);
            slot.target = clear ? 0 : SHROUD_OPACITY;
            slot.delay = clear || !originPosition ? 0 : Math.min(squareToWorld(square).distanceTo(originPosition) / TILE * 0.016, 0.12);
        }
    }
    updateShroud(delta) {
        for (const slot of this.shrouds.values()){
            if (slot.delay > 0) {
                slot.delay -= delta;
                if (slot.delay > 0) continue;
            }
            if (Math.abs(slot.target - slot.current) < 0.002) {
                if (slot.current !== slot.target) {
                    slot.current = slot.target;
                    slot.material.opacity = slot.current;
                    slot.mesh.visible = slot.current > 0.004;
                }
                continue;
            }
            const speed = slot.target > slot.current ? 8 : 13;
            slot.current += (slot.target - slot.current) * Math.min(1, delta * speed);
            slot.material.opacity = slot.current;
            slot.mesh.visible = slot.current > 0.004;
        }
    }
    buildImpactWaves() {
        const ringGeometry = this.track(new THREE.PlaneGeometry(TILE * 2.4, TILE * 2.4));
        const flareGeometry = this.track(new THREE.PlaneGeometry(TILE * 1.5, TILE * 1.5));
        const ringMap = this.track(shockwaveTexture());
        const flareMap = this.track(radialTexture("rgba(255,255,255,1)", "rgba(255,255,255,0)"));
        for(let i = 0; i < 4; i += 1){
            const ringMaterial = this.track(new THREE.MeshBasicMaterial({
                map: ringMap,
                transparent: true,
                opacity: 0,
                depthWrite: false,
                blending: THREE.AdditiveBlending
            }));
            const ring = new THREE.Mesh(ringGeometry, ringMaterial);
            ring.rotation.x = -Math.PI / 2;
            ring.visible = false;
            ring.renderOrder = 6;
            this.group.add(ring);
            const flareMaterial = this.track(new THREE.MeshBasicMaterial({
                map: flareMap,
                transparent: true,
                opacity: 0,
                depthWrite: false,
                blending: THREE.AdditiveBlending
            }));
            const flare = new THREE.Mesh(flareGeometry, flareMaterial);
            flare.rotation.x = -Math.PI / 2;
            flare.visible = false;
            flare.renderOrder = 7;
            this.group.add(flare);
            this.waves.push({
                ring,
                ringMaterial,
                flare,
                flareMaterial,
                age: 0,
                duration: 0.5,
                active: false
            });
        }
    }
    buildLandingRipples() {
        const ringGeometry = this.track(new THREE.PlaneGeometry(TILE * 2.1, TILE * 2.1));
        const glowGeometry = this.track(new THREE.PlaneGeometry(TILE * 1.35, TILE * 1.35));
        const ringMap = this.track(landingRingTexture());
        const glowMap = this.track(radialTexture("rgba(255,255,255,0.9)", "rgba(255,255,255,0)"));
        for(let i = 0; i < 5; i += 1){
            const ringMaterial = this.track(new THREE.MeshBasicMaterial({
                map: ringMap,
                transparent: true,
                opacity: 0,
                depthWrite: false,
                blending: THREE.AdditiveBlending
            }));
            const ring = new THREE.Mesh(ringGeometry, ringMaterial);
            ring.rotation.x = -Math.PI / 2;
            ring.visible = false;
            ring.renderOrder = 6;
            this.group.add(ring);
            const glowMaterial = this.track(new THREE.MeshBasicMaterial({
                map: glowMap,
                transparent: true,
                opacity: 0,
                depthWrite: false,
                blending: THREE.AdditiveBlending
            }));
            const glow = new THREE.Mesh(glowGeometry, glowMaterial);
            glow.rotation.x = -Math.PI / 2;
            glow.visible = false;
            glow.renderOrder = 5;
            this.group.add(glow);
            this.landings.push({
                ring,
                ringMaterial,
                glow,
                glowMaterial,
                age: 0,
                duration: 0.7,
                strength: 1,
                active: false
            });
        }
    }
    land(square, color = 0xffd6a0, strength = 1) {
        const centre = squareToWorld(square, BOARD_TOP + 0.018);
        const ripple = this.landings[this.landingCursor % this.landings.length];
        this.landingCursor += 1;
        ripple.age = 0;
        ripple.duration = 0.62 + strength * 0.16;
        ripple.strength = strength;
        ripple.active = true;
        ripple.ring.position.copy(centre);
        ripple.ring.rotation.z = Math.random() * Math.PI * 2;
        ripple.ring.scale.setScalar(0.2);
        ripple.ring.visible = true;
        ripple.ringMaterial.color.setHex(color);
        ripple.glow.position.copy(centre).setY(BOARD_TOP + 0.014);
        ripple.glow.scale.setScalar(0.6);
        ripple.glow.visible = true;
        ripple.glowMaterial.color.setHex(color);
        this.joltTiles(square, strength * 0.42, 1.4);
    }
    impact(square, color = 0xff6a3c, strength = 1) {
        const centre = squareToWorld(square, BOARD_TOP + 0.02);
        const wave = this.waves[this.waveCursor % this.waves.length];
        this.waveCursor += 1;
        wave.age = 0;
        wave.duration = 0.6;
        wave.active = true;
        wave.ring.position.copy(centre);
        wave.ring.rotation.z = Math.random() * Math.PI;
        wave.ring.visible = true;
        wave.ringMaterial.color.setHex(color);
        wave.flare.position.copy(centre).setY(BOARD_TOP + 0.03);
        wave.flare.visible = true;
        wave.flareMaterial.color.setHex(0xfff3d2);
        this.joltTiles(square, strength, 2.2);
    }
    joltTiles(square, strength, reach) {
        if (strength <= 0) return;
        const origin = squareToWorld(square);
        for (const [target, tile] of this.tileBySquare){
            const distance = squareToWorld(target).distanceTo(origin) / TILE;
            if (distance > reach) continue;
            const falloff = Math.max(0, 1 - distance / (reach + 0.2));
            const amount = strength * falloff * falloff;
            if (amount < 0.04) continue;
            this.jolts = this.jolts.filter((entry)=>entry.tile !== tile);
            this.jolts.push({
                tile,
                home: tile.userData.home.clone(),
                age: -distance * 0.035,
                strength: amount,
                duration: 0.5 + distance * 0.06,
                seed: Math.random() * Math.PI * 2
            });
        }
    }
    updateImpacts(delta) {
        for(let i = this.jolts.length - 1; i >= 0; i -= 1){
            const jolt = this.jolts[i];
            jolt.age += delta;
            if (jolt.age < 0) continue;
            const t = jolt.age / jolt.duration;
            if (t >= 1) {
                jolt.tile.position.copy(jolt.home);
                jolt.tile.rotation.set(0, 0, 0);
                this.jolts.splice(i, 1);
                continue;
            }
            const decay = Math.exp(-t * 6.5) * (1 - t);
            const swing = Math.sin(jolt.age * 34 + jolt.seed) * decay * jolt.strength;
            jolt.tile.position.set(jolt.home.x + Math.sin(jolt.age * 41 + jolt.seed) * decay * jolt.strength * 0.035, jolt.home.y - swing * 0.13, jolt.home.z + Math.cos(jolt.age * 38 + jolt.seed) * decay * jolt.strength * 0.035);
            jolt.tile.rotation.set(swing * 0.05, 0, Math.cos(jolt.age * 30 + jolt.seed) * decay * jolt.strength * 0.05);
        }
        for (const wave of this.waves){
            if (!wave.active) continue;
            wave.age += delta;
            const t = wave.age / wave.duration;
            if (t >= 1) {
                wave.active = false;
                wave.ring.visible = false;
                wave.flare.visible = false;
                wave.ringMaterial.opacity = 0;
                wave.flareMaterial.opacity = 0;
                continue;
            }
            const eased = 1 - Math.pow(1 - t, 2.6);
            wave.ring.scale.setScalar(0.25 + eased * 1.35);
            wave.ringMaterial.opacity = Math.pow(1 - t, 1.7) * 0.95;
            wave.ring.rotation.z += delta * 0.6;
            const flareT = Math.min(1, wave.age / 0.18);
            wave.flare.scale.setScalar(0.5 + flareT * 1.1);
            wave.flareMaterial.opacity = Math.pow(1 - flareT, 2) * 1.1;
            wave.flare.visible = flareT < 1;
        }
        for (const ripple of this.landings){
            if (!ripple.active) continue;
            ripple.age += delta;
            const t = ripple.age / ripple.duration;
            if (t >= 1) {
                ripple.active = false;
                ripple.ring.visible = false;
                ripple.glow.visible = false;
                ripple.ringMaterial.opacity = 0;
                ripple.glowMaterial.opacity = 0;
                continue;
            }
            const eased = 1 - Math.pow(1 - t, 3);
            ripple.ring.scale.setScalar(0.2 + eased * (0.85 + ripple.strength * 0.5));
            ripple.ringMaterial.opacity = Math.sin(Math.PI * Math.pow(t, 0.55)) * 0.55 * ripple.strength;
            ripple.ring.rotation.z += delta * 0.35;
            const glowT = Math.min(1, ripple.age / (ripple.duration * 0.45));
            ripple.glow.scale.setScalar(0.6 + glowT * 0.75);
            ripple.glowMaterial.opacity = Math.pow(1 - glowT, 2.1) * 0.5 * ripple.strength;
            ripple.glow.visible = glowT < 1;
        }
    }
    clearHighlights(kinds) {
        if (!kinds) this.setShroud(null);
        for (const slot of this.slots.values()){
            if (kinds && slot.kind && !kinds.includes(slot.kind)) continue;
            slot.kind = null;
            slot.pulse = false;
            slot.age = 0;
            slot.glow.visible = false;
            slot.marker.visible = false;
            slot.beam.visible = false;
            slot.glowMaterial.opacity = 0;
            slot.markerMaterial.opacity = 0;
            slot.beamMaterial.opacity = 0;
        }
    }
    setHighlight(square, kind, pulse = false, delay = 0) {
        const slot = this.slots.get(square);
        if (!slot) return;
        const restart = slot.kind !== kind;
        slot.kind = kind;
        slot.pulse = pulse;
        if (restart) slot.age = -delay;
        const color = HIGHLIGHT_COLORS[kind];
        slot.glowMaterial.color.setHex(color);
        slot.markerMaterial.color.setHex(color);
        slot.beamMaterial.color.setHex(color);
        const markerMap = this.markerMaps[kind];
        slot.markerMaterial.map = markerMap;
        slot.markerMaterial.needsUpdate = true;
        slot.marker.rotation.z = 0;
        const visible = slot.age >= 0;
        slot.glow.visible = visible;
        slot.marker.visible = visible && markerMap !== null;
        slot.beam.visible = visible && BEAM_OPACITY[kind] > 0;
    }
    setHover(square) {
        const material = this.hoverRing.material;
        if (!square) {
            material.opacity = 0;
            return;
        }
        this.hoverRing.position.copy(squareToWorld(square, BOARD_TOP + 0.014));
        material.opacity = 0.5;
    }
    update(delta) {
        this.elapsed += delta;
        this.updateImpacts(delta);
        this.updateShroud(delta);
        for (const slot of this.slots.values()){
            const kind = slot.kind;
            if (!kind) continue;
            slot.age += delta;
            if (slot.age < 0) {
                slot.glow.visible = false;
                slot.marker.visible = false;
                slot.beam.visible = false;
                continue;
            }
            const hasMarker = this.markerMaps[kind] !== null;
            const hasBeam = BEAM_OPACITY[kind] > 0;
            slot.glow.visible = true;
            slot.marker.visible = hasMarker;
            slot.beam.visible = hasBeam;
            const t = Math.min(slot.age / POP_DURATION, 1);
            const pop = easeOutBack(t);
            const wave = (Math.sin(this.elapsed * (slot.pulse ? 5.6 : 3.4) + slot.phase) + 1) * 0.5;
            const breath = slot.pulse ? 0.45 + wave * 0.85 : 0.8 + wave * 0.25;
            const fade = t;
            slot.glowMaterial.opacity = GLOW_OPACITY[kind] * breath * fade;
            slot.glow.scale.setScalar(0.55 + pop * 0.45);
            if (hasMarker) {
                slot.markerMaterial.opacity = MARKER_OPACITY[kind] * (0.72 + breath * 0.34) * fade;
                slot.marker.scale.setScalar(0.35 + pop * 0.65 + (slot.pulse ? wave * 0.05 : wave * 0.02));
                slot.marker.rotation.z += delta * MARKER_SPIN[kind];
            }
            if (hasBeam) {
                slot.beamMaterial.opacity = BEAM_OPACITY[kind] * breath * fade;
                slot.beam.scale.set(1, 0.4 + pop * 0.6, 1);
                slot.beam.position.y = BOARD_TOP + 0.275 * (0.4 + pop * 0.6);
            }
        }
    }
    applyArena(look) {
        this.lightTileMaterial.color.setHex(look.board.light);
        this.darkTileMaterial.color.setHex(look.board.dark);
        this.baseMaterial?.color.setHex(look.board.base);
        this.borderMaterial?.color.setHex(look.board.border);
        this.trimMaterial?.color.setHex(look.board.trim);
    }
    dispose() {
        for (const item of this.disposables)item.dispose();
        this.disposables = [];
        this.slots.clear();
        this.shrouds.clear();
        this.group.clear();
    }
}
