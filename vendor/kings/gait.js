// Adapted from King's Gambit, MIT. See vendor/kings/LICENSE.
export const GAITS = {
    k: {
        stepsPerTile: 1.55,
        cadence: 1.85,
        timbre: "regal",
        volume: 1
    },
    q: {
        stepsPerTile: 1.7,
        cadence: 2.1,
        timbre: "regal",
        volume: 0.88
    },
    r: {
        stepsPerTile: 1.5,
        cadence: 1.95,
        timbre: "plate",
        volume: 1.12
    },
    b: {
        stepsPerTile: 1.9,
        cadence: 2.45,
        timbre: "leather",
        volume: 0.78
    },
    n: {
        stepsPerTile: 2,
        cadence: 2.9,
        timbre: "plate",
        volume: 0.95
    },
    p: {
        stepsPerTile: 2,
        cadence: 2.7,
        timbre: "scuff",
        volume: 0.72
    }
};
export function strideEasing(ramp) {
    const r = Math.min(0.4, Math.max(0.02, ramp));
    const span = 1 - r;
    return (t)=>{
        if (t <= r) return t * t * 0.5 / r / span;
        if (t >= 1 - r) {
            const rest = 1 - t;
            return (span - rest * rest * 0.5 / r) / span;
        }
        return (t - r * 0.5) / span;
    };
}
