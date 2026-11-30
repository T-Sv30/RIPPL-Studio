/*
MIT License

Copyright (c) 2017 Pavel Dobryakov

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/

'use strict';

const APP_VERSION = '1.0.12';

const has = (object, key) => Object.prototype.hasOwnProperty.call(object, key);

// Simulation section

// Internal render scale (Performance → render scale); a var so it exists before config is created
var renderScaleFactor = 1;

const canvas = document.getElementsByTagName('canvas')[0];
resizeCanvas();

let config = {
    SIM_RESOLUTION: 128,
    DYE_RESOLUTION: 1024,
    CAPTURE_RESOLUTION: 1080,
    DENSITY_DISSIPATION: 1,
    VELOCITY_DISSIPATION: 0.2,
    PRESSURE: 0.8,
    PRESSURE_ITERATIONS: 20,
    CURL: 30,
    SPLAT_RADIUS: 0.25,
    SPLAT_FORCE: 6000,
    SHADING: true,
    COLORFUL: true,
    COLOR_UPDATE_SPEED: 10,
    PAUSED: false,
    BACK_COLOR: { r: 0, g: 0, b: 0 },
    TRANSPARENT: false,
    BLOOM: true,
    BLOOM_ITERATIONS: 8,
    BLOOM_RESOLUTION: 256,
    BLOOM_INTENSITY: 0.8,
    BLOOM_THRESHOLD: 0.6,
    BLOOM_SOFT_KNEE: 0.7,
    SUNRAYS: true,
    SUNRAYS_RESOLUTION: 196,
    SUNRAYS_WEIGHT: 1.0,
    SPEED: 1.0,
    INTENSITY: 1.0,
    PALETTE: 'Classic',
    AUTO_TRANSITION: false,
    TRANSITION_TIME: 10,
    BACKGROUND: 'Black',
    RAINBOW: false,
    // Color over the fluid's life: it starts in the first color and shifts through the others as it ages
    AGE_COLORS: false,
    AGE_COLOR_COUNT: 8,
    AGE_COLOR_1: { r: 255, g: 214, b: 64 },
    AGE_COLOR_2: { r: 255, g: 140, b: 40 },
    AGE_COLOR_3: { r: 255, g: 56, b: 96 },
    AGE_COLOR_4: { r: 230, g: 60, b: 220 },
    AGE_COLOR_5: { r: 130, g: 70, b: 255 },
    AGE_COLOR_6: { r: 50, g: 110, b: 255 },
    AGE_COLOR_7: { r: 40, g: 210, b: 240 },
    AGE_COLOR_8: { r: 60, g: 230, b: 120 },
    AGE_COLOR_SATURATION: 100,
    AGE_COLOR_SHARPNESS: 0,
    AGE_COLOR_TIME: 50,
    RAINBOW_SPEED: 0.12,
    BLACKLIGHT: false,
    TRAILS: false,
    RANDOM_INJECTION: false,
    AUTOPLAY: false,
    VORTEX: false,
    KALEIDOSCOPE: false,
    KALEIDO_SEGMENTS: 6,
    // Stage 1 (0-100 percentages unless noted)
    PRESSURE_LEVEL: 'Norm',
    VISCOSITY: 0,
    GRAVITY: 0,
    TURBULENCE: 0,
    FLOW_STRENGTH: 50,
    SWIRL: 0,
    BUOYANCY: 50,
    ELASTICITY: 0,
    FLOW_DIRECTION: 'None',
    FLOW_SPEED: 30,
    RANDOMNESS: 0,
    EDGE: 'Wall',
    REPEL_STRENGTH: 50,
    REPEL_DISTANCE: 15,
    EDGE_FRICTION: 0,
    EDGE_BOUNCE: 0,
    EDGE_SOFTNESS: 50,
    CORNER: 'Normal',
    // Stage 2
    TOUCH_RADIUS: 50,
    TOUCH_ATTRACTION: 0,
    TOUCH_REPULSION: 0,
    MULTI_TOUCH: 50,
    CONTINUOUS_DRAWING: false,
    TOUCH_SENSITIVITY: 50,
    GESTURE: 'Push',
    INJECTION: 'Continuous',
    FORCE_FIELD: 'None',
    FIELD_STRENGTH: 50,
    // Stage 3: effects, blacklight, filters
    MIRROR_MODE: 'None',
    FLARE: false,
    FLARE_STYLE: 'Soft',
    GAMMA: false,
    GAMMA_MODE: 'Standard',
    SPECULAR: false,
    SPECULAR_STYLE: 'Glossy',
    GLOW_INTENSITY: 0,
    GLOW_RADIUS: 40,
    REFRACTION: 0,
    REFLECTION: 0,
    TRANSPARENCY: 0,
    SOFT_HIGHLIGHTS: true,
    EXPOSURE: 50,
    DEPTH: 0,
    BLACKLIGHT_INTENSITY: 60,
    FLUORESCENCE: 50,
    UV_MODE: 'Full Spectrum',
    PIXELS: false,
    PIXEL_MODE: '4×',
    NEON: false,
    EMBOSS: false,
    FRINGE: false,
    FILTER: false,
    SATURATION: 50,
    CONTRAST: 50,
    INVERT: false,
    SHAKE: false,
    SHAKE_STYLE: 'Normal',
    MOTION: false,
    MOTION_STYLE: 'Smooth',
    MOTION_INTENSITY: 50,
    VIDEO_LENGTH: '10 s',
    VIDEO_BLUR: true,
    CHROMATIC_ABERRATION: 0,
    BLUR: 0,
    SHARPEN: 0,
    COLOR_VARIATION: 0,
    // Stage 4: particles
    PARTICLES: false,
    PARTICLE_MIX: 50,
    PARTICLE_INTENSITY: 50,
    PARTICLE_SPEED: 50,
    PARTICLE_AMOUNT: 'Very High',
    PARTICLE_STYLE: 'Glow',
    PARTICLE_SIZE: 20,
    PARTICLE_LENGTH: 40,
    PARTICLE_DENSITY: 100,
    PARTICLE_GLOW: 30,
    PARTICLE_SPREAD: 100,
    PARTICLE_DRAG: 50,
    PARTICLE_PUSH: 50,
    PARTICLE_TURBULENCE: 0,
    PARTICLE_FADE: 30,
    PARTICLE_ATTRACTION: 0,
    PARTICLE_COLLISION: false,
    PARTICLE_TRAILS: false,
    PARTICLE_COLOR_MODE: 'Fluid Color',
    PARTICLE_COLOR: { r: 120, g: 220, b: 255 },
    // Stage 5
    SIM_MODE: 'Standard Fluid',
    // Stage 6
    FPS_LIMIT: 'Unlimited',
    ADAPTIVE_QUALITY: false,
    PERFORMANCE_MODE: 'Performance',
    RENDER_SCALE: 100,
    EFFECT_QUALITY: 'Medium',
    PARTICLE_LIMIT: 'Maximum',
    BATTERY_SAVER: false,
    PREMIUM: true,
    // Stage 7
    TEXT: false,
    TEXT_MODE: 'Paint',
    TEXT_CONTENT: 'RIPPL Studio',
    TEXT_FONT: 'Sans',
    TEXT_SIZE: 40,
    TEXT_COLOR: { r: 255, g: 255, b: 255 },
    TEXT_OUTLINE: false,
    TEXT_OUTLINE_THICKNESS: 30,
    TEXT_GLOW: false,
    TEXT_GLOW_INTENSITY: 50,
    TEXT_X: 50,
    TEXT_Y: 50,
    TEXT_ROTATION: 50,
    TEXT_OPACITY: 100,
    BG_BRIGHTNESS: 50,
    BG_BLUR: 0,
    BG_OPACITY: 100,
    SPLASHES: false,
    WALLPAPER_CLEAR: false,
    // Reacts to: the world beyond your fingers
    SOUND: false,
    SOUND_SENSITIVITY: 50,
    SOUND_PULSE: 60,
    SOUND_STIR: 50,
    SOUND_GLOW: 50,
    SOUND_SPARKS: 50,
    TILT: false,
    TILT_STRENGTH: 50,
    SHAKE_BURST: false,
    TIME_OF_DAY: false,
    FOLLOW_THEME: false,
    WAKE_RIPPLE: false,
    BATTERY_TINT: false,
}


// RIPPL Studio features: palettes, backgrounds, modes and emitters

const PALETTES = {
    'Classic': null, // full spectrum
    'Sunset':  ['#ff5e62', '#ff9966', '#ffcc33', '#e8366f', '#8e2de2'],
    'Ocean':   ['#00c6ff', '#0072ff', '#00e5c0', '#1de9b6', '#3d5afe'],
    'Aurora':  ['#00ff87', '#60efff', '#0061ff', '#a855f7', '#22d3ee'],
    'Fire':    ['#ff2a00', '#ff7b00', '#ffb700', '#ff0040', '#ffd000'],
    'Neon':    ['#ff00e6', '#00fff0', '#fffb00', '#7c00ff', '#00ff6a'],
    'Candy':   ['#ff6ec7', '#ffb3de', '#a0e7ff', '#c3a6ff', '#ff9a8b'],
    'Forest':  ['#2ecc71', '#a8e063', '#00b894', '#f9d423', '#56ab2f'],
    'Galaxy':  ['#6a00f4', '#b100e8', '#3d5afe', '#ff4ecd', '#00b4ff'],
    'Ice':     ['#c9f2ff', '#7fdbff', '#39cccc', '#8ab6ff', '#5e60ce'],
    'Gold':    ['#ffd700', '#ffb300', '#ff8f00', '#fff1a8', '#c77d00'],
};
const PALETTE_NAMES = Object.keys(PALETTES);

// top, bottom, glow (glow is added as a soft radial light in the middle)
const BACKGROUNDS = {
    'Black':      ['#000000', '#000000', '#000000'],
    'White':      ['#ffffff', '#f2f2f4', '#000000'],
    'Transparent': null, // nothing drawn; screenshots get a transparent background
    'Custom':     null, // uses BACK_COLOR
    'Midnight':   ['#0b1026', '#000000', '#0a1a40'],
    'Nebula':     ['#1a0533', '#05010d', '#3b0a5e'],
    'Deep Ocean': ['#002233', '#000814', '#003b5c'],
    'Ember':      ['#1f0500', '#000000', '#3d0c00'],
    'Forest':     ['#04170f', '#000604', '#0b2e1c'],
    'Charcoal':   ['#2b2b2e', '#121214', '#000000'],
    'Paper':      ['#f5f2ea', '#e4ded0', '#000000'],
};
const BACKGROUND_NAMES = Object.keys(BACKGROUNDS);

function hexToRGB (hex) {
    const n = parseInt(hex.slice(1), 16);
    return { r: ((n >> 16) & 255) / 255, g: ((n >> 8) & 255) / 255, b: (n & 255) / 255 };
}

const PALETTE_RGB = {};
PALETTE_NAMES.forEach(name => {
    PALETTE_RGB[name] = PALETTES[name] ? PALETTES[name].map(hexToRGB) : null;
});

function lerpColor (a, b, t) {
    return { r: a.r + (b.r - a.r) * t, g: a.g + (b.g - a.g) * t, b: a.b + (b.b - a.b) * t };
}

function frac (u) {
    return u - Math.floor(u);
}

function smooth01 (t) {
    t = Math.min(Math.max(t, 0), 1);
    return t * t * (3 - 2 * t);
}

// Color along a palette, treated as a looping gradient (u in [0, 1))
function paletteColor (name, u) {
    u = frac(u);
    const colors = PALETTE_RGB[name];
    if (!colors) return HSVtoRGB(u, 1.0, 1.0);
    const f = u * colors.length;
    const i = Math.floor(f) % colors.length;
    const j = (i + 1) % colors.length;
    return lerpColor(colors[i], colors[j], smooth01(f - Math.floor(f)));
}

// Palette crossfade state
let paletteFrom = config.PALETTE;
let paletteTo = config.PALETTE;
let paletteMix = 1;
let paletteFadeTime = 1.2;
let paletteHold = 0;

function setPalette (name, fadeSeconds) {
    if (!has(PALETTES, name)) return;
    paletteFrom = paletteMix < 0.5 ? paletteFrom : paletteTo;
    paletteTo = name;
    paletteMix = 0;
    paletteFadeTime = Math.max(0.05, fadeSeconds);
    paletteHold = 0;
    config.PALETTE = name;
}

function nextPaletteName () {
    const i = PALETTE_NAMES.indexOf(paletteTo);
    return PALETTE_NAMES[(i + 1) % PALETTE_NAMES.length];
}

function updatePalette (dt) {
    if (paletteMix < 1)
        paletteMix = Math.min(1, paletteMix + dt / paletteFadeTime);

    if (config.AUTO_TRANSITION && !config.PAUSED) {
        paletteHold += dt;
        if (paletteHold >= config.TRANSITION_TIME) {
            const next = nextPaletteName();
            setPalette(next, Math.min(4, config.TRANSITION_TIME * 0.5));
            absorbAutomaticChange();
            showToast('Palette · ' + next);
        }
    }
}

function samplePalette (u) {
    const to = paletteColor(paletteTo, u);
    const base = paletteMix >= 1 ? to : lerpColor(paletteColor(paletteFrom, u), to, smooth01(paletteMix));
    return tintColor(base, u);
}

// The time of day and the battery can pull the colors toward another palette (see "Reacts to")
function tintColor (color, u) {
    let c = color;
    [daylight, battery].forEach(t => {
        if (t.mix > 0 && t.palette) c = lerpColor(c, paletteColor(t.palette, u), t.mix);
    });
    return c;
}

// Blacklight: push every color to full saturation and extra brightness
function neonize (c) {
    const mx = Math.max(c.r, c.g, c.b);
    const mn = Math.min(c.r, c.g, c.b);
    if (mx - mn < 1e-4) return { r: c.r * 1.6, g: c.g * 1.6, b: c.b * 1.6 };
    const k = 1.0 / (mx - mn);
    return { r: (c.r - mn) * k * 1.6, g: (c.g - mn) * k * 1.6, b: (c.b - mn) * k * 1.6 };
}

const AGE_COLOR_MAX = 8;
const AGE_COLOR_KEYS = Array.from({ length: AGE_COLOR_MAX }, (unused, i) => 'AGE_COLOR_' + (i + 1));
const AGE_COLOR_COUNTS = { '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8 };

// The hue of a color chosen for the fluid's life, at full brightness: how bright the fluid is
// comes from how much of it there is. Black has no hue and would erase the fluid, so it is white.
// Saturation then moves it between white (0%) and the full color (100%).
function ageColorTint (c) {
    const m = Math.max(c.r, c.g, c.b);
    if (m < 1) return { r: 1, g: 1, b: 1 };
    const keep = Math.min(1, Math.max(0, config.AGE_COLOR_SATURATION / 100));
    const ch = v => 1 + (v / m - 1) * keep;
    return { r: ch(c.r), g: ch(c.g), b: ch(c.b) };
}

// All eight tints in a row, the way the shader takes them
function ageColorTints () {
    const out = new Float32Array(AGE_COLOR_MAX * 3);
    AGE_COLOR_KEYS.forEach((key, i) => {
        const t = ageColorTint(config[key]);
        out.set([t.r, t.g, t.b], i * 3);
    });
    return out;
}

function ageColorCount () {
    return Math.min(AGE_COLOR_MAX, Math.max(2, Math.round(config.AGE_COLOR_COUNT)));
}

// How much of the time between two colors the blend takes up, either side of halfway:
// 0.5 = blending the whole way (sharpness 0%), close to 0 = a sudden switch (100%)
function ageColorSoftness () {
    return Math.max(0.005, 0.5 * (1 - config.AGE_COLOR_SHARPNESS / 100));
}

// Seconds for fluid to go from its first color to its last one: 0% = 1 s, 100% = 30 s
function ageColorSeconds () {
    const p = config.AGE_COLOR_TIME / 100;
    return 1 + 29 * p * p;
}

function finishColor (c) {
    if (config.BLACKLIGHT) c = neonize(c);
    if (config.AGE_COLORS) {
        // New fluid goes in already wearing its first color
        const m = Math.max(c.r, c.g, c.b);
        const t = ageColorTint(config.AGE_COLOR_1);
        c = { r: t.r * m, g: t.g * m, b: t.b * m };
    }
    return { r: c.r * 0.15, g: c.g * 0.15, b: c.b * 0.15 };
}

let rainbowHue = Math.random();

// Color for emitters: u picks a spot on the palette (or rainbow wheel)
function colorAt (u) {
    if (config.RAINBOW) return finishColor(HSVtoRGB(frac(rainbowHue + u), 1.0, 1.0));
    return finishColor(samplePalette(u));
}

// Symmetry: Mirror reflects left/right, Kaleidoscope makes N rotated + reflected copies
function symmetryCopies (x, y, dx, dy) {
    if (config.KALEIDOSCOPE) {
        const n = Math.max(2, Math.round(config.KALEIDO_SEGMENTS));
        const ar = canvas.width / canvas.height;
        const px = (x - 0.5) * ar;
        const py = y - 0.5;
        const out = [];
        for (let k = 0; k < n; k++) {
            const a = (Math.PI * 2 * k) / n;
            const c = Math.cos(a), s = Math.sin(a);
            out.push([(px * c - py * s) / ar + 0.5, px * s + py * c + 0.5, dx * c - dy * s, dx * s + dy * c, false]);
            // reflected copy
            out.push([(-px * c - py * s) / ar + 0.5, -px * s + py * c + 0.5, -dx * c - dy * s, -dx * s + dy * c, true]);
        }
        return dedupeCopies(out);
    }
    switch (config.MIRROR_MODE) {
        case 'Horizontal':
            return dedupeCopies([[x, y, dx, dy, false], [1 - x, y, -dx, dy, true]]);
        case 'Vertical':
            return dedupeCopies([[x, y, dx, dy, false], [x, 1 - y, dx, -dy, true]]);
        case 'Diagonal':
            return dedupeCopies([[x, y, dx, dy, false], [1 - x, 1 - y, -dx, -dy, false]]);
        case 'Complex':
            return dedupeCopies([[x, y, dx, dy, false], [1 - x, y, -dx, dy, true],
                                 [x, 1 - y, dx, -dy, true], [1 - x, 1 - y, -dx, -dy, false]]);
    }
    return [[x, y, dx, dy, false]];
}

// Drop copies that land on the same spot moving the same way (they would only double the brightness)
function dedupeCopies (copies) {
    const out = [];
    for (const c of copies) {
        const dup = out.some(o =>
            Math.abs(o[0] - c[0]) < 1e-3 && Math.abs(o[1] - c[1]) < 1e-3 &&
            Math.abs(o[2] - c[2]) <= 1e-3 * (1 + Math.abs(c[2])) && Math.abs(o[3] - c[3]) <= 1e-3 * (1 + Math.abs(c[3])));
        if (!dup) out.push(c);
    }
    return out;
}

function emitSplat (x, y, dx, dy, color, dyeScale) {
    const k = dyeScale == null ? 1 : dyeScale;
    const r = config.RANDOMNESS / 100;
    if (r > 0) {
        const jitter = (Math.abs(dx) + Math.abs(dy) + 100) * r * 0.6;
        dx += (Math.random() - 0.5) * 2 * jitter;
        dy += (Math.random() - 0.5) * 2 * jitter;
    }
    const c = { r: color.r * k, g: color.g * k, b: color.b * k };
    symmetryCopies(x, y, dx, dy).forEach(s => splat(s[0], s[1], s[2], s[3], c));
}

// Auto-play: three wandering streams on slow, never-repeating paths
const autoplay = { t: Math.random() * 100, prev: [], burst: 2.5 };

function updateAutoplay (dt) {
    if (!config.AUTOPLAY || config.PAUSED) { autoplay.prev.length = 0; return; }
    autoplay.t += dt * config.SPEED;
    const t = autoplay.t;
    const force = config.SPLAT_FORCE * config.INTENSITY * 3.0;

    for (let k = 0; k < 3; k++) {
        const s = k * 2.17 + 0.5;
        const x = 0.5 + 0.34 * Math.sin(t * (0.53 + 0.11 * k) + s) * Math.cos(t * (0.21 + 0.05 * k) + s * 1.7)
                      + 0.1 * Math.sin(t * (1.13 + 0.17 * k) + s * 3.1);
        const y = 0.5 + 0.34 * Math.sin(t * (0.41 + 0.07 * k) + s * 2.3) * Math.cos(t * (0.17 + 0.04 * k) + s * 0.9)
                      + 0.1 * Math.cos(t * (0.97 + 0.13 * k) + s * 1.3);
        const prev = autoplay.prev[k];
        autoplay.prev[k] = { x, y };
        if (!prev) continue;
        const dx = correctDeltaX(x - prev.x) * force;
        const dy = correctDeltaY(y - prev.y) * force;
        emitSplat(x, y, dx, dy, colorAt(k / 3 + t * 0.04), 0.7);
    }

    autoplay.burst -= dt * config.SPEED;
    if (autoplay.burst <= 0) {
        autoplay.burst = 3 + Math.random() * 4;
        const color = colorAt(Math.random());
        const a = Math.random() * Math.PI * 2;
        const v = 900 * config.INTENSITY;
        emitSplat(0.15 + Math.random() * 0.7, 0.15 + Math.random() * 0.7, Math.cos(a) * v, Math.sin(a) * v, color, 8);
    }
}

// Vortex: arms orbiting the center, stirring a continuous whirlpool
const vortex = { t: 0, prev: [] };

function updateVortex (dt) {
    if (!config.VORTEX || config.PAUSED) { vortex.prev.length = 0; return; }
    vortex.t += dt * config.SPEED;
    const t = vortex.t;
    const ar = canvas.width / canvas.height;
    const mind = Math.min(ar, 1);
    const arms = 3;
    const rad = (0.2 + 0.07 * Math.sin(t * 0.6)) * mind;
    const force = config.SPLAT_FORCE * config.INTENSITY * 2.5;

    for (let k = 0; k < arms; k++) {
        const a = t * 1.6 + (Math.PI * 2 * k) / arms;
        const x = (rad * Math.cos(a)) / ar + 0.5;
        const y = rad * Math.sin(a) + 0.5;
        const prev = vortex.prev[k];
        vortex.prev[k] = { x, y };
        if (!prev) continue;
        const dx = correctDeltaX(x - prev.x) * force;
        const dy = correctDeltaY(y - prev.y) * force;
        emitSplat(x, y, dx, dy, colorAt(k / arms + t * 0.05), 0.7);
    }
}

// Random color injection: a burst of fresh, random colors at each new touch
let injectQueue = [];

function queueInjection (x, y) {
    if (config.RANDOM_INJECTION) injectQueue.push({ x, y });
}

function applyInjections () {
    while (injectQueue.length > 0) {
        const p = injectQueue.shift();
        const count = 5;
        const ar = canvas.width / canvas.height;
        for (let i = 0; i < count; i++) {
            const a = (Math.PI * 2 * i) / count + Math.random() * 0.6;
            const r = 0.03;
            const color = finishColor(HSVtoRGB(Math.random(), 1.0, 1.0));
            const v = 450 * config.INTENSITY;
            emitSplat(p.x + (Math.cos(a) * r) / ar, p.y + Math.sin(a) * r,
                      Math.cos(a) * v, Math.sin(a) * v, color, 3);
        }
    }
}

// Background: crossfades smoothly between presets
const bgCurrent = { top: { r: 0, g: 0, b: 0 }, bottom: { r: 0, g: 0, b: 0 }, glow: { r: 0, g: 0, b: 0 } };
let bgInitialized = false;

function backgroundTarget () {
    const preset = BACKGROUNDS[config.BACKGROUND];
    let top, bottom, glow;
    if (preset) {
        top = hexToRGB(preset[0]);
        bottom = hexToRGB(preset[1]);
        glow = hexToRGB(preset[2]);
    } else {
        top = bottom = normalizeColor(config.BACK_COLOR);
        glow = { r: 0, g: 0, b: 0 };
    }
    const toward = (name, mix) => {
        const b = BACKGROUNDS[name];
        if (!b || mix <= 0) return;
        top = lerpColor(top, hexToRGB(b[0]), mix);
        bottom = lerpColor(bottom, hexToRGB(b[1]), mix);
        glow = lerpColor(glow, hexToRGB(b[2]), mix);
    };
    toward(daylight.background, daylight.mix);
    toward('Paper', theme.mix);
    if (config.BLACKLIGHT) {
        const I = config.BLACKLIGHT_INTENSITY / 100;
        const f = 0.3 + 0.65 * I;
        const uv = uvColor();
        const tint = uv ? { r: uv[0] * 0.3, g: uv[1] * 0.3, b: uv[2] * 0.3 } : { r: 0.12, g: 0.0, b: 0.28 };
        top = lerpColor(top, { r: 0.02, g: 0.0, b: 0.06 }, f);
        bottom = lerpColor(bottom, { r: 0.0, g: 0.0, b: 0.02 }, f);
        glow = { r: glow.r + tint.r * I, g: glow.g + tint.g * I, b: glow.b + tint.b * I };
    }
    return { top, bottom, glow };
}

function updateBackground (dt) {
    const target = backgroundTarget();
    const k = bgInitialized ? 1 - Math.exp(-dt * 5) : 1;
    bgInitialized = true;
    bgCurrent.top = lerpColor(bgCurrent.top, target.top, k);
    bgCurrent.bottom = lerpColor(bgCurrent.bottom, target.bottom, k);
    bgCurrent.glow = lerpColor(bgCurrent.glow, target.glow, k);
}

function pick (list) {
    return list[Math.floor(Math.random() * list.length)];
}

function rand (min, max) {
    return min + Math.random() * (max - min);
}

// Randomize: a fresh, good-looking configuration in one tap
function randomizeConfig () {
    const palette = pick(PALETTE_NAMES);
    const background = pick(['Black', 'Black', 'Midnight', 'Nebula', 'Deep Ocean', 'Ember', 'Forest', 'Charcoal']);
    setPalette(palette, 0.6);
    config.BACKGROUND = background;
    config.CURL = Math.round(rand(5, 45));
    config.SPLAT_RADIUS = rand(0.12, 0.5);
    config.DENSITY_DISSIPATION = fadeRate(rand(0.76, 3));
    config.VELOCITY_DISSIPATION = rand(0.1, 0.8);
    config.BLOOM_INTENSITY = rand(0.5, 1.3);
    config.BLOOM_THRESHOLD = rand(0.45, 0.75);
    config.SUNRAYS_WEIGHT = rand(0.5, 1.0);
    config.RAINBOW = Math.random() < 0.25;
    config.TRAILS = Math.random() < 0.3;
    config.BLACKLIGHT = Math.random() < 0.2;
    const sym = Math.random();
    config.MIRROR_MODE = sym >= 0.5 && sym < 0.75 ? pick(['Horizontal', 'Vertical', 'Diagonal', 'Complex']) : 'None';
    config.KALEIDOSCOPE = sym >= 0.75;
    config.KALEIDO_SEGMENTS = Math.round(rand(3, 8));
    updateKeywords();
    refreshGUI();
    splatStack.push(Math.round(rand(8, 18)));

    let label = palette + ' · ' + background;
    if (config.KALEIDOSCOPE) label += ' · Kaleidoscope';
    else if (config.MIRROR_MODE !== 'None') label += ' · Mirror ' + config.MIRROR_MODE;
    showToast(label);
}

function toggleFreeze () {
    config.PAUSED = !config.PAUSED;
    showToast(config.PAUSED ? 'Frozen' : 'Resumed');
}

function toggleMode (key, label) {
    config[key] = !config[key];
    if (key === 'KALEIDOSCOPE' && config.KALEIDOSCOPE) config.MIRROR_MODE = 'None';
    if (key === 'BLACKLIGHT') updateKeywords();
    showToast(label + (config[key] ? ' on' : ' off'));
}

function cyclePalette () {
    const next = nextPaletteName();
    setPalette(next, 1.2);
    showToast('Palette · ' + next);
}

// Interface helpers

// Re-reads every visible control after the app changes settings by itself
function refreshGUI () {
    if (window.RipplUI) window.RipplUI.refresh();
}

// Keeps the dock, status line and open panel in step with the app. Runs 4 times a second.
let panelRefreshTimer = 0;

function refreshOpenPanel (dt) {
    panelRefreshTimer += dt;
    if (panelRefreshTimer < 0.25) return;
    panelRefreshTimer = 0;
    window.RipplUI.tick();
}

let toastTimer = null;

function showToast (text) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = text;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 1600);
}


function pointerPrototype () {
    this.id = -1;
    this.texcoordX = 0;
    this.texcoordY = 0;
    this.prevTexcoordX = 0;
    this.prevTexcoordY = 0;
    this.deltaX = 0;
    this.deltaY = 0;
    this.down = false;
    this.moved = false;
    this.color = [30, 0, 300];
    this.justDown = false;
    this.heldTime = 0;
    this.dirX = 0;
    this.dirY = 1;
}

let pointers = [];
let splatStack = [];
// Splats and touch effects are queued and applied in batches the next time anything reads the fluid
const splatQueue = { velocity: [], dye: [] };
const effectQueue = { velocity: [], dye: [] };
pointers.push(new pointerPrototype());

const { gl, ext } = getWebGLContext(canvas);

if (isMobile()) {
    config.DYE_RESOLUTION = 512;
}
if (!ext.supportLinearFiltering) {
    config.DYE_RESOLUTION = 512;
    config.SHADING = false;
    config.BLOOM = false;
    config.SUNRAYS = false;
}

// Stage 1: core controls (0-100% sliders, extra forces, edge behavior)

// Every slider in the UI is 0-100%. These map a percentage to the engine value and back.
const pctSpeedTo = p => p <= 50 ? p / 50 : 1 + (p - 50) / 25;          // 0..1x..3x, 50% = 1x
const pctSpeedFrom = v => v <= 1 ? v * 50 : 50 + (v - 1) * 25;
// Dissipation: seconds for color to fade 95% of the way out. The dye fades exponentially at
// rate d, so that takes ln(20) / d seconds. 0-80% runs 0.2 s to 3 s (3 s is the original
// engine's default), 80-99% stretches to a minute and 100% never fades, like a density
// diffusion of 0 in the original simulation.
const FADE_LN = Math.log(20);
const FADE_KNEE = 80;
const FADE_LONG = 60;
const fadeRate = seconds => FADE_LN / seconds;
const fadeSeconds = p => p >= 100 ? Infinity
    : p <= FADE_KNEE ? 0.2 + 2.8 * p / FADE_KNEE
    : 3 * Math.pow(FADE_LONG / 3, (p - FADE_KNEE) / (99 - FADE_KNEE));
const pctFadeTo = p => p >= 100 ? 0 : fadeRate(fadeSeconds(p));
const pctFadeFrom = d => {
    if (!(d > 0)) return 100;
    const sec = FADE_LN / d;
    if (sec <= 3) return Math.max(0, (sec - 0.2) / 2.8 * FADE_KNEE);
    return Math.min(99, FADE_KNEE + (99 - FADE_KNEE) * Math.log(sec / 3) / Math.log(FADE_LONG / 3));
};
// The brightest dye may get, keeping its hue. Color that never fades tops out at full strength (1),
// easing up to 2.5 for fades of about 3.3 s (rate 0.9) and faster. 2.5 still lets a fresh splash
// glow white-hot at its core, but stops strokes from piling up into a burnt-out white patch.
const DYE_CAP_RATE = 0.9;
const DYE_CAP = 2.5;
const dyeCapFor = rate => 1 + (DYE_CAP - 1) * Math.min(1, Math.max(0, rate) / DYE_CAP_RATE);

// Exposure: 0..100%, 50% = unchanged, each 25% halves or doubles the light (0.25x..4x)
const exposureScale = p => Math.pow(2, (p - 50) / 25);

const formatFade = p => {
    const sec = fadeSeconds(p);
    if (!isFinite(sec)) return 'Never';
    return sec < 10 ? sec.toFixed(1) + ' s' : Math.round(sec) + ' s';
};
const pctSquareTo = max => p => max * (p / 100) * (p / 100);           // finer control at the low end
const pctSquareFrom = max => v => 100 * Math.sqrt(Math.max(v, 0) / max);
const pctLinTo = (min, max) => p => min + (max - min) * p / 100;
const pctLinFrom = (min, max) => v => 100 * (v - min) / (max - min);

const PCT = {
    SPEED:           { cfg: 'SPEED',                to: pctSpeedTo,          from: pctSpeedFrom },
    RADIUS:          { cfg: 'SPLAT_RADIUS',         to: pctLinTo(0.01, 1),   from: pctLinFrom(0.01, 1) },
    DISSIPATION:     { cfg: 'DENSITY_DISSIPATION',  to: pctFadeTo,           from: pctFadeFrom },
    DRAG:            { cfg: 'VELOCITY_DISSIPATION', to: pctSquareTo(4),      from: pctSquareFrom(4) },
    VORTICITY:       { cfg: 'CURL',                 to: pctLinTo(0, 50),     from: pctLinFrom(0, 50) },
    PRESSURE_STR:    { cfg: 'PRESSURE',             to: pctLinTo(0, 1),      from: pctLinFrom(0, 1) },
    TOUCH_FORCE:     { cfg: 'INTENSITY',            to: pctSpeedTo,          from: pctSpeedFrom },
    BLOOM_INT:       { cfg: 'BLOOM_INTENSITY',      to: pctLinTo(0, 2),      from: pctLinFrom(0, 2) },
    BLOOM_THR:       { cfg: 'BLOOM_THRESHOLD',      to: pctLinTo(0, 1),      from: pctLinFrom(0, 1) },
    SUNRAYS_W:       { cfg: 'SUNRAYS_WEIGHT',       to: pctLinTo(0, 1),      from: pctLinFrom(0, 1) },
    RAINBOW_SPD:     { cfg: 'RAINBOW_SPEED',        to: pctLinTo(0, 1),      from: pctLinFrom(0, 1) },
};

const QUALITY_LEVELS = { 'Very Low': 128, 'Low': 256, 'Medium': 512, 'High': 1024, 'Super High': 1536, 'Ultra High': 2048 };
const PRESSURE_LEVELS = { 'Low': 10, 'Norm': 20, 'Max': 50 };
const EDGE_MODES = ['Wall', 'Wrap', 'Void', 'Repel'];
const CORNER_MODES = ['Normal', 'Rounded', 'Repel', 'Bounce', 'Absorb', 'Wrap'];
const FLOW_DIRECTIONS = {
    'None':           null,
    'Up':             [0, 1],
    'Down':           [0, -1],
    'Left':           [-1, 0],
    'Right':          [1, 0],
    'Up-Left':        [-Math.SQRT1_2, Math.SQRT1_2],
    'Up-Right':       [Math.SQRT1_2, Math.SQRT1_2],
    'Down-Left':      [-Math.SQRT1_2, -Math.SQRT1_2],
    'Down-Right':     [Math.SQRT1_2, -Math.SQRT1_2],
    'Radial Outward': 'out',
    'Radial Inward':  'in',
    'Circular':       'circle',
};
const SEGMENT_CHOICES = [2, 3, 4, 5, 6, 7, 8, 9, 10];
const TRANSITION_CHOICES = { '3 s': 3, '5 s': 5, '8 s': 8, '10 s': 10, '15 s': 15, '20 s': 20, '30 s': 30 };

const isWebGL2Context = typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext;
let displacement = null;
let forceTime = 0;
let wrapWarned = false;

// Wrap needs repeating textures, which WebGL1 cannot do at these sizes
function effectiveEdgeMode () {
    const i = EDGE_MODES.indexOf(config.EDGE);
    if (i === 1 && !isWebGL2Context) return 0;
    return Math.max(0, i);
}

function applyEdgeWrap () {
    const mode = effectiveEdgeMode() === 1 ? gl.REPEAT : gl.CLAMP_TO_EDGE;
    const fbos = [velocity && velocity.read, velocity && velocity.write, dye && dye.read, dye && dye.write,
                  pressure && pressure.read, pressure && pressure.write, divergence, curl,
                  displacement && displacement.read, displacement && displacement.write];
    fbos.forEach(f => {
        if (!f) return;
        gl.bindTexture(gl.TEXTURE_2D, f.texture);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, mode);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, mode);
    });
}

function onEdgeChange () {
    if (config.EDGE === 'Wrap' && !isWebGL2Context && !wrapWarned) {
        wrapWarned = true;
        showToast('Wrap needs WebGL2 · using Wall');
    }
    applyEdgeWrap();
}

function flowUniforms () {
    const d = FLOW_DIRECTIONS[config.FLOW_DIRECTION];
    if (d == null) return { mode: -1, x: 0, y: 0 };
    if (d === 'out') return { mode: 1, x: 0, y: 0 };
    if (d === 'in') return { mode: 2, x: 0, y: 0 };
    if (d === 'circle') return { mode: 3, x: 0, y: 0 };
    return { mode: 0, x: d[0], y: d[1] };
}

function forcesActive () {
    return FLOW_DIRECTIONS[config.FLOW_DIRECTION] != null && config.FLOW_SPEED > 0
        || config.SWIRL > 0 || config.TURBULENCE > 0 || config.GRAVITY > 0 || config.SOUND || config.TILT
        || config.BUOYANCY !== 50 || config.ELASTICITY > 0
        || config.FORCE_FIELD !== 'None' && config.FIELD_STRENGTH > 0
        || effectiveEdgeMode() !== 1 && (effectiveEdgeMode() === 3 || config.EDGE_FRICTION > 0 || config.EDGE_BOUNCE > 0 || config.CORNER !== 'Normal');
}

// Random kicks: velocity-only nudges whose rate and strength follow Randomness
function applyRandomness (dt) {
    const r = config.RANDOMNESS / 100;
    if (r <= 0 || config.PAUSED) return;
    let kicks = r * r * 20 * dt * config.SPEED;
    while (kicks > 0) {
        if (kicks < 1 && Math.random() > kicks) break;
        kicks -= 1;
        const a = Math.random() * Math.PI * 2;
        const v = (150 + 650 * r) * Math.random();
        splatVelocity(Math.random(), Math.random(), Math.cos(a) * v, Math.sin(a) * v, 0.6 + Math.random());
    }
}

// Stage 2: touch, gestures, injection modes and force fields

const GESTURE_MODES = ['Push', 'Pull', 'Swirl', 'Attract', 'Repel', 'Inject', 'Erase', 'Vortex'];
const INJECTION_MODES = ['Continuous', 'Burst', 'Pulse', 'Spray', 'Fountain', 'Random', 'Directional'];
const FORCE_FIELDS = ['None', 'Vortex', 'Attractor', 'Repeller', 'Spiral', 'Radial', 'Wave', 'Magnetic'];

// 0..50% = 0.2x..1x, 50..100% = 1x..3x
const pctScaleTo = p => p <= 50 ? 0.2 + 0.8 * p / 50 : 1 + (p - 50) / 25;

let splatRadiusScale = 1;

function activeTouchCount () {
    return pointers.filter(p => p.down).length;
}

function cycleSetting (key, list, label) {
    const i = list.indexOf(config[key]);
    config[key] = list[(i + 1) % list.length];
    showToast(label + ' · ' + config[key]);
}

// Applies a local effect around (x, y) on velocity and/or dye, honoring Mirror/Kaleidoscope.
// radial/tangential add velocity (texels/s), warp moves color (+ away, - toward), fade erases color.
function pointEffect (x, y, opts) {
    const radius = correctRadius(config.SPLAT_RADIUS * splatRadiusScale * (opts.area || 4) / 100.0);
    symmetryCopies(x, y, 0, 0).forEach(c => {
        const spin = c[4] ? -1 : 1;   // mirrored copies turn the other way
        if (opts.radial || opts.tangential || opts.velocityFade)
            effectQueue.velocity.push(c[0], c[1], radius, opts.radial || 0, (opts.tangential || 0) * spin, opts.velocityFade || 0);
        if (opts.warp || opts.fade)
            effectQueue.dye.push(c[0], c[1], radius, opts.warp || 0, opts.fade || 0, 0);
    });
}

function randomSpectrumColor () {
    return finishColor(HSVtoRGB(Math.random(), 1.0, 1.0));
}

// How color leaves the finger
function injectColor (p, moved, dt, vx, vy, force) {
    const x = p.texcoordX, y = p.texcoordY;
    const mode = config.INJECTION;
    const ar = canvas.width / canvas.height;
    const jet = 900 * force;

    switch (mode) {
        case 'Continuous':
            if (moved) strokeSplat(p, vx, vy, p.color, 1);
            else if (config.CONTINUOUS_DRAWING) emitSplat(x, y, 0, 0, p.color, 0.5);
            break;
        case 'Burst':
            if (p.justDown) {
                for (let i = 0; i < 10; i++) {
                    const a = (Math.PI * 2 * i) / 10;
                    emitSplat(x, y, Math.cos(a) * jet * 1.3, Math.sin(a) * jet * 1.3, colorAt(i / 10 + Math.random() * 0.1), 2.5);
                }
            }
            if (moved) emitSplat(x, y, vx, vy, p.color, 0.6);
            else if (config.CONTINUOUS_DRAWING) emitSplat(x, y, 0, 0, p.color, 0.3);
            break;
        case 'Pulse': {
            const phase = Math.sin(p.heldTime * Math.PI * 2 * 2.5);
            if (phase > 0.2) emitSplat(x, y, vx, vy, p.color, 1.6 * phase);
            else if (moved) emitSplat(x, y, vx, vy, p.color, 0.15);
            break;
        }
        case 'Spray': {
            splatRadiusScale *= 0.35;
            for (let i = 0; i < 4; i++) {
                const a = Math.random() * Math.PI * 2;
                const r = Math.sqrt(Math.random()) * 0.06 * splatRadiusScale / 0.35;
                emitSplat(x + Math.cos(a) * r / ar, y + Math.sin(a) * r,
                          vx * 0.5 + Math.cos(a) * jet * 0.25, vy * 0.5 + Math.sin(a) * jet * 0.25, p.color, 0.9);
            }
            splatRadiusScale /= 0.35;
            break;
        }
        case 'Fountain': {
            const a = Math.PI / 2 + (Math.random() - 0.5) * 0.6;
            emitSplat(x, y, Math.cos(a) * jet + vx * 0.3, Math.sin(a) * jet + vy * 0.3, p.color, 0.8);
            break;
        }
        case 'Random': {
            const a = Math.random() * Math.PI * 2;
            emitSplat(x, y, Math.cos(a) * jet * 0.8 + vx * 0.5, Math.sin(a) * jet * 0.8 + vy * 0.5, randomSpectrumColor(), 0.9);
            break;
        }
        case 'Directional':
            emitSplat(x, y, p.dirX * jet + vx * 0.3, p.dirY * jet + vy * 0.3, p.color, 0.8);
            break;
    }
}

// Lays a stroke from the previous to the current position, filling gaps on fast swipes or low frame rates
function strokeSplat (p, vx, vy, color, dyeScale) {
    const ar = canvas.width / canvas.height;
    const dist = Math.hypot((p.texcoordX - p.prevTexcoordX) * ar, p.texcoordY - p.prevTexcoordY);
    const spacing = Math.max(0.01, Math.sqrt(config.SPLAT_RADIUS * splatRadiusScale / 100) * 0.7);
    const n = Math.min(8, Math.max(1, Math.ceil(dist / spacing)));
    for (let i = 1; i <= n; i++) {
        const t = i / n;
        const x = p.prevTexcoordX + (p.texcoordX - p.prevTexcoordX) * t;
        const y = p.prevTexcoordY + (p.texcoordY - p.prevTexcoordY) * t;
        emitSplat(x, y, vx / n, vy / n, color, dyeScale);
    }
}

// Runs every frame for each finger / mouse button that is down (or just moved)
function updateTouches (dt) {
    const multi = activeTouchCount() > 1 ? pctScaleTo(config.MULTI_TOUCH) : 1;
    const force = config.INTENSITY * multi;
    const attract = config.TOUCH_ATTRACTION / 100;
    const repel = config.TOUCH_REPULSION / 100;
    splatRadiusScale = pctScaleTo(config.TOUCH_RADIUS);

    pointers.forEach(p => {
        const moved = p.moved;
        p.moved = false;
        if (!p.down && !moved && !p.justDown) return;
        if (p.down) p.heldTime = (p.heldTime || 0) + dt;

        const x = p.texcoordX, y = p.texcoordY;
        // Reverse Flow: the fluid moves against your finger
        const dirSign = config.SIM_MODE === 'Reverse Flow' ? -1 : 1;
        // Only this frame's movement pushes the fluid; a finger held still adds no push
        const vx = moved ? p.deltaX * config.SPLAT_FORCE * force * dirSign : 0;
        const vy = moved ? p.deltaY * config.SPLAT_FORCE * force * dirSign : 0;
        p.frameMotion = moved ? Math.hypot(p.deltaX, p.deltaY) : 0;

        switch (config.GESTURE) {
            case 'Push':
                injectColor(p, moved, dt, vx, vy, force);
                break;
            case 'Pull':
                pointEffect(x, y, { warp: -0.35 * force * dt, area: 5 });
                injectColor(p, moved, dt, vx * 0.4, vy * 0.4, force * 0.5);
                break;
            case 'Swirl':
                pointEffect(x, y, { tangential: 2200 * force * dt, area: 4 });
                injectColor(p, moved, dt, vx * 0.5, vy * 0.5, force * 0.5);
                break;
            case 'Attract':
                if (p.down) pointEffect(x, y, { radial: -900 * force * dt, warp: -0.4 * force * dt, area: 7 });
                break;
            case 'Repel':
                if (p.down) pointEffect(x, y, { radial: 900 * force * dt, warp: 0.4 * force * dt, area: 7 });
                break;
            case 'Inject':
                injectColor(p, moved, dt, vx * 0.15, vy * 0.15, force * 0.25);
                if (p.down && !moved && config.INJECTION === 'Continuous' && !config.CONTINUOUS_DRAWING)
                    emitSplat(x, y, 0, 0, p.color, 0.5);
                break;
            case 'Erase':
                if (p.down || moved) pointEffect(x, y, { fade: Math.min(1, 8 * dt), velocityFade: Math.min(1, 3 * dt), area: 3 });
                break;
            case 'Vortex':
                if (p.down) pointEffect(x, y, { tangential: 3500 * force * dt, warp: -0.15 * force * dt, area: 6 });
                injectColor(p, moved, dt, vx * 0.3, vy * 0.3, force * 0.4);
                break;
        }

        if (p.down && (attract > 0 || repel > 0)) {
            const net = repel - attract;
            pointEffect(x, y, { radial: net * 900 * dt, warp: net * 0.3 * dt, area: 7 });
        }

        p.justDown = false;
    });

    splatRadiusScale = 1;
}

// Stage 3: effects, blacklight and filters

const MIRROR_MODES = ['None', 'Horizontal', 'Vertical', 'Diagonal', 'Complex'];
const FLARE_STYLES = ['Soft', 'Sharp', 'Radial', 'Cinematic'];
const GAMMA_MODES = ['Standard', 'Bright', 'Dark', 'Cinematic'];
const SPECULAR_STYLES = { 'Soft': [8, 0.6], 'Glossy': [32, 1.0], 'Sharp': [128, 1.6] };
const UV_MODES = {
    'Neon Blue':        [0.10, 0.45, 1.00],
    'Electric Purple':  [0.62, 0.15, 1.00],
    'Fluorescent Pink': [1.00, 0.15, 0.65],
    'Toxic Green':      [0.35, 1.00, 0.10],
    'Neon Orange':      [1.00, 0.45, 0.05],
    'Ultraviolet':      [0.35, 0.05, 0.95],
    'Cyan':             [0.00, 0.95, 1.00],
    'Full Spectrum':    null,
};
const PIXEL_MODES = { '2×': 2, '4×': 4, '8×': 8, '16×': 16 };
const SHAKE_STYLES = { 'Subtle': 0.003, 'Normal': 0.008, 'Strong': 0.02 };
const MOTION_STYLES = ['Smooth', 'Fluid', 'Dramatic'];

let glowFBO = null;
let glowTemp = null;
let frameFBO = null;
let historyFBO = null;
let historyReady = false;   // historyFBO holds a drawn frame (the motion echoes)
let postTime = 0;
let shakeEnergy = 0;
let shakeOffset = { x: 0, y: 0 };

const VIDEO_LENGTHS = { '5 s': 5, '10 s': 10, '15 s': 15 };

// Video recording can add soft motion blur by borrowing the echo pass, without changing settings
const recording = { recorder: null, chunks: [], started: null, length: 0, type: '', ext: '', blur: false, saving: false, bar: null };

function motionSettings () {
    if (config.MOTION) return { on: true, style: config.MOTION_STYLE, intensity: config.MOTION_INTENSITY };
    if (recording.blur) return { on: true, style: 'Smooth', intensity: 30 };
    return { on: false, style: config.MOTION_STYLE, intensity: config.MOTION_INTENSITY };
}

function postKeywords () {
    const k = [];
    if (config.CHROMATIC_ABERRATION > 0 || config.FRINGE) k.push('CHROMA');
    if (config.SHAKE && !prefersReducedMotion()) k.push('SHAKE');
    if (config.PIXELS) k.push('PIXELATE');
    if (config.BLUR > 0) k.push('BLUR');
    if (config.SHARPEN > 0) k.push('SHARPEN');
    if (config.EMBOSS) k.push('EMBOSS');
    if (config.NEON) k.push('NEON');
    if (config.SATURATION !== 50 || config.CONTRAST !== 50 || config.COLOR_VARIATION > 0) k.push('GRADE');
    if (config.GAMMA) k.push('GAMMA');
    if (config.FILTER) k.push('FILM');
    if (config.INVERT) k.push('INVERT');
    if (motionSettings().on) k.push('MOTION');
    return k;
}

function prefersReducedMotion () {
    try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }
    catch (e) { return false; }
}

function ensurePostFramebuffers () {
    const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight;
    if (frameFBO && frameFBO.width === w && frameFBO.height === h) return;
    destroyFBO(frameFBO);
    destroyDoubleFBO(historyFBO);
    frameFBO = createFBO(w, h, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, gl.LINEAR);
    historyFBO = createDoubleFBO(w, h, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, gl.LINEAR);
    historyReady = false;
}

// Three screen-sized buffers are too much to keep around while no filter is on
function releasePostFramebuffers () {
    if (!frameFBO && !historyFBO) return;
    destroyFBO(frameFBO);
    destroyDoubleFBO(historyFBO);
    frameFBO = historyFBO = null;
    historyReady = false;
}

// Screen shake follows how hard you are stirring, with a little constant life
// ---------- Time of day, theme, and what the phone is doing ----------

// A tint drifts toward a target palette and strength; to change palette it fades out first
function driftTint (t, target, dt) {
    const want = target && target.mix > 0 ? target : null;
    const k = 1 - Math.exp(-dt * 0.5);
    if (want && t.palette !== want.palette && t.mix > 0.02) {
        t.mix -= t.mix * k;
        return;
    }
    if (want) t.palette = want.palette;
    const goal = want ? want.mix : 0;
    t.mix += (goal - t.mix) * k;
    if (Math.abs(t.mix - goal) < 0.005) t.mix = goal;
}

const daylight = { palette: null, background: null, mix: 0, hourOverride: null };

// Dawn and dusk warm the picture, night cools it, and the middle of the day is the look itself
function daylightPhase (hour) {
    if (hour < 5.5 || hour >= 21) return { palette: 'Galaxy', background: 'Midnight', mix: 0.6 };
    if (hour < 8.5) return { palette: 'Sunset', background: 'Ember', mix: 0.55 };
    if (hour < 17) return { palette: null, background: null, mix: 0 };
    return { palette: 'Gold', background: 'Nebula', mix: 0.5 };
}

function updateDaylight (dt) {
    let target = null;
    if (config.TIME_OF_DAY) {
        const now = new Date();
        const hour = daylight.hourOverride != null ? daylight.hourOverride : now.getHours() + now.getMinutes() / 60;
        target = daylightPhase(hour);
        if (target.mix > 0 && daylight.background !== target.background && daylight.mix <= 0.02) daylight.background = target.background;
        if (target.mix > 0 && daylight.background !== target.background) target = { palette: daylight.palette, mix: 0 };
    }
    driftTint(daylight, target, dt);
}

const theme = { light: false, mix: 0, timer: 0 };

function updateTheme (dt) {
    theme.timer -= dt;
    if (theme.timer <= 0) {
        theme.timer = 1;
        try { theme.light = !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches); } catch (e) { theme.light = false; }
    }
    const goal = config.FOLLOW_THEME && theme.light ? 1 : 0;
    theme.mix += (goal - theme.mix) * (1 - Math.exp(-dt * 0.5));
    if (Math.abs(theme.mix - goal) < 0.005) theme.mix = goal;
}

const events = { ripples: 0 };
const battery = { has: false, level: 1, charging: false, palette: null, mix: 0 };

// A ring of color spreading from the middle, for the screen waking or the charger going in
function wakeRipple () {
    if (!config.WAKE_RIPPLE || config.PAUSED) return;
    events.ripples++;
    const color = generateColor();
    const count = 12;
    for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2;
        const c = { r: color.r * 10, g: color.g * 10, b: color.b * 10 };
        emitSplat(0.5 + Math.cos(a) * 0.08, 0.5 + Math.sin(a) * 0.08, Math.cos(a) * 900, Math.sin(a) * 900, c, 0.8);
    }
}

// Safari (and so every iPhone browser) can't read the battery
function canWatchBattery () {
    return typeof navigator.getBattery === 'function';
}

function watchBattery () {
    if (!canWatchBattery()) return;
    navigator.getBattery().then(m => {
        const sync = () => { battery.has = true; battery.level = m.level; battery.charging = m.charging; };
        sync();
        m.addEventListener('levelchange', sync);
        m.addEventListener('chargingchange', () => { sync(); if (battery.charging) wakeRipple(); });
    }).catch(() => { /* no battery to watch */ });
}

// Nearly flat pulls the colors toward fire; charging pulls them toward green
function batteryTint () {
    if (!config.BATTERY_TINT || !battery.has) return null;
    if (battery.charging) return { palette: 'Forest', mix: 0.45 };
    if (battery.level < 0.3) return { palette: 'Fire', mix: 0.75 * (0.3 - battery.level) / 0.3 };
    return null;
}

function updateBattery (dt) {
    driftTint(battery, batteryTint(), dt);
}

// ---------- Sound ----------

// What the microphone hears, boiled down to a few numbers the fluid can follow
const sound = {
    source: null,        // the open microphone (see RipplNative.openMicrophone)
    opening: false,
    spectrum: null,
    level: 0, bass: 0, treble: 0,     // 0..1, after adaptive gain
    peak: 0.05,          // the loudest recent level, so quiet and loud rooms both react
    bassAvg: 0,
    bassPrev: 0,
    pulse: 0,            // 1 right after a beat, fading
    beatCooldown: 0,
    beats: 0,
    hidden: false,
};

// On the live wallpaper the microphone would be open all day, so it needs the app's say-so
function soundAllowed () {
    return !!config.SOUND && !config.PAUSED && !sound.hidden && (!WALLPAPER_MODE || deviceSettings.WALLPAPER_MIC);
}

function openSound () {
    if (sound.source || sound.opening) return;
    sound.opening = true;
    platform.openMicrophone().then(src => {
        sound.opening = false;
        if (!soundAllowed()) { src.stop(); return; }
        sound.source = src;
        sound.spectrum = new Uint8Array(src.bands);
    }, () => {
        sound.opening = false;
        if (!config.SOUND) return;
        config.SOUND = false;
        refreshGUI();
        showToast(WALLPAPER_MODE ? 'Microphone unavailable' : 'Microphone not allowed · Sound reactive is off');
    });
}

function closeSound () {
    if (sound.source) { sound.source.stop(); sound.source = null; }
    sound.level = sound.bass = sound.treble = sound.pulse = 0;
}

// Average of the bands between two frequencies, 0..1
function bandLevel (fromHz, toHz) {
    const src = sound.source, s = sound.spectrum;
    const a = Math.max(0, Math.floor(fromHz / src.bandHz)), b = Math.min(s.length, Math.ceil(toHz / src.bandHz));
    if (b <= a) return 0;
    let sum = 0;
    for (let i = a; i < b; i++) sum += s[i];
    return sum / (b - a) / 255;
}

function updateSound (dt) {
    if (soundAllowed()) openSound(); else closeSound();
    if (!sound.source) return;
    sound.source.read(sound.spectrum);
    const gain = Math.pow(config.SOUND_SENSITIVITY / 50, 1.5);
    const raw = bandLevel(40, 8000) * gain;
    const rawBass = bandLevel(40, 200) * gain;
    const rawTreble = bandLevel(2000, 8000) * gain;
    // Adaptive gain: follow the loudest recent sound, decaying slowly
    sound.peak = Math.max(0.08, raw, sound.peak * Math.exp(-0.35 * dt));
    const norm = v => Math.min(1, v / sound.peak);
    const k = 1 - Math.exp(-dt * 12);
    sound.level += (norm(raw) - sound.level) * k;
    sound.bass += (norm(rawBass) - sound.bass) * k;
    sound.treble += (norm(rawTreble) - sound.treble) * k;

    // A beat: the bass jumps well above its recent average (a held note is one beat, not many)
    sound.beatCooldown = Math.max(0, sound.beatCooldown - dt);
    const bassNow = norm(rawBass);
    if (bassNow > sound.bassAvg * 1.5 + 0.15 && bassNow > sound.bassPrev + 0.1 && sound.beatCooldown === 0) {
        sound.beatCooldown = 0.18;
        sound.pulse = 1;
        sound.beats++;
        splatStack.push(1 + Math.round(config.SOUND_PULSE / 100 * 6));
    }
    sound.bassAvg += (bassNow - sound.bassAvg) * (1 - Math.exp(-dt * 2.5));
    sound.bassPrev = bassNow;
    sound.pulse *= Math.exp(-6 * dt);
}

// How much the sound is adding right now: stirring and swirl, glow, and particle sparks
function soundReaction () {
    if (!sound.source) return { stir: 0, pulse: 0, glow: 0, sparks: 0 };
    return {
        stir: sound.level * config.SOUND_STIR / 100,
        pulse: sound.pulse * config.SOUND_PULSE / 100,
        glow: sound.level * config.SOUND_GLOW / 100,
        sparks: sound.treble * config.SOUND_SPARKS / 100,
    };
}

document.addEventListener('visibilitychange', () => {
    sound.hidden = document.visibilityState === 'hidden';
    if (sound.hidden) closeSound();   // never keep the microphone open out of sight
});

// ---------- Tilt and shake ----------

// The phone's motion sensor: which way is down on the screen, and how hard the phone is shaken
const motion = {
    listening: false,
    has: false,          // a reading has arrived
    upX: 0, upY: 1,      // smoothed "up" on the screen (the opposite of where gravity pulls)
    rawX: 0, rawY: 1,    // the latest reading
    amount: 0,           // 0 when the phone lies flat, 1 when it stands upright
    shakeEnergy: 0,
    shakeArmed: true,
    bursts: 0,
    permission: 'unknown',   // iPhone asks before handing out readings: 'asking', 'granted' or 'denied'
};

function screenAngle () {
    try {
        if (window.screen && window.screen.orientation && typeof window.screen.orientation.angle === 'number') return window.screen.orientation.angle;
        if (typeof window.orientation === 'number') return window.orientation;
    } catch (e) { /* no orientation here */ }
    return 0;
}

// Turns a reading in the device's own axes into screen axes (x right, y up)
function toScreen (x, y) {
    switch (((screenAngle() % 360) + 360) % 360) {
        case 90: return [-y, x];
        case 180: return [-x, -y];
        case 270: return [y, -x];
        default: return [x, y];
    }
}

// iPhones report gravity pointing the other way from Android phones
function gravitySign () {
    return platform.isIOS ? -1 : 1;
}

function onDeviceMotion (e) {
    const g = e.accelerationIncludingGravity;
    if (g && typeof g.x === 'number' && typeof g.y === 'number') {
        const k = gravitySign();
        const [sx, sy] = toScreen(g.x * k, g.y * k);
        const len = Math.hypot(sx, sy);
        motion.amount = Math.min(1, len / 9.8);
        if (len > 0.5) {
            // Gravity reads as an upward push on the sensor, so the reading itself points up the screen
            motion.rawX = sx / len;
            motion.rawY = sy / len;
            if (!motion.has) { motion.upX = motion.rawX; motion.upY = motion.rawY; }
            motion.has = true;
        }
    }
    const a = e.acceleration;
    if (a && typeof a.x === 'number') {
        const jolt = Math.hypot(a.x || 0, a.y || 0, a.z || 0);
        if (jolt > 14) motion.shakeEnergy += jolt;
    }
}

function wantsMotion () {
    return !!(config.TILT || config.SHAKE_BURST) && !config.PAUSED;
}

function syncMotionListener () {
    const want = wantsMotion();
    if (want === motion.listening) return;
    motion.listening = want;
    if (want) window.addEventListener('devicemotion', onDeviceMotion);
    else window.removeEventListener('devicemotion', onDeviceMotion);
    // A look that tilts was opened without a tap (a saved look, or the first start): ask at the next tap
    if (want && motionNeedsAsking()) platform.onNextGesture(askForMotion);
}

function motionNeedsAsking () {
    const DM = window.DeviceMotionEvent;
    return motion.permission === 'unknown' && !WALLPAPER_MODE && !!DM && typeof DM.requestPermission === 'function';
}

// Some browsers (iOS) only hand out motion readings after the user agrees, and only ask during a tap
function askForMotion () {
    if (!motionNeedsAsking()) return;
    motion.permission = 'asking';
    let asked;
    try {
        asked = window.DeviceMotionEvent.requestPermission();
    } catch (e) {
        motion.permission = 'unknown';
        return;
    }
    Promise.resolve(asked).then(answer => {
        motion.permission = answer === 'granted' ? 'granted' : 'denied';
        if (motion.permission === 'denied' && wantsMotion())
            showToast('Motion not allowed · tilt and shake won’t work');
    }, () => {
        // Asked outside a tap: try again at the next one
        motion.permission = 'unknown';
        if (wantsMotion()) platform.onNextGesture(askForMotion);
    });
}

function updateMotion (dt) {
    syncMotionListener();
    if (motion.has) {
        const k = 1 - Math.exp(-dt * 6);
        motion.upX += (motion.rawX - motion.upX) * k;
        motion.upY += (motion.rawY - motion.upY) * k;
    }
    motion.shakeEnergy *= Math.exp(-3 * dt);
    if (motion.shakeEnergy < 5) motion.shakeArmed = true;
    if (config.SHAKE_BURST && motion.shakeArmed && motion.shakeEnergy > 30) {
        motion.shakeArmed = false;
        motion.bursts++;
        splatStack.push(8 + Math.floor(Math.random() * 8));
    }
}

// The force of gravity and buoyancy on the colored fluid, as a direction on the screen
function gravityVector () {
    const buoyancy = (config.BUOYANCY - 50) / 50 * 700;
    let pull = config.GRAVITY / 100 * 700;
    let upX = 0, upY = 1;
    if (config.TILT && motion.has) {
        pull += config.TILT_STRENGTH / 100 * 700 * motion.amount;
        const len = Math.hypot(motion.upX, motion.upY) || 1;
        upX = motion.upX / len;
        upY = motion.upY / len;
    }
    const force = buoyancy - pull;
    return { x: upX * force || 0, y: upY * force || 0 };
}

function updateShake (dt) {
    let motion = 0;
    pointers.forEach(p => {
        if (p.down) motion += p.frameMotion || 0;
    });
    shakeEnergy = Math.min(1.5, shakeEnergy * Math.exp(-4 * dt) + motion * 6);
    const amp = (SHAKE_STYLES[config.SHAKE_STYLE] || 0.008) * (0.15 + shakeEnergy);
    const t = postTime;
    shakeOffset.x = amp * (Math.sin(t * 37.1) * 0.6 + Math.sin(t * 23.7 + 1.3) * 0.4);
    shakeOffset.y = amp * (Math.sin(t * 31.3 + 0.7) * 0.6 + Math.sin(t * 19.9 + 2.1) * 0.4);
}

// Applies the screen filters to source and draws the result to out (null = the screen).
// A capture (out is an image) shows the screen's motion echoes as they are, without adding to them.
function runPost (dt, source, out) {
    const capture = out != null;
    if (!capture) {
        postTime += dt;
        if (config.SHAKE) updateShake(dt);
    }
    const keywords = postKeywords().filter(k => k !== 'MOTION' || (historyFBO && (!capture || historyReady)));
    postMaterial.setKeywords(keywords);
    postMaterial.bind();
    const u = postMaterial.uniforms;
    // Sizes in pixels follow the picture, so an image bigger than the screen looks the same
    const dpr = pixelRatio() * source.width / Math.max(1, gl.drawingBufferWidth);
    gl.disable(gl.BLEND);
    gl.uniform1i(u.uFrame, source.attach(0));
    if (historyFBO) gl.uniform1i(u.uHistory, historyFBO.read.attach(1));
    gl.uniform2f(u.resolution, source.width, source.height);
    gl.uniform1f(u.time, postTime);
    gl.uniform2f(u.shake, shakeOffset.x, shakeOffset.y);
    gl.uniform1f(u.pixelSize, (PIXEL_MODES[config.PIXEL_MODE] || 4) * 3 * dpr);
    gl.uniform1f(u.caAmount, config.CHROMATIC_ABERRATION / 100 * 0.012);
    gl.uniform1f(u.fringeAmount, config.FRINGE ? 0.025 : 0);
    gl.uniform1f(u.blurAmount, config.BLUR / 100 * 6 * dpr);
    gl.uniform1f(u.sharpenAmount, config.SHARPEN / 100 * 2.5);
    gl.uniform1f(u.saturation, config.SATURATION / 50);
    gl.uniform1f(u.contrast, 0.3 + config.CONTRAST / 100 * 1.4);
    gl.uniform1f(u.variation, config.COLOR_VARIATION / 100 * 0.5);
    gl.uniform1f(u.gammaMode, GAMMA_MODES.indexOf(config.GAMMA_MODE));
    const motion = motionSettings();
    gl.uniform1f(u.motionMix, Math.pow(0.5 + motion.intensity / 100 * 0.47, Math.max(dt, 0) * 60));
    gl.uniform1f(u.motionStyle, MOTION_STYLES.indexOf(motion.style));
    if (motion.on && !capture) {
        blit(historyFBO.write);
        historyFBO.swap();
        historyReady = true;
        copyProgram.bind();
        gl.uniform1i(copyProgram.uniforms.uTexture, historyFBO.read.attach(0));
        blit(null);
    } else {
        blit(out);
    }
}

function applyGlow () {
    if (!glowFBO) return;
    gl.disable(gl.BLEND);
    copyProgram.bind();
    gl.uniform1i(copyProgram.uniforms.uTexture, dye.read.attach(0));
    blit(glowFBO);
    blurTarget(glowFBO, glowTemp, 1 + Math.round(config.GLOW_RADIUS / 100 * 11));
}

function uvColor () {
    return UV_MODES[config.UV_MODE] || null;
}

function cycleMirror () {
    cycleSetting('MIRROR_MODE', MIRROR_MODES, 'Mirror');
    if (config.MIRROR_MODE !== 'None') config.KALEIDOSCOPE = false;
}

// Stage 4: GPU particles

const PARTICLE_AMOUNTS = {
    'Very Low': 128, 'Low': 256, 'Medium': 512, 'High': 1024,
    'Very High': 2048, 'Ultra': 4096, 'Extreme': 8192, 'Maximum': 16384,
};
const PARTICLE_STYLES = ['Points', 'Lines', 'Trails', 'Circles', 'Glow', 'Sparks', 'Bubbles', 'Dust', 'Orbs', 'Waves'];
const PARTICLE_COLOR_MODES = ['Fluid Color', 'Single Color', 'Random', 'Velocity-Based', 'Rainbow', 'Gradient', 'Temperature-Based'];

// Particles fly like firework sparks: launched with the fluid, pushed out from its center, slowing down
// How quickly a particle loses speed, per second: 0% = never, 50% = halves about every half second
function particleDrag () {
    return 1.3 * Math.pow(config.PARTICLE_DRAG / 50, 2);
}

// Outward acceleration at the edge of the fluid, in screens per second squared
function particlePush () {
    return 0.45 * config.PARTICLE_PUSH / 50;
}

const particles = {
    supported: null,     // decided on first use
    floatType: null,
    internalFormat: null,
    programs: null,
    state: null,         // double FBO: xy = position, z = age (negative = waiting to be born), w = seed
    momentum: null,      // double FBO: xy = the particle's own velocity, in screens per second
    count: 0,
    width: 0,
    height: 0,
    vertexBuffer: null,
    density: null,
    trail: null,
    time: 0,
    warned: false,
};

const PARTICLE_GLSL_COMMON = `
    float phash (vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
    }

    float pnoise (vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(mix(phash(i), phash(i + vec2(1.0, 0.0)), u.x),
                   mix(phash(i + vec2(0.0, 1.0)), phash(i + vec2(1.0, 1.0)), u.x), u.y);
    }

    vec3 hsv2rgb (vec3 c) {
        vec3 p = abs(fract(c.xxx + vec3(1.0, 2.0 / 3.0, 1.0 / 3.0)) * 6.0 - 3.0);
        return c.z * mix(vec3(1.0), clamp(p - 1.0, 0.0, 1.0), c.y);
    }
`;

const particleUpdateSource = `
    precision highp float;
    precision highp sampler2D;

    varying vec2 vUv;
    uniform sampler2D uState;
    uniform sampler2D uMomentum;
    uniform sampler2D uDensity;
    uniform sampler2D uDye;
    uniform float dt;
    uniform float time;
    uniform float aspectRatio;
    uniform float turbulence;
    uniform float attraction;
    uniform float collision;
    uniform float lifetime;
    uniform float spawnMode;
    uniform vec2 spawnPoint;
    uniform float spawnRadius;
    uniform float wrapEdges;
    uniform vec2 densityTexel;
    ${PARTICLE_GLSL_COMMON}

    void main () {
        vec4 s = texture2D(uState, vUv);
        vec2 p = s.xy;
        float age = s.z;
        float seed = s.w;
        bool waiting = age < 0.0;

        // Each particle flies on its own momentum (see the momentum shader)
        vec2 v = texture2D(uMomentum, vUv).xy;

        if (turbulence > 0.0) {
            vec2 q = p * vec2(aspectRatio, 1.0) * 4.0 + vec2(time * 0.2, -time * 0.15) + seed * 0.3;
            float e = 0.05;
            float n1 = pnoise(q + vec2(0.0, e));
            float n2 = pnoise(q - vec2(0.0, e));
            float n3 = pnoise(q + vec2(e, 0.0));
            float n4 = pnoise(q - vec2(e, 0.0));
            v += vec2(n1 - n2, -(n3 - n4)) / (2.0 * e) * turbulence;
        }

        if (attraction > 0.0 || collision > 0.0) {
            float dl = texture2D(uDensity, p - vec2(densityTexel.x, 0.0)).r;
            float dr = texture2D(uDensity, p + vec2(densityTexel.x, 0.0)).r;
            float db = texture2D(uDensity, p - vec2(0.0, densityTexel.y)).r;
            float dtp = texture2D(uDensity, p + vec2(0.0, densityTexel.y)).r;
            float here = texture2D(uDensity, p).r;
            vec2 g = vec2(dr - dl, dtp - db);
            // Attraction: drift toward crowds; Collision: push apart where crowded
            v += g * attraction;
            v -= g * collision * smoothstep(0.15, 0.5, here);
        }

        if (!waiting) {
            p += v * dt;
            age += dt;
        }

        if (wrapEdges > 0.5) p = fract(p);

        float life = lifetime * (0.6 + 0.8 * seed);
        bool outside = p.x < 0.0 || p.x > 1.0 || p.y < 0.0 || p.y > 1.0;
        if (dt > 0.0 && (waiting || age > life || outside)) {
            // Particles are born from the fluid: try a few places and take the first that has
            // fluid in it, brighter fluid being more likely. With none found the particle waits,
            // unseen, and tries again next frame.
            age = -1.0;
            for (int i = 0; i < 6; i++) {
                float k = float(i) * 7.31;
                float r1 = phash(vUv * 97.0 + vec2(time * 13.7 + k, seed * 31.1));
                float r2 = phash(vUv * 53.0 + vec2(seed * 17.3 + k, time * 7.9));
                float r3 = phash(vUv * 71.0 + vec2(time * 5.3, seed * 23.9 + k));
                vec2 c;
                if (spawnMode < 0.5) {
                    c = vec2(r1, r2);
                } else {
                    float a = r1 * 6.2831853;
                    float rr = sqrt(r2) * spawnRadius;
                    c = clamp(spawnPoint + vec2(cos(a) * rr / aspectRatio, sin(a) * rr), 0.001, 0.999);
                }
                vec3 dye = texture2D(uDye, c).rgb;
                float amount = max(dye.r, max(dye.g, dye.b));
                if (r3 < smoothstep(0.02, 0.3, amount)) {
                    p = c;
                    age = 0.0;
                    break;
                }
            }
        }

        gl_FragColor = vec4(p, age, seed);
    }
`;

const particleMomentumSource = `
    precision highp float;
    precision highp sampler2D;

    varying vec2 vUv;
    uniform sampler2D uState;      // already moved this frame
    uniform sampler2D uMomentum;
    uniform sampler2D uVelocity;
    uniform sampler2D uDye;
    uniform vec2 velTexel;
    uniform float dt;
    uniform float time;
    uniform float aspectRatio;
    uniform float drag;
    uniform float push;
    ${PARTICLE_GLSL_COMMON}

    float fluidAt (vec2 p) {
        vec3 d = texture2D(uDye, p).rgb;
        return max(d.r, max(d.g, d.b));
    }

    void main () {
        vec4 s = texture2D(uState, vUv);
        vec2 p = s.xy;
        float age = s.z;
        float seed = s.w;
        vec2 m = texture2D(uMomentum, vUv).xy;
        vec2 screen = vec2(aspectRatio, 1.0);

        if (age < 0.0) {
            m = vec2(0.0);
        } else if (age == 0.0) {
            // Just born: launched the way the fluid is moving here (stored in texels per second),
            // with a small kick in a random direction so the ones at the very center spread too
            vec2 fluid = texture2D(uVelocity, p).xy * velTexel;
            float a = phash(vUv * 61.0 + vec2(time * 3.7, seed * 19.3)) * 6.2831853;
            float kick = (0.02 + 0.2 * length(fluid * screen)) * phash(vUv * 43.0 + vec2(seed * 11.7, time * 9.1));
            m = fluid + vec2(cos(a), sin(a)) / screen * kick;
        } else {
            // Pushed outward, away from where the fluid is thickest, while drag bleeds off speed
            vec2 e = vec2(0.012) / screen;
            vec2 g = vec2(fluidAt(p + vec2(e.x, 0.0)) - fluidAt(p - vec2(e.x, 0.0)),
                          fluidAt(p + vec2(0.0, e.y)) - fluidAt(p - vec2(0.0, e.y)));
            float steep = length(g);
            if (steep > 0.0001) m -= g / steep / screen * push * smoothstep(0.0, 0.1, steep) * dt;
            m *= exp(-drag * dt);
        }

        gl_FragColor = vec4(m, 0.0, 1.0);
    }
`;

const particleVertexSource = `
    precision highp float;
    precision highp sampler2D;

    attribute float aVertex;
    uniform sampler2D uState;
    uniform sampler2D uMomentum;
    uniform sampler2D uDye;
    uniform vec2 stateSize;
    uniform float activeCount;
    uniform vec2 viewport;
    uniform float size;
    uniform float lengthScale;
    uniform float style;
    uniform float glow;
    uniform float time;
    uniform float lifetime;
    uniform float colorMode;
    uniform float rainbowHue;
    uniform vec3 singleColor;
    uniform vec3 pal0;
    uniform vec3 pal1;
    uniform vec3 pal2;
    uniform vec3 pal3;
    uniform vec3 pal4;

    varying vec2 vLocal;
    varying vec3 vColor;
    varying float vAlpha;
    varying float vSeed;
    varying float vAspect;
    ${PARTICLE_GLSL_COMMON}

    vec3 paletteAt (float t) {
        float f = fract(t) * 5.0;
        if (f < 1.0) return mix(pal0, pal1, f);
        if (f < 2.0) return mix(pal1, pal2, f - 1.0);
        if (f < 3.0) return mix(pal2, pal3, f - 2.0);
        if (f < 4.0) return mix(pal3, pal4, f - 3.0);
        return mix(pal4, pal0, f - 4.0);
    }

    void main () {
        float idx = floor(aVertex / 6.0 + 0.001);
        float corner = aVertex - idx * 6.0;
        if (idx >= activeCount) {
            gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
            return;
        }

        vec2 suv = (vec2(mod(idx, stateSize.x), floor(idx / stateSize.x)) + 0.5) / stateSize;
        vec4 s = texture2D(uState, suv);
        vec2 p = s.xy;
        float age = s.z;
        float seed = s.w;
        if (age < 0.0) {   // not born yet
            gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
            return;
        }

        vec2 v = texture2D(uMomentum, suv).xy;
        vec2 vpx = v * viewport;
        float spd = length(vpx);
        vec2 dir = spd > 0.001 ? vpx / spd : vec2(1.0, 0.0);
        vec2 nrm = vec2(-dir.y, dir.x);

        // Style-dependent footprint
        float w = size;
        float stretch = 0.0;
        if (style > 0.5 && style < 2.5) { w = size * 0.6; stretch = spd * lengthScale; }   // Lines, Trails
        else if (style > 3.5 && style < 4.5) { w = size * 3.0; }                            // Glow
        else if (style > 4.5 && style < 5.5) { w = size * 0.5; stretch = spd * lengthScale * 0.6 + size; } // Sparks
        else if (style > 5.5 && style < 6.5) { w = size * 2.2; }                            // Bubbles
        else if (style > 6.5 && style < 7.5) { w = size * 0.6; }                            // Dust
        else if (style > 7.5 && style < 8.5) { w = size * 2.6; }                            // Orbs
        else if (style > 8.5) { w = size * 2.0; stretch = spd * lengthScale + size * 2.0; } // Waves

        float gf = 1.0 + glow * 1.5;
        float halfW = w * 0.5 * gf;
        float halfL = (w * 0.5 + stretch * 0.5) * gf;

        vec2 c;
        if (corner < 0.5) c = vec2(-1.0, -1.0);
        else if (corner < 1.5) c = vec2(1.0, -1.0);
        else if (corner < 2.5) c = vec2(1.0, 1.0);
        else if (corner < 3.5) c = vec2(-1.0, -1.0);
        else if (corner < 4.5) c = vec2(1.0, 1.0);
        else c = vec2(-1.0, 1.0);

        vec2 centerPx = p * viewport - dir * stretch * 0.5;
        vec2 posPx = centerPx + dir * c.x * halfL + nrm * c.y * halfW;
        gl_Position = vec4(posPx / viewport * 2.0 - 1.0, 0.0, 1.0);

        vLocal = c * gf;
        vAspect = halfL / max(halfW, 0.001);
        vSeed = seed;

        // Color
        vec3 dye = texture2D(uDye, p).rgb;
        float dm = max(dye.r, max(dye.g, dye.b));
        vec3 col;
        if (colorMode < 0.5) {
            col = mix(vec3(0.75), dye / max(dm, 0.001), smoothstep(0.0, 0.08, dm));
        } else if (colorMode < 1.5) {
            col = singleColor;
        } else if (colorMode < 2.5) {
            col = hsv2rgb(vec3(seed, 0.85, 1.0));
        } else if (colorMode < 3.5) {
            float t = clamp(spd / 700.0, 0.0, 1.0);
            col = t < 0.5 ? mix(vec3(0.1, 0.25, 1.0), vec3(0.1, 0.95, 1.0), t * 2.0)
                          : mix(vec3(0.1, 0.95, 1.0), vec3(1.0), (t - 0.5) * 2.0);
        } else if (colorMode < 4.5) {
            col = hsv2rgb(vec3(fract(rainbowHue + seed * 0.15 + p.x * 0.35), 0.9, 1.0));
        } else if (colorMode < 5.5) {
            col = paletteAt(seed);
        } else {
            float t = clamp(dm * 1.5 + spd / 1500.0, 0.0, 1.0);
            col = t < 0.33 ? mix(vec3(0.25, 0.0, 0.0), vec3(1.0, 0.15, 0.0), t * 3.0)
                : t < 0.66 ? mix(vec3(1.0, 0.15, 0.0), vec3(1.0, 0.8, 0.1), (t - 0.33) * 3.0)
                           : mix(vec3(1.0, 0.8, 0.1), vec3(1.0), (t - 0.66) * 3.0);
        }
        vColor = col;

        float life = lifetime * (0.6 + 0.8 * seed);
        vAlpha = smoothstep(0.0, 0.15, age) * (1.0 - smoothstep(life * 0.7, life, age));
    }
`;

const particleFragmentSource = `
    precision highp float;

    varying vec2 vLocal;
    varying vec3 vColor;
    varying float vAlpha;
    varying float vSeed;
    varying float vAspect;
    uniform float style;
    uniform float intensity;
    uniform float glow;
    uniform float time;
    ${PARTICLE_GLSL_COMMON}

    void main () {
        // x runs along the direction of motion (head at +x), y across it
        vec2 q = vLocal;
        float d = length(q);
        float a = 0.0;
        vec3 col = vColor;

        if (style < 0.5) {                 // Points
            a = 1.0 - smoothstep(0.6, 1.0, d);
        } else if (style < 1.5) {          // Lines: even streak
            float along = 1.0 - smoothstep(0.85, 1.0, abs(q.x));
            a = along * (1.0 - smoothstep(0.3, 1.0, abs(q.y)));
        } else if (style < 2.5) {          // Trails: bright head, fading tail
            float along = smoothstep(-1.0, 0.9, q.x) * (1.0 - smoothstep(0.9, 1.0, q.x));
            a = along * along * (1.0 - smoothstep(0.4, 1.0, abs(q.y)));
        } else if (style < 3.5) {          // Circles: rings
            a = smoothstep(0.55, 0.7, d) * (1.0 - smoothstep(0.85, 1.0, d));
        } else if (style < 4.5) {          // Glow: soft light
            a = exp(-d * d * 3.5);
        } else if (style < 5.5) {          // Sparks: sharp tapered streaks that flicker
            float taper = 1.0 - abs(q.x);
            a = taper * (1.0 - smoothstep(0.0, 0.6 * taper + 0.05, abs(q.y)));
            a *= 0.75 + 0.35 * sin(time * 9.0 + vSeed * 60.0);
            col = mix(col, vec3(1.0), 0.45);
        } else if (style < 6.5) {          // Bubbles: thin rim, highlight, faint body
            float rim = smoothstep(0.72, 0.88, d) * (1.0 - smoothstep(0.92, 1.0, d));
            float hl = exp(-dot(q - vec2(-0.35, 0.35), q - vec2(-0.35, 0.35)) * 40.0);
            a = rim * 0.9 + hl * 0.9 + (1.0 - smoothstep(0.85, 1.0, d)) * 0.07;
            col = mix(col, vec3(1.0), hl * 0.8);
        } else if (style < 7.5) {          // Dust: tiny, dim, twinkling
            a = (1.0 - smoothstep(0.3, 1.0, d)) * 0.45;
            a *= 0.5 + 0.5 * sin(time * 3.0 + vSeed * 40.0);
        } else if (style < 8.5) {          // Orbs: shaded spheres with a highlight
            float z = sqrt(max(1.0 - d * d, 0.0));
            float shade = 0.35 + 0.65 * clamp(dot(normalize(vec3(q.x, q.y, z + 1e-4)), normalize(vec3(-0.4, 0.5, 0.8))), 0.0, 1.0);
            float spec = pow(clamp(dot(normalize(vec3(q.x, q.y, z + 1e-4)), normalize(vec3(-0.3, 0.4, 1.0))), 0.0, 1.0), 30.0);
            a = 1.0 - smoothstep(0.92, 1.0, d);
            col = col * shade + vec3(spec);
        } else {                           // Waves: wavy ribbons
            float y = q.y - 0.45 * sin(q.x * vAspect * 3.1416 + time * 6.0 + vSeed * 20.0);
            float along = 1.0 - smoothstep(0.8, 1.0, abs(q.x));
            a = along * (1.0 - smoothstep(0.08, 0.3, abs(y)));
        }

        // Halo around the core (Particle Glow)
        float halo = glow * exp(-d * d * 1.2) * 0.6;

        float alpha = (a + halo) * vAlpha;
        gl_FragColor = vec4(col * alpha * intensity, alpha);
    }
`;

const particleDensityVertexSource = `
    precision highp float;
    precision highp sampler2D;

    attribute float aVertex;
    uniform sampler2D uState;
    uniform vec2 stateSize;
    uniform float activeCount;

    void main () {
        float idx = floor(aVertex / 6.0 + 0.001);
        float corner = aVertex - idx * 6.0;
        // One point per particle: only the first vertex of each quad is used
        if (idx >= activeCount || corner > 0.5) {
            gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
            gl_PointSize = 1.0;
            return;
        }
        vec2 suv = (vec2(mod(idx, stateSize.x), floor(idx / stateSize.x)) + 0.5) / stateSize;
        vec4 s = texture2D(uState, suv);
        // Particles that are not born yet (negative age) don't count toward crowding
        gl_Position = s.z < 0.0 ? vec4(2.0, 2.0, 2.0, 1.0) : vec4(s.xy * 2.0 - 1.0, 0.0, 1.0);
        gl_PointSize = 2.0;
    }
`;

const particleDensityFragmentSource = `
    precision mediump float;
    uniform float amount;

    void main () {
        gl_FragColor = vec4(amount, 0.0, 0.0, 1.0);
    }
`;

const trailFadeSource = `
    precision mediump float;
    precision mediump sampler2D;

    varying vec2 vUv;
    uniform sampler2D uTexture;
    uniform float keep;

    void main () {
        // The small subtraction stops 8-bit trails from leaving permanent ghosts
        vec4 c = texture2D(uTexture, vUv) * keep - vec4(1.5 / 255.0);
        gl_FragColor = max(c, 0.0);
    }
`;

function linkParticleProgram (vsSource, fsSource) {
    const vs = compileShader(gl.VERTEX_SHADER, vsSource);
    const fs = compileShader(gl.FRAGMENT_SHADER, fsSource);
    const program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.bindAttribLocation(program, 0, 'aVertex');
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS))
        console.trace(gl.getProgramInfoLog(program));
    return { program, uniforms: getUniforms(program), bind () { gl.useProgram(program); } };
}

// Particles need float textures we can render into, and texture reads in the vertex shader
function detectParticleSupport () {
    // The particle vertex shader reads three textures (state, momentum, color)
    if (gl.getParameter(gl.MAX_VERTEX_TEXTURE_IMAGE_UNITS) < 3) return false;
    let internalFormat, type;
    if (isWebGL2Context) {
        if (!gl.getExtension('EXT_color_buffer_float')) return false;
        internalFormat = gl.RGBA32F;
        type = gl.FLOAT;
    } else {
        if (!gl.getExtension('OES_texture_float')) return false;
        gl.getExtension('WEBGL_color_buffer_float');
        internalFormat = gl.RGBA;
        type = gl.FLOAT;
    }
    const test = createFBO(4, 4, internalFormat, gl.RGBA, type, gl.NEAREST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, test.fbo);
    const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    gl.deleteFramebuffer(test.fbo);
    gl.deleteTexture(test.texture);
    particles.internalFormat = internalFormat;
    particles.floatType = type;
    return ok;
}

function particleStateSize (count) {
    const w = 1 << Math.ceil(Math.log2(Math.sqrt(count)));
    return { w, h: Math.ceil(count / w) };
}

function createParticleTexture (w, h, data) {
    gl.activeTexture(gl.TEXTURE0);
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, particles.internalFormat, w, h, 0, gl.RGBA, particles.floatType, data);
    const fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    return {
        texture, fbo, width: w, height: h, texelSizeX: 1 / w, texelSizeY: 1 / h,
        attach (id) {
            gl.activeTexture(gl.TEXTURE0 + id);
            gl.bindTexture(gl.TEXTURE_2D, texture);
            return id;
        }
    };
}

// Every particle starts out waiting (negative age) until it finds fluid to be born from
function newParticleState (w, h) {
    const data = new Float32Array(w * h * 4);
    for (let i = 0; i < w * h; i++) {
        data[i * 4 + 0] = Math.random();
        data[i * 4 + 1] = Math.random();
        data[i * 4 + 2] = -1;
        data[i * 4 + 3] = Math.random();   // seed
    }
    return data;
}

function setupParticles () {
    const count = effParticleCount();
    if (particles.state && particles.count === count) return;

    const { w, h } = particleStateSize(count);
    const data = newParticleState(w, h);
    const pair = contents => ({
        read: createParticleTexture(w, h, contents), write: createParticleTexture(w, h, contents),
        swap () { const t = this.read; this.read = this.write; this.write = t; }
    });
    [particles.state, particles.momentum].forEach(old => {
        if (!old) return;
        destroyFBO(old.read);
        destroyFBO(old.write);
    });
    particles.state = pair(data);
    particles.momentum = pair(new Float32Array(w * h * 4));
    particles.count = count;
    particles.width = w;
    particles.height = h;

    const verts = new Float32Array(w * h * 6);
    for (let i = 0; i < verts.length; i++) verts[i] = i;
    if (!particles.vertexBuffer) particles.vertexBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, particles.vertexBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);
    blit.restore();
}

function ensureParticleTargets () {
    if (!particles.density) {
        const res = getResolution(64);
        particles.density = createFBO(res.width, res.height, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, gl.LINEAR);
    }
    const tw = Math.max(1, gl.drawingBufferWidth >> 1), th = Math.max(1, gl.drawingBufferHeight >> 1);
    if (config.PARTICLE_TRAILS && (!particles.trail || particles.trail.read.width !== tw || particles.trail.read.height !== th)) {
        destroyDoubleFBO(particles.trail);
        particles.trail = createDoubleFBO(tw, th, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, gl.LINEAR);
    }
}

// Frees everything particles use on the GPU; it is rebuilt the next time they are turned on
function releaseParticles () {
    if (!particles.state && !particles.trail && !particles.density) return;
    [particles.state, particles.momentum].forEach(pair => {
        if (!pair) return;
        destroyFBO(pair.read);
        destroyFBO(pair.write);
    });
    destroyDoubleFBO(particles.trail);
    destroyFBO(particles.density);
    if (particles.vertexBuffer) gl.deleteBuffer(particles.vertexBuffer);
    particles.state = particles.momentum = particles.trail = particles.density = particles.vertexBuffer = null;
    particles.count = 0;
}

function particlesReady () {
    if (!config.PARTICLES) {
        releaseParticles();
        return false;
    }
    if (particles.supported === null) {
        particles.supported = detectParticleSupport();
        if (particles.supported) {
            particles.programs = {
                update: new Program(baseVertexShader, compileShader(gl.FRAGMENT_SHADER, particleUpdateSource)),
                momentum: new Program(baseVertexShader, compileShader(gl.FRAGMENT_SHADER, particleMomentumSource)),
                draw: linkParticleProgram(particleVertexSource, particleFragmentSource),
                density: linkParticleProgram(particleDensityVertexSource, particleDensityFragmentSource),
                fade: new Program(baseVertexShader, compileShader(gl.FRAGMENT_SHADER, trailFadeSource)),
            };
        }
    }
    if (!particles.supported) {
        if (!particles.warned) {
            particles.warned = true;
            showToast('Particles are not supported on this device');
        }
        return false;
    }
    setupParticles();
    ensureParticleTargets();
    return true;
}

function particleLifetime () {
    return 12 - config.PARTICLE_FADE / 100 * 11.6;   // 0% = 12 s, 100% = 0.4 s
}

function particleActiveCount () {
    return Math.max(1, Math.round(particles.count * config.PARTICLE_DENSITY / 100));
}

function drawParticleQuads (program, mode, count) {
    gl.bindBuffer(gl.ARRAY_BUFFER, particles.vertexBuffer);
    gl.vertexAttribPointer(0, 1, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(0);
    gl.drawArrays(mode, 0, count * 6);
    blit.restore();
}

function updateParticles (dt) {
    if (!particlesReady()) return;
    flushSplats();
    particles.time += dt;
    const step = config.PAUSED ? 0 : dt * pctSpeedTo(config.PARTICLE_SPEED);
    const active = particleActiveCount();

    const needDensity = config.PARTICLE_ATTRACTION > 0 || config.PARTICLE_COLLISION;
    if (needDensity) {
        const d = particles.programs.density;
        gl.bindFramebuffer(gl.FRAMEBUFFER, particles.density.fbo);
        gl.viewport(0, 0, particles.density.width, particles.density.height);
        gl.clearColor(0, 0, 0, 1);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE);
        d.bind();
        gl.uniform1i(d.uniforms.uState, particles.state.read.attach(0));
        gl.uniform2f(d.uniforms.stateSize, particles.width, particles.height);
        gl.uniform1f(d.uniforms.activeCount, active);
        // Normalize so an even spread gives about the same density at any amount
        const cells = particles.density.width * particles.density.height;
        gl.uniform1f(d.uniforms.amount, Math.min(0.25, 0.08 * cells / active));
        drawParticleQuads(d, gl.POINTS, active);
        gl.disable(gl.BLEND);
    }

    // Particles are born in the fluid: anywhere at 100% Spread, near the first finger below that
    const spread = config.PARTICLE_SPREAD / 100;
    const finger = pointers.find(p => p.down);
    const spawnAround = spread < 0.999;
    const sp = finger ? [finger.texcoordX, finger.texcoordY] : [0.5, 0.5];

    const u = particles.programs.update;
    gl.disable(gl.BLEND);
    u.bind();
    gl.uniform1i(u.uniforms.uState, particles.state.read.attach(0));
    gl.uniform1i(u.uniforms.uMomentum, particles.momentum.read.attach(1));
    gl.uniform1i(u.uniforms.uDensity, particles.density.attach(2));
    gl.uniform1i(u.uniforms.uDye, dye.read.attach(3));
    gl.uniform2f(u.uniforms.densityTexel, particles.density.texelSizeX * 1.5, particles.density.texelSizeY * 1.5);
    gl.uniform1f(u.uniforms.dt, step);
    gl.uniform1f(u.uniforms.time, particles.time);
    gl.uniform1f(u.uniforms.aspectRatio, canvas.width / canvas.height);
    gl.uniform1f(u.uniforms.turbulence, config.PARTICLE_TURBULENCE / 100 * 0.08);
    gl.uniform1f(u.uniforms.attraction, config.PARTICLE_ATTRACTION / 100 * 0.6);
    gl.uniform1f(u.uniforms.collision, config.PARTICLE_COLLISION ? 1.2 : 0);
    gl.uniform1f(u.uniforms.lifetime, particleLifetime());
    gl.uniform1f(u.uniforms.spawnMode, spawnAround ? 1 : 0);
    gl.uniform2f(u.uniforms.spawnPoint, sp[0], sp[1]);
    gl.uniform1f(u.uniforms.spawnRadius, 0.03 + spread * 0.7);
    gl.uniform1f(u.uniforms.wrapEdges, effectiveEdgeMode() === 1 ? 1 : 0);
    blit(particles.state.write);
    particles.state.swap();

    // Then each particle's momentum, from where it is now
    const m = particles.programs.momentum;
    m.bind();
    gl.uniform1i(m.uniforms.uState, particles.state.read.attach(0));
    gl.uniform1i(m.uniforms.uMomentum, particles.momentum.read.attach(1));
    gl.uniform1i(m.uniforms.uVelocity, velocity.read.attach(2));
    gl.uniform1i(m.uniforms.uDye, dye.read.attach(3));
    gl.uniform2f(m.uniforms.velTexel, velocity.texelSizeX, velocity.texelSizeY);
    gl.uniform1f(m.uniforms.dt, step);
    gl.uniform1f(m.uniforms.time, particles.time);
    gl.uniform1f(m.uniforms.aspectRatio, canvas.width / canvas.height);
    gl.uniform1f(m.uniforms.drag, particleDrag());
    gl.uniform1f(m.uniforms.push, particlePush());
    blit(particles.momentum.write);
    particles.momentum.swap();
}

function particleColors () {
    const c = config.PARTICLE_COLOR;
    const pal = [0, 0.2, 0.4, 0.6, 0.8].map(u => samplePalette(u));
    return { single: [c.r / 255, c.g / 255, c.b / 255], pal };
}

function setParticleDrawUniforms (u, width, height) {
    const dpr = pixelRatio();
    const colors = particleColors();
    gl.uniform1i(u.uState, particles.state.read.attach(0));
    gl.uniform1i(u.uMomentum, particles.momentum.read.attach(1));
    gl.uniform1i(u.uDye, dye.read.attach(2));
    gl.uniform2f(u.stateSize, particles.width, particles.height);
    gl.uniform1f(u.activeCount, particleActiveCount());
    gl.uniform2f(u.viewport, width, height);
    gl.uniform1f(u.size, (1 + 23 * Math.pow(config.PARTICLE_SIZE / 100, 1.5)) * dpr * (width / Math.max(gl.drawingBufferWidth, 1)));
    gl.uniform1f(u.lengthScale, config.PARTICLE_LENGTH / 100 * 0.12);
    gl.uniform1f(u.style, PARTICLE_STYLES.indexOf(config.PARTICLE_STYLE));
    gl.uniform1f(u.glow, config.PARTICLE_GLOW / 100);
    gl.uniform1f(u.time, particles.time);
    gl.uniform1f(u.lifetime, particleLifetime());
    gl.uniform1f(u.colorMode, PARTICLE_COLOR_MODES.indexOf(config.PARTICLE_COLOR_MODE));
    gl.uniform1f(u.rainbowHue, rainbowHue);
    gl.uniform3f(u.singleColor, colors.single[0], colors.single[1], colors.single[2]);
    ['pal0', 'pal1', 'pal2', 'pal3', 'pal4'].forEach((k, i) => gl.uniform3f(u[k], colors.pal[i].r, colors.pal[i].g, colors.pal[i].b));
    gl.uniform1f(u.intensity, config.PARTICLE_INTENSITY / 50 * particleMixAmount() * (1 + soundReaction().sparks * 2));
}

// Draws particles additively on top of the fluid in `target`
function renderParticles (target) {
    if (!config.PARTICLES || !particles.supported || !particles.state) return;
    const draw = particles.programs.draw;
    const width = target == null ? gl.drawingBufferWidth : target.width;
    const height = target == null ? gl.drawingBufferHeight : target.height;

    if (config.PARTICLE_TRAILS && particles.trail && target != null && target !== frameFBO) {
        copyProgram.bind();
        gl.uniform1i(copyProgram.uniforms.uTexture, particles.trail.read.attach(0));
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE);
        blit(target);
    } else if (config.PARTICLE_TRAILS && particles.trail) {
        // Fade the trail buffer, add this frame's particles, then lay it over the scene
        const t = particles.trail;
        gl.disable(gl.BLEND);
        particles.programs.fade.bind();
        gl.uniform1i(particles.programs.fade.uniforms.uTexture, t.read.attach(0));
        gl.uniform1f(particles.programs.fade.uniforms.keep, config.PAUSED ? 1 : Math.pow(0.9, frameDt * 60));
        blit(t.write);
        t.swap();

        gl.bindFramebuffer(gl.FRAMEBUFFER, t.read.fbo);
        gl.viewport(0, 0, t.read.width, t.read.height);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE);
        draw.bind();
        setParticleDrawUniforms(draw.uniforms, t.read.width, t.read.height);
        drawParticleQuads(draw, gl.TRIANGLES, particleActiveCount());

        copyProgram.bind();
        gl.uniform1i(copyProgram.uniforms.uTexture, t.read.attach(0));
        blit(target);
    } else {
        if (target == null) {
            gl.bindFramebuffer(gl.FRAMEBUFFER, null);
            gl.viewport(0, 0, width, height);
        } else {
            gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo);
            gl.viewport(0, 0, width, height);
        }
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE);
        draw.bind();
        setParticleDrawUniforms(draw.uniforms, width, height);
        drawParticleQuads(draw, gl.TRIANGLES, particleActiveCount());
    }
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
}

// Mix: 0% = only fluid, 50% = both at full strength, 100% = only particles
function fluidAmount () {
    if (!config.PARTICLES || !particles.supported) return 1;
    return Math.min(1, 2 - 2 * config.PARTICLE_MIX / 100);
}

function particleMixAmount () {
    return Math.min(1, 2 * config.PARTICLE_MIX / 100);
}

// Stage 5: simulation modes (presets of existing forces + a small driver that keeps each scene alive)

// Everything a mode may change. Standard Fluid restores exactly these values.
const MODE_BASE = {
    FORCE_FIELD: 'None', FIELD_STRENGTH: 50, SWIRL: 0, TURBULENCE: 0, GRAVITY: 0, BUOYANCY: 50,
    FLOW_DIRECTION: 'None', FLOW_SPEED: 30, CURL: 30, EDGE: 'Wall', VORTEX: false,
    DENSITY_DISSIPATION: 1, VELOCITY_DISSIPATION: 0.2,
};

const SIM_MODES = {
    'Standard Fluid': {},
    'Vortex':         { VORTEX: true, FORCE_FIELD: 'Vortex', FIELD_STRENGTH: 35 },
    'Whirlpool':      { FORCE_FIELD: 'Spiral', FIELD_STRENGTH: 70, CURL: 20 },
    'Tornado':        { BUOYANCY: 85, TURBULENCE: 25, CURL: 45 },
    'Explosion':      { CURL: 35, DENSITY_DISSIPATION: fadeRate(2.02), VELOCITY_DISSIPATION: 0.5 },
    'Fountain':       { GRAVITY: 55, CURL: 15 },
    'Waterfall':      { GRAVITY: 70, FLOW_DIRECTION: 'Down', FLOW_SPEED: 40, EDGE: 'Void', CURL: 20 },
    'Waves':          { FORCE_FIELD: 'Wave', FIELD_STRENGTH: 70, EDGE: 'Wrap', FLOW_DIRECTION: 'Right', FLOW_SPEED: 35, CURL: 15 },
    'Orbit':          { FORCE_FIELD: 'Attractor', FIELD_STRENGTH: 30, CURL: 10 },
    'Magnetic':       { FORCE_FIELD: 'Magnetic', FIELD_STRENGTH: 80, CURL: 10 },
    'Plasma':         { TURBULENCE: 70, CURL: 50, VELOCITY_DISSIPATION: 0.3 },
    'Galaxy':         { FORCE_FIELD: 'Vortex', FIELD_STRENGTH: 45, CURL: 25 },
    'Black Hole':     { FORCE_FIELD: 'Spiral', FIELD_STRENGTH: 85, CURL: 20 },
    'Northern Lights': { FLOW_DIRECTION: 'Right', FLOW_SPEED: 12, EDGE: 'Wrap', BUOYANCY: 60, CURL: 12, VELOCITY_DISSIPATION: 0.5 },
    'Nebula':         { TURBULENCE: 30, CURL: 22, VELOCITY_DISSIPATION: 0.6 },
    'Lotus':          { CURL: 12, VELOCITY_DISSIPATION: 0.5 },
    'Pulsar':         { CURL: 25, VELOCITY_DISSIPATION: 0.4 },
    'Ink Drops':      { GRAVITY: 35, TURBULENCE: 8, CURL: 45, VELOCITY_DISSIPATION: 0.15 },
    'Fireflies':      { TURBULENCE: 15, CURL: 10, VELOCITY_DISSIPATION: 1.2 },
    'Harmonograph':   { CURL: 5, VELOCITY_DISSIPATION: 0.8 },
    'Twin Vortices':  { CURL: 35, VELOCITY_DISSIPATION: 0.3 },
    'Silk':           { FLOW_DIRECTION: 'Right', FLOW_SPEED: 20, EDGE: 'Wrap', CURL: 8, VELOCITY_DISSIPATION: 0.4 },
    'Rain on a Pond': { CURL: 4, VELOCITY_DISSIPATION: 0.9, DENSITY_DISSIPATION: fadeRate(2.16) },
    'Solar Flare':    { FORCE_FIELD: 'Attractor', FIELD_STRENGTH: 25, CURL: 18 },
    'Blossoms':       { CURL: 15, VELOCITY_DISSIPATION: 0.6 },
    'Reverse Flow':   {},
};
const SIM_MODE_NAMES = Object.keys(SIM_MODES);

// extra holds whatever a scene needs to remember between frames (ripples waiting to spread, a curve's shape)
const modeState = { t: 0, timer: 0, prev: [], extra: null };

function applySimMode (name) {
    if (!has(SIM_MODES, name)) return;
    Object.assign(config, MODE_BASE, SIM_MODES[name]);
    config.SIM_MODE = name;
    modeState.t = 0;
    modeState.timer = 0;
    modeState.prev = [];
    modeState.extra = null;
    onEdgeChange();
    refreshGUI();
}

function cycleSimMode () {
    const i = SIM_MODE_NAMES.indexOf(config.SIM_MODE);
    applySimMode(SIM_MODE_NAMES[(i + 1) % SIM_MODE_NAMES.length]);
    showToast('Mode · ' + config.SIM_MODE);
}

// Converts centered height-unit coordinates to texture coordinates
function centeredToUV (px, py) {
    const ar = canvas.width / canvas.height;
    return [px / ar + 0.5, py + 0.5];
}

// Runs fn with every splat scaled in size, for fine points of light or broad soft clouds
function withSize (scale, fn) {
    const keep = splatRadiusScale;
    splatRadiusScale = keep * scale;
    try { fn(); } finally { splatRadiusScale = keep; }
}

// Emitter that remembers its last position so it can push fluid along its own path
function trackedEmit (key, x, y, color, dyeScale, boost) {
    const prev = modeState.prev[key];
    modeState.prev[key] = { x, y };
    if (!prev) return;
    const force = config.SPLAT_FORCE * config.INTENSITY * (boost || 1);
    emitSplat(x, y, correctDeltaX(x - prev.x) * force, correctDeltaY(y - prev.y) * force, color, dyeScale);
}

function updateSimMode (dt) {
    if (config.PAUSED || config.SIM_MODE === 'Standard Fluid' || config.SIM_MODE === 'Reverse Flow' || config.SIM_MODE === 'Vortex') {
        modeState.prev = [];
        return;
    }
    const sdt = dt * config.SPEED;
    modeState.t += sdt;
    modeState.timer -= sdt;
    const t = modeState.t;
    const ar = canvas.width / canvas.height;
    const mind = Math.min(ar, 1);
    const F = config.INTENSITY;

    switch (config.SIM_MODE) {
        case 'Whirlpool': {
            // Color pours in at the rim and drains away in the middle
            for (let k = 0; k < 2; k++) {
                const a = t * 0.9 + Math.PI * k;
                const r = 0.42 * mind;
                const [x, y] = centeredToUV(Math.cos(a) * r, Math.sin(a) * r);
                emitSplat(x, y, -Math.sin(a) * 600 * F - Math.cos(a) * 150 * F, Math.cos(a) * 600 * F - Math.sin(a) * 150 * F,
                          colorAt(k * 0.5 + t * 0.03), 0.8);
            }
            pointEffect(0.5, 0.5, { fade: Math.min(1, 3 * sdt), area: 1.5 });
            break;
        }
        case 'Tornado': {
            // A rising column from a swaying base, twisted from side to side
            const bx = 0.5 + 0.06 * Math.sin(t * 0.8) / ar;
            emitSplat(bx, 0.07, Math.sin(t * 5) * 400 * F, 900 * F, colorAt(t * 0.05), 1.0);
            const ty = 0.35 + 0.25 * Math.sin(t * 0.5);
            splatVelocity(bx + 0.03 * Math.sin(t * 2.3), ty, Math.sin(t * 6) * 700 * F, 0, 1.2);
            break;
        }
        case 'Explosion': {
            if (modeState.timer <= 0) {
                modeState.timer = 1.6 + Math.random() * 1.4;
                const cx = 0.25 + Math.random() * 0.5, cy = 0.25 + Math.random() * 0.5;
                const base = Math.random();
                for (let i = 0; i < 18; i++) {
                    const a = (Math.PI * 2 * i) / 18 + Math.random() * 0.2;
                    const v = (1800 + Math.random() * 1200) * F;
                    emitSplat(cx, cy, Math.cos(a) * v, Math.sin(a) * v, colorAt(base + i / 18 * 0.3), 4);
                }
                emitSplat(cx, cy, 0, 0, colorAt(base), 6);
            }
            break;
        }
        case 'Fountain': {
            // An upward jet that arcs over and falls back under gravity
            const a = Math.PI / 2 + 0.25 * Math.sin(t * 1.7) + (Math.random() - 0.5) * 0.1;
            emitSplat(0.5, 0.06, Math.cos(a) * 1600 * F, Math.sin(a) * 1600 * F, colorAt(t * 0.04), 0.9);
            break;
        }
        case 'Waterfall': {
            for (let k = 0; k < 5; k++) {
                const x = 0.2 + 0.15 * k + 0.02 * Math.sin(t * 1.3 + k * 2.1);
                emitSplat(x, 0.96, Math.sin(t * 2 + k) * 80 * F, -500 * F, colorAt(k / 5 + t * 0.02), 0.6);
            }
            break;
        }
        case 'Waves': {
            // A pen tracing a traveling sine wave across the screen
            const x = (t * 0.18) % 1;
            const y = 0.5 + 0.18 * Math.sin(x * Math.PI * 4 + t);
            if (modeState.prev[0] && x < modeState.prev[0].x) modeState.prev[0] = null;   // wrapped around
            trackedEmit(0, x, y, colorAt(x + t * 0.02), 0.8, 3);
            break;
        }
        case 'Orbit': {
            // Bodies on circular orbits; inner ones move faster, like planets
            const radii = [0.12, 0.22, 0.32, 0.42];
            radii.forEach((r0, k) => {
                const r = r0 * mind;
                const w = 1.6 / Math.pow(r0 / 0.12, 1.5);
                const a = t * w + k * 1.7;
                const [x, y] = centeredToUV(Math.cos(a) * r, Math.sin(a) * r);
                trackedEmit(k, x, y, colorAt(k / 4), 0.6, 3);
            });
            if (modeState.timer <= 0) {
                modeState.timer = 0.3;
                emitSplat(0.5, 0.5, 0, 0, colorAt(0.1), 1.5);
            }
            break;
        }
        case 'Magnetic': {
            // Color streams out of both poles and follows the field lines
            const poles = [0.5 - 0.22, 0.5 + 0.22];
            poles.forEach((px, k) => {
                const a = t * 2 + k * Math.PI;
                emitSplat(px, 0.5, Math.cos(a) * 500 * F, Math.sin(a) * 500 * F, colorAt(k * 0.5), 0.7);
            });
            break;
        }
        case 'Plasma': {
            // Short crackling arcs at random spots
            if (Math.random() < 6 * sdt) {
                let x = 0.15 + Math.random() * 0.7, y = 0.15 + Math.random() * 0.7;
                let a = Math.random() * Math.PI * 2;
                const color = colorAt(Math.random());
                for (let i = 0; i < 5; i++) {
                    a += (Math.random() - 0.5) * 1.6;
                    const step = 0.025;
                    x += Math.cos(a) * step / ar;
                    y += Math.sin(a) * step;
                    emitSplat(x, y, Math.cos(a) * 900 * F, Math.sin(a) * 900 * F, color, 2);
                }
            }
            break;
        }
        case 'Galaxy': {
            // Two spiral arms wound around a bright core
            for (let k = 0; k < 2; k++) {
                const phase = (t * 0.25 + k * 0.5) % 1;
                const r = (0.05 + 0.35 * phase) * mind;
                const a = t * 0.6 + Math.PI * k + r * 4 / mind;
                const [x, y] = centeredToUV(Math.cos(a) * r, Math.sin(a) * r);
                emitSplat(x, y, -Math.sin(a) * 350 * F + Math.cos(a) * 120 * F, Math.cos(a) * 350 * F + Math.sin(a) * 120 * F,
                          colorAt(k * 0.5 + phase * 0.3), 0.7);
            }
            if (modeState.timer <= 0) {
                modeState.timer = 0.3;
                emitSplat(0.5, 0.5, 0, 0, colorAt(0.15), 1.2);
            }
            break;
        }
        case 'Black Hole': {
            // Clouds fall in from the edges and vanish at the event horizon
            if (modeState.timer <= 0) {
                modeState.timer = 0.4;
                const a = Math.random() * Math.PI * 2;
                const r = 0.45 * mind;
                const [x, y] = centeredToUV(Math.cos(a) * r, Math.sin(a) * r);
                emitSplat(x, y, -Math.sin(a) * 900 * F, Math.cos(a) * 900 * F, colorAt(Math.random()), 3);
            }
            pointEffect(0.5, 0.5, { fade: Math.min(1, 6 * sdt), velocityFade: Math.min(1, 2 * sdt), area: 1.2 });
            break;
        }
        case 'Northern Lights': {
            // Curtains of light: thin rays rise from a band that folds and ripples, and the flow carries them along
            withSize(0.55, () => {
                for (let k = 0; k < 4; k++) {
                    const x = frac(k / 4 + t * 0.045 + 0.03 * Math.sin(t * 0.7 + k));
                    const fold = Math.sin(x * Math.PI * 3 + t * 0.4) * 0.07 + Math.sin(x * Math.PI * 7 - t * 0.9) * 0.025;
                    const y = 0.58 + fold;
                    const shimmer = 0.6 + 0.4 * Math.sin(t * 3.1 + x * 19);
                    emitSplat(x, y, Math.cos(x * Math.PI * 5 + t) * 120 * F, (260 + 160 * shimmer) * F,
                              colorAt(0.3 + 0.22 * Math.sin(x * Math.PI * 2 + t * 0.15)), 0.32 * shimmer);
                }
            });
            if (modeState.timer <= 0) {
                // Now and then a ripple runs along the curtain
                modeState.timer = 0.5 + Math.random() * 0.6;
                const x = Math.random();
                splatVelocity(x, 0.6, (Math.random() < 0.5 ? -1 : 1) * 500 * F, 0, 2.5);
            }
            break;
        }
        case 'Nebula': {
            // Broad, soft clouds drifting around the middle, sprinkled with stars that twinkle out
            if (modeState.timer <= 0) {
                modeState.timer = 0.22 + Math.random() * 0.25;
                const x = 0.5 + 0.28 * Math.sin(t * 0.13) * Math.cos(t * 0.07 + 1.3) / Math.max(1, ar) + (Math.random() - 0.5) * 0.25;
                const y = 0.5 + 0.28 * Math.cos(t * 0.11 + 0.4) + (Math.random() - 0.5) * 0.25;
                const a = Math.random() * Math.PI * 2;
                withSize(2.4, () => emitSplat(x, y, Math.cos(a) * 160 * F, Math.sin(a) * 160 * F,
                                              colorAt(0.5 + 0.5 * Math.sin(t * 0.05) + Math.random() * 0.2), 1.1));
            }
            if (Math.random() < 10 * sdt) {
                withSize(0.15, () => emitSplat(Math.random(), Math.random(), 0, 0, colorAt(Math.random()), 5));
            }
            break;
        }
        case 'Lotus': {
            // Two rose curves, a large three-petal one and a small five-petal one turning the other way
            const R = 0.36 * mind * (0.88 + 0.12 * Math.sin(t * 0.3));
            const roses = [
                { k: 3, r: R, speed: 1.5, turn: t * 0.08, color: 0.08 },
                { k: 5, r: R * 0.5, speed: -1.1, turn: -t * 0.13, color: 0.58 },
            ];
            withSize(0.6, () => roses.forEach((rose, i) => {
                const th = t * rose.speed;
                const r = rose.r * Math.cos(rose.k * th);
                const a = th + rose.turn;
                const [x, y] = centeredToUV(Math.cos(a) * r, Math.sin(a) * r);
                trackedEmit(i, x, y, colorAt(rose.color + 0.12 * Math.sin(th * 0.5)), 0.55, 1.6);
            }));
            if (modeState.timer <= 0) {
                modeState.timer = 0.25;
                emitSplat(0.5, 0.5, 0, 0, colorAt(0.33), 0.8);
            }
            break;
        }
        case 'Pulsar': {
            // Two beams from a spinning core curl into spiral arms; every few seconds the star breathes in, then bursts
            const a = t * 1.3;
            for (let k = 0; k < 2; k++) {
                const b = a + Math.PI * k;
                const [x, y] = centeredToUV(Math.cos(b) * 0.03, Math.sin(b) * 0.03);
                emitSplat(x, y, Math.cos(b) * 1300 * F, Math.sin(b) * 1300 * F, colorAt(0.55 + k * 0.1), 0.5);
            }
            if (!modeState.extra) modeState.extra = { pulse: 3 };
            const p = modeState.extra;
            p.pulse -= sdt;
            if (p.pulse < 0.8) pointEffect(0.5, 0.5, { radial: -1500 * F * sdt, area: 3 });   // breathing in
            if (p.pulse <= 0) {
                p.pulse = 4 + Math.random() * 2;
                for (let i = 0; i < 24; i++) {
                    const c = (Math.PI * 2 * i) / 24;
                    const [x, y] = centeredToUV(Math.cos(c) * 0.04, Math.sin(c) * 0.04);
                    emitSplat(x, y, Math.cos(c) * 1700 * F, Math.sin(c) * 1700 * F, colorAt(0.05 + i / 24 * 0.2), 1.4);
                }
                emitSplat(0.5, 0.5, 0, 0, colorAt(0.9), 4);
            }
            break;
        }
        case 'Ink Drops': {
            // A drop falls in, sinks, and its edges roll up into tendrils
            if (modeState.timer <= 0) {
                modeState.timer = 0.8 + Math.random() * 0.8;
                const x = 0.2 + Math.random() * 0.6;
                withSize(0.7, () => emitSplat(x, 0.88, (Math.random() - 0.5) * 120 * F, -800 * F, colorAt(Math.random()), 2.4));
            }
            break;
        }
        case 'Fireflies': {
            // Each light wanders its own slow path and glows in short, soft blinks
            withSize(0.28, () => {
                for (let k = 0; k < 9; k++) {
                    const s = k * 1.93 + 0.4;
                    const x = 0.5 + 0.38 * Math.sin(t * (0.21 + 0.03 * k) + s) + 0.07 * Math.sin(t * (0.9 + 0.1 * k) + s * 2.1);
                    const y = 0.5 + 0.36 * Math.cos(t * (0.17 + 0.025 * k) + s * 1.7) + 0.07 * Math.cos(t * (0.8 + 0.12 * k) + s);
                    const glow = Math.pow(Math.max(0, Math.sin(t * (0.9 + 0.17 * k) + s * 3)), 6);
                    if (glow < 0.05) { modeState.prev[k] = { x, y }; continue; }   // dark: move on without leaving a mark
                    trackedEmit(k, x, y, colorAt(0.1 + k * 0.035), 2.4 * glow, 0.7);
                }
            });
            break;
        }
        case 'Harmonograph': {
            // Two damped pendulums per axis, tuned close to simple ratios, so the curve drifts as it shrinks
            if (!modeState.extra || t - modeState.extra.start > 26) {
                const ratios = [[2, 3], [3, 4], [1, 2], [3, 5], [2, 5]];
                const [m, n] = ratios[Math.floor(Math.random() * ratios.length)];
                const base = 1.1 + Math.random() * 0.5;
                const tune = () => (Math.random() - 0.5) * 0.03;
                modeState.extra = {
                    start: t,
                    f: [m * base + tune(), n * base + tune(), n * base + tune(), m * base + tune()],
                    p: [0, 1, 2, 3].map(() => Math.random() * Math.PI * 2),
                    hue: Math.random(),
                };
                modeState.prev = [];
            }
            const h = modeState.extra;
            const tau = t - h.start;
            const amp = 0.34 * mind * Math.exp(-tau * 0.07);
            const px = amp * (Math.sin(h.f[0] * tau + h.p[0]) + Math.sin(h.f[1] * tau + h.p[1])) / 2;
            const py = amp * (Math.sin(h.f[2] * tau + h.p[2]) + Math.sin(h.f[3] * tau + h.p[3])) / 2;
            const [x, y] = centeredToUV(px, py);
            withSize(0.45, () => trackedEmit(0, x, y, colorAt(h.hue + tau * 0.02), 0.6, 1.2));
            break;
        }
        case 'Twin Vortices': {
            // Two eddies turning the same way orbit each other; a pen on each rim feeds them color
            const a = t * 0.45;
            const d = 0.17 * mind;
            for (let k = 0; k < 2; k++) {
                const b = a + Math.PI * k;
                const cx = Math.cos(b) * d, cy = Math.sin(b) * d;
                const [ex, ey] = centeredToUV(cx, cy);
                pointEffect(ex, ey, { tangential: 2400 * F * sdt, area: 5 });
                const c = t * 2.6 + k * Math.PI;
                const [x, y] = centeredToUV(cx + Math.cos(c) * 0.06 * mind, cy + Math.sin(c) * 0.06 * mind);
                trackedEmit(k, x, y, colorAt(k * 0.5 + t * 0.015), 0.6, 2);
            }
            break;
        }
        case 'Silk': {
            // Three pens at the left edge weave up and down out of step; the flow draws them out into a braid
            withSize(0.5, () => {
                for (let k = 0; k < 3; k++) {
                    const ph = t * 0.9 + (Math.PI * 2 * k) / 3;
                    const y = 0.5 + 0.2 * Math.sin(ph);
                    emitSplat(0.08, y, 320 * F, Math.cos(ph) * 180 * F, colorAt(k / 3 + t * 0.01), 0.5);
                }
            });
            break;
        }
        case 'Rain on a Pond': {
            // Each drop sends out a ring, then a fainter second ring from the same spot
            if (!modeState.extra) modeState.extra = [];
            const rings = modeState.extra;
            if (modeState.timer <= 0) {
                modeState.timer = 0.35 + Math.random() * 0.5;
                const drop = { x: 0.1 + Math.random() * 0.8, y: 0.1 + Math.random() * 0.8, color: colorAt(Math.random() * 0.35 + t * 0.01) };
                rings.push(Object.assign({ wait: 0, strength: 1 }, drop), Object.assign({ wait: 0.4, strength: 0.5 }, drop));
            }
            for (let i = rings.length - 1; i >= 0; i--) {
                const r = rings[i];
                r.wait -= sdt;
                if (r.wait > 0) continue;
                rings.splice(i, 1);
                withSize(0.35, () => {
                    for (let j = 0; j < 14; j++) {
                        const c = (Math.PI * 2 * j) / 14;
                        const x = r.x + Math.cos(c) * 0.012 / ar, y = r.y + Math.sin(c) * 0.012;
                        emitSplat(x, y, Math.cos(c) * 520 * F * r.strength, Math.sin(c) * 520 * F * r.strength, r.color, 0.8 * r.strength);
                    }
                });
            }
            break;
        }
        case 'Solar Flare': {
            // A rotating ring of light makes the sun's disc; flares leap off its edge and the pull of the
            // centre bends them back into loops
            const R = 0.16 * mind;
            for (let k = 0; k < 3; k++) {
                const a = t * 0.35 + (Math.PI * 2 * k) / 3;
                const [x, y] = centeredToUV(Math.cos(a) * R, Math.sin(a) * R);
                emitSplat(x, y, -Math.sin(a) * 200 * F, Math.cos(a) * 200 * F, colorAt(0.05 + 0.1 * k), 0.45);
            }
            if (!modeState.extra) modeState.extra = [];
            const flares = modeState.extra;
            if (modeState.timer <= 0) {
                modeState.timer = 0.7 + Math.random() * 0.9;
                flares.push({ a: Math.random() * Math.PI * 2, life: 0.45, side: Math.random() < 0.5 ? -1 : 1, color: colorAt(0.1 + Math.random() * 0.25) });
            }
            for (let i = flares.length - 1; i >= 0; i--) {
                const f = flares[i];
                f.life -= sdt;
                if (f.life <= 0) { flares.splice(i, 1); continue; }
                const [x, y] = centeredToUV(Math.cos(f.a) * R * 1.05, Math.sin(f.a) * R * 1.05);
                const dir = f.a + f.side * 0.55;
                withSize(0.6, () => emitSplat(x, y, Math.cos(dir) * 1300 * F, Math.sin(dir) * 1300 * F, f.color, 1.1));
            }
            break;
        }
        case 'Blossoms': {
            // A ring of petals pushed outward at once; each push curls up at its tip like a petal
            if (modeState.timer <= 0) {
                modeState.timer = 1.6 + Math.random() * 1.2;
                const cx = 0.22 + Math.random() * 0.56, cy = 0.22 + Math.random() * 0.56;
                const n = 5 + Math.floor(Math.random() * 4);
                const turn = Math.random() * Math.PI * 2;
                const base = Math.random();
                for (let i = 0; i < n; i++) {
                    const c = turn + (Math.PI * 2 * i) / n;
                    emitSplat(cx + Math.cos(c) * 0.015 / ar, cy + Math.sin(c) * 0.015, Math.cos(c) * 750 * F, Math.sin(c) * 750 * F,
                              colorAt(base + i / n * 0.12), 1.6);
                }
                withSize(0.5, () => emitSplat(cx, cy, 0, 0, colorAt(base + 0.5), 2.5));
            }
            break;
        }
    }
}

// Stage 6: performance and quality

const FPS_LIMITS = { '15 FPS': 15, '24 FPS': 24, '30 FPS': 30, '45 FPS': 45, '60 FPS': 60, '90 FPS': 90, '120 FPS': 120, 'Unlimited': 0 };
const EFFECT_LEVELS = {
    'Very Low': { bloom: 64,  iterations: 4, sunrays: 64,  glow: 64 },
    'Low':      { bloom: 128, iterations: 6, sunrays: 96,  glow: 96 },
    'Medium':   { bloom: 256, iterations: 8, sunrays: 196, glow: 160 },   // the original values
    'High':     { bloom: 384, iterations: 8, sunrays: 256, glow: 224 },
    'Ultra':    { bloom: 512, iterations: 9, sunrays: 384, glow: 320 },
};
const EFFECT_NAMES = Object.keys(EFFECT_LEVELS);
const PERFORMANCE_MODES = {
    'Battery Saver':       { FPS_LIMIT: '30 FPS',    RENDER_SCALE: 60,  EFFECT_QUALITY: 'Low',    PARTICLE_LIMIT: 'Medium',    ADAPTIVE_QUALITY: true,  BATTERY_SAVER: true },
    'Balanced':            { FPS_LIMIT: '60 FPS',    RENDER_SCALE: 85,  EFFECT_QUALITY: 'Medium', PARTICLE_LIMIT: 'Very High', ADAPTIVE_QUALITY: true,  BATTERY_SAVER: false },
    'Performance':         { FPS_LIMIT: 'Unlimited', RENDER_SCALE: 100, EFFECT_QUALITY: 'Medium', PARTICLE_LIMIT: 'Maximum',   ADAPTIVE_QUALITY: false, BATTERY_SAVER: false },
    'Maximum Performance': { FPS_LIMIT: 'Unlimited', RENDER_SCALE: 100, EFFECT_QUALITY: 'Ultra',  PARTICLE_LIMIT: 'Maximum',   ADAPTIVE_QUALITY: false, BATTERY_SAVER: false },
};
// Adaptive quality steps down through these levels when frames run slow
const ADAPT_SCALE = [1, 0.85, 0.7, 0.6, 0.5];
const ADAPT_MAX = ADAPT_SCALE.length - 1;

const perf = {
    fps: 60,
    emaInterval: 1000 / 60,
    lastFrameAt: 0,
    adaptLevel: 0,
    slowTime: 0,
    fastTime: 0,
    raiseAfter: 5,          // smooth seconds needed before quality is raised again
    sinceRaise: Infinity,   // seconds since quality was last raised
    dyeNoticeFor: null,
    appliedDye: null,
    appliedSim: null,
    appliedEffect: null,
};

function applyPerformanceMode (name) {
    if (!has(PERFORMANCE_MODES, name)) return;
    Object.assign(config, PERFORMANCE_MODES[name]);
    config.PERFORMANCE_MODE = name;
    perf.adaptLevel = 0;
    refreshGUI();
}

function effFpsLimit () {
    let f = FPS_LIMITS[config.FPS_LIMIT] || 0;
    if (config.BATTERY_SAVER) f = f ? Math.min(f, 30) : 30;
    // While frozen and untouched the picture barely changes, so save battery
    if (config.PAUSED && !pointers.some(p => p.down)) f = f ? Math.min(f, 30) : 30;
    return f;
}

// Premium rendering: full screen resolution, sharper color, finer effects and smoother filtering.
// Battery saver and live wallpapers stay light; adaptive quality can still step down from it.
function premiumOn () {
    return !!config.PREMIUM && !config.BATTERY_SAVER && !WALLPAPER_MODE;
}

const PREMIUM_DYE = 1536;
const PREMIUM_EFFECTS = 'High';

function effRenderScale () {
    let s = 0.25 + 0.75 * config.RENDER_SCALE / 100;
    if (premiumOn()) s = Math.max(s, 1);
    if (config.BATTERY_SAVER) s = Math.min(s, 0.7);
    return Math.max(0.2, s * ADAPT_SCALE[perf.adaptLevel]);
}

function effEffectLevel () {
    let i = Math.max(0, EFFECT_NAMES.indexOf(config.EFFECT_QUALITY));
    if (premiumOn()) i = Math.max(i, EFFECT_NAMES.indexOf(PREMIUM_EFFECTS));
    if (config.BATTERY_SAVER) i = Math.min(i, 1);
    if (perf.adaptLevel >= 2) i -= 1;
    if (perf.adaptLevel >= 4) i -= 1;
    return EFFECT_NAMES[Math.max(0, i)];
}

// The color buffers are the app's largest: half-float RGBA (8 bytes a pixel), two in use and a
// third while they are resized. Hold them to about 4% of the device's memory. Browsers report
// memory rounded down to 8 GB at most; where nothing is reported, assume a mid-range device.
function dyeMemoryMB (resolution) {
    const w = canvas.width, h = canvas.height;
    const aspect = w > 0 && h > 0 ? Math.max(w / h, h / w) : 2;
    return resolution * resolution * aspect * 8 * 3 / 1048576;
}

function dyeBudgetMB () {
    const gigabytes = Number(navigator.deviceMemory) || (isMobile() ? 4 : 8);
    return gigabytes * 1024 * 0.04;
}

function affordableDyeResolution (resolution) {
    const levels = Object.values(QUALITY_LEVELS).filter(v => v <= resolution).sort((a, b) => b - a);
    const budget = dyeBudgetMB();
    for (const level of levels) {
        if (level <= 512 || dyeMemoryMB(level) <= budget) return level;
    }
    return resolution;
}

function effDyeResolution () {
    let wanted = Number(config.DYE_RESOLUTION);
    if (premiumOn() && ext.supportLinearFiltering) wanted = Math.max(wanted, PREMIUM_DYE);
    let r = affordableDyeResolution(wanted);
    if (config.BATTERY_SAVER) r = Math.min(r, 512);
    if (perf.adaptLevel >= 2) r = Math.min(r, 512);
    if (perf.adaptLevel >= 3) r = Math.min(r, 256);
    return r;
}

// Says once, per choice, when the chosen color sharpness is more than this device can carry
function noticeDyeLimit () {
    const wanted = Number(config.DYE_RESOLUTION);
    const allowed = affordableDyeResolution(wanted);
    if (allowed >= wanted) {
        perf.dyeNoticeFor = null;
    } else if (perf.dyeNoticeFor !== wanted) {
        perf.dyeNoticeFor = wanted;
        const name = Object.keys(QUALITY_LEVELS).find(k => QUALITY_LEVELS[k] === allowed);
        showToast('Color sharpness limited to ' + name + ' on this device');
    }
}

function effSimResolution () {
    let r = Number(config.SIM_RESOLUTION);
    if (perf.adaptLevel >= 4) r = Math.min(r, 64);
    return r;
}

function effPressureIterations () {
    let n = PRESSURE_LEVELS[config.PRESSURE_LEVEL] || config.PRESSURE_ITERATIONS;
    if (config.BATTERY_SAVER) n = Math.min(n, 12);
    return n;
}

function effParticleCount () {
    let n = Math.min(PARTICLE_AMOUNTS[config.PARTICLE_AMOUNT] || 1024, PARTICLE_AMOUNTS[config.PARTICLE_LIMIT] || 16384);
    if (config.BATTERY_SAVER) n = Math.min(n, 1024);
    return n;
}

function pixelRatio () {
    return (window.devicePixelRatio || 1) * (renderScaleFactor || 1);
}

// Returns false when this animation frame should be skipped to honor the frame rate limit
function frameAllowed (now) {
    const limit = effFpsLimit();
    if (!limit) {
        perf.lastFrameAt = now;
        return true;
    }
    const interval = 1000 / limit;
    const elapsed = now - perf.lastFrameAt;
    if (elapsed < 0) {
        perf.lastFrameAt = now;   // the clock jumped backwards; start a fresh schedule
        return true;
    }
    if (elapsed < interval - 2) return false;
    // Step the schedule forward by whole intervals so the average rate stays on target
    perf.lastFrameAt = elapsed < interval * 2 ? perf.lastFrameAt + interval : now;
    return true;
}

function measureFrame (intervalMs) {
    if (intervalMs <= 0 || intervalMs > 250) return;   // ignore pauses such as a hidden tab
    perf.emaInterval += (intervalMs - perf.emaInterval) * 0.1;
    perf.fps = Math.round(1000 / perf.emaInterval);
}

// True while the device is drawing clearly fewer frames than it is being asked for
function framesAreSlow () {
    const target = Math.min(effFpsLimit() || 60, 60);
    return 1000 / perf.emaInterval < target * 0.85;
}

// Adaptive quality: step down after 1.5 s of slow frames, back up after 5 s of smooth ones.
// When a raise doesn't hold, the next one waits four times longer (up to two minutes), so a
// device that can't carry a level stops bouncing in and out of it.
function updateAdaptive (dt) {
    if (!config.ADAPTIVE_QUALITY) {
        if (perf.adaptLevel !== 0) perf.adaptLevel = 0;
        perf.slowTime = perf.fastTime = 0;
        perf.raiseAfter = 5;
        perf.sinceRaise = Infinity;
        return;
    }
    perf.sinceRaise += dt;
    const target = Math.min(effFpsLimit() || 60, 60);
    const fps = 1000 / perf.emaInterval;
    if (framesAreSlow()) {
        perf.slowTime += dt;
        perf.fastTime = 0;
        if (perf.slowTime > 1.5 && perf.adaptLevel < ADAPT_MAX) {
            perf.adaptLevel++;
            perf.slowTime = 0;
            perf.raiseAfter = perf.sinceRaise < 15 ? Math.min(perf.raiseAfter * 4, 120) : 5;
            showToast('Adaptive quality · lowered');
        }
    } else if (fps > target * 0.95) {
        perf.fastTime += dt;
        perf.slowTime = 0;
        if (perf.fastTime > perf.raiseAfter && perf.adaptLevel > 0) {
            perf.adaptLevel--;
            perf.fastTime = 0;
            perf.sinceRaise = 0;
            showToast('Adaptive quality · raised');
        }
    } else {
        perf.slowTime = perf.fastTime = 0;
    }
}

function applyEffectLevel () {
    const name = effEffectLevel();
    if (perf.appliedEffect === name) return;
    perf.appliedEffect = name;
    const e = EFFECT_LEVELS[name];
    config.BLOOM_RESOLUTION = e.bloom;
    config.BLOOM_ITERATIONS = e.iterations;
    config.SUNRAYS_RESOLUTION = e.sunrays;
    if (bloom) {
        initBloomFramebuffers();
        initSunraysFramebuffers();
    }
}

function currentGlowResolution () {
    return EFFECT_LEVELS[effEffectLevel()].glow;
}

// Runs once per drawn frame, before anything is resized or rendered
function updatePerformance (dt) {
    updateAdaptive(dt);
    noticeDyeLimit();
    renderScaleFactor = effRenderScale();
    applyEffectLevel();
    const dyeRes = effDyeResolution(), simRes = effSimResolution();
    if (perf.appliedDye !== null && (perf.appliedDye !== dyeRes || perf.appliedSim !== simRes))
        initFramebuffers();
}

// Stage 7: presets, text, background, wallpaper and interface actions

// ---------- Safe storage (private windows and blocked storage just fall back to memory) ----------

const memoryStore = {};

// The wallpaper page is this same app opened with ?wallpaper=1: no controls, one fixed look.
// On Android it shares the app's storage, so it reads what the app saved but writes only to its
// own session storage: a running wallpaper must never change the app's presets or settings.
const WALLPAPER_MODE = /[?&]wallpaper=1(&|$)/.test(window.location.search);
const WALLPAPER_LOOK_KEY = 'rippl.wallpaperLook';

function storeGet (key) {
    try {
        if (WALLPAPER_MODE) {
            const own = window.sessionStorage.getItem(key);
            if (own != null) return own;
        }
        const v = window.localStorage.getItem(key);
        return v != null ? v : (key in memoryStore ? memoryStore[key] : null);
    } catch (e) {
        return key in memoryStore ? memoryStore[key] : null;
    }
}

function storeSet (key, value) {
    memoryStore[key] = value;
    try { (WALLPAPER_MODE ? window.sessionStorage : window.localStorage).setItem(key, value); } catch (e) { /* memory only */ }
}

// ---------- Settings snapshots ----------

// Device-specific and runtime keys are not part of a look, so presets and undo leave them alone
const SNAPSHOT_EXCLUDE = new Set([
    'PAUSED', 'DYE_RESOLUTION', 'SIM_RESOLUTION', 'CAPTURE_RESOLUTION',
    'BLOOM_RESOLUTION', 'BLOOM_ITERATIONS', 'SUNRAYS_RESOLUTION', 'PRESSURE_ITERATIONS',
    'FPS_LIMIT', 'ADAPTIVE_QUALITY', 'PERFORMANCE_MODE', 'RENDER_SCALE', 'EFFECT_QUALITY',
    'PARTICLE_LIMIT', 'BATTERY_SAVER', 'PREMIUM', 'VIDEO_LENGTH', 'VIDEO_BLUR',
]);

function snapshotValues () {
    const out = {};
    Object.keys(config).forEach(k => {
        if (!SNAPSHOT_EXCLUDE.has(k)) out[k] = config[k];
    });
    return JSON.parse(JSON.stringify(out));
}

// Allowed values for every setting a preset can carry. Anything else is dropped,
// so a shared preset can never freeze the app or switch features off by accident.
const VALUE_RANGES = {
    SPLAT_RADIUS: [0.01, 1], DENSITY_DISSIPATION: [0, 15], VELOCITY_DISSIPATION: [0, 4], CURL: [0, 50],
    PRESSURE: [0, 1], SPLAT_FORCE: [0, 20000], COLOR_UPDATE_SPEED: [0, 50], BLOOM_INTENSITY: [0, 2],
    BLOOM_THRESHOLD: [0, 1], BLOOM_SOFT_KNEE: [0, 1], SUNRAYS_WEIGHT: [0, 1], SPEED: [0, 3],
    INTENSITY: [0, 3], RAINBOW_SPEED: [0, 1], KALEIDO_SEGMENTS: [2, 10], TRANSITION_TIME: [3, 30],
    AGE_COLOR_COUNT: [2, AGE_COLOR_MAX],
};
const INTEGER_KEYS = new Set(['KALEIDO_SEGMENTS', 'AGE_COLOR_COUNT']);
const TEXT_LIMITS = { TEXT_CONTENT: 200 };

function valueChoices (key) {
    switch (key) {
        case 'PALETTE': return PALETTE_NAMES;
        case 'BACKGROUND': return BACKGROUND_NAMES;
        case 'PRESSURE_LEVEL': return Object.keys(PRESSURE_LEVELS);
        case 'FLOW_DIRECTION': return Object.keys(FLOW_DIRECTIONS);
        case 'EDGE': return EDGE_MODES;
        case 'CORNER': return CORNER_MODES;
        case 'GESTURE': return GESTURE_MODES;
        case 'INJECTION': return INJECTION_MODES;
        case 'FORCE_FIELD': return FORCE_FIELDS;
        case 'MIRROR_MODE': return MIRROR_MODES;
        case 'FLARE_STYLE': return FLARE_STYLES;
        case 'GAMMA_MODE': return GAMMA_MODES;
        case 'SPECULAR_STYLE': return Object.keys(SPECULAR_STYLES);
        case 'UV_MODE': return Object.keys(UV_MODES);
        case 'PIXEL_MODE': return Object.keys(PIXEL_MODES);
        case 'SHAKE_STYLE': return Object.keys(SHAKE_STYLES);
        case 'MOTION_STYLE': return MOTION_STYLES;
        case 'VIDEO_LENGTH': return Object.keys(VIDEO_LENGTHS);
        case 'PARTICLE_AMOUNT': return Object.keys(PARTICLE_AMOUNTS);
        case 'PARTICLE_STYLE': return PARTICLE_STYLES;
        case 'PARTICLE_COLOR_MODE': return PARTICLE_COLOR_MODES;
        case 'SIM_MODE': return SIM_MODE_NAMES;
        case 'TEXT_MODE': return TEXT_MODES;
        case 'TEXT_FONT': return Object.keys(TEXT_FONTS);
    }
    return null;
}

function validValue (key, value) {
    const current = config[key];
    if (typeof value !== typeof current) return undefined;
    if (typeof current === 'boolean') return value;
    if (typeof current === 'number') {
        if (!isFinite(value)) return undefined;
        const range = VALUE_RANGES[key] || [0, 100];
        let v = Math.min(range[1], Math.max(range[0], value));
        if (INTEGER_KEYS.has(key)) v = Math.round(v);
        return v;
    }
    if (typeof current === 'string') {
        const choices = valueChoices(key);
        if (choices) return choices.indexOf(value) !== -1 ? value : undefined;
        return value.slice(0, TEXT_LIMITS[key] || 200);
    }
    if (current && typeof current === 'object' && 'r' in current) {
        if (!value || typeof value !== 'object') return undefined;
        const ch = v => (typeof v === 'number' && isFinite(v)) ? Math.min(255, Math.max(0, v)) : null;
        const r = ch(value.r), g = ch(value.g), b = ch(value.b);
        return r === null || g === null || b === null ? undefined : { r, g, b };
    }
    return undefined;
}

function cleanValues (values) {
    const out = {};
    if (!values || typeof values !== 'object') return out;
    Object.keys(values).forEach(k => {
        if (SNAPSHOT_EXCLUDE.has(k) || !has(config, k)) return;
        const v = validValue(k, values[k]);
        if (v !== undefined) out[k] = v;
    });
    return JSON.parse(JSON.stringify(out));
}

let DEFAULT_VALUES = null;   // captured once the GUI exists

function applyValues (values, fromDefaults) {
    if (fromDefaults && DEFAULT_VALUES) Object.assign(config, JSON.parse(JSON.stringify(DEFAULT_VALUES)));
    Object.assign(config, cleanValues(values));
    setPalette(config.PALETTE, 0.8);
    updateKeywords();
    onEdgeChange();
    // Undo, redo, presets and the wallpaper look can change the scene here, so forget all of the last scene's state
    modeState.t = 0;
    modeState.timer = 0;
    modeState.prev = [];
    modeState.extra = null;
    textState.dirty = true;
    refreshGUI();
}

// ---------- Presets ----------

function refreshPresetList () {
    if (window.RipplUI) window.RipplUI.refreshPresets();
}

const FIRST_LOOK = 'RGB Swirls';   // what a fresh install opens with, before any preset has been chosen

// A built-in preset picked at random, never the one named (so two starts in a row differ)
function randomBuiltinPreset (not) {
    const names = Object.keys(BUILTIN_PRESETS).filter(n => n !== not);
    return names[Math.floor(Math.random() * names.length)] || 'Default';
}

// Opens with a random built-in preset (Random look at start), or restores the last preset used
// on this device; runs once everything is initialized
function initPresets () {
    DEFAULT_VALUES = snapshotValues();
    loadStoredPresets();
    const saved = storeGet('fluidfix.currentPreset');
    try {
        if (deviceSettings.RANDOM_START && !WALLPAPER_MODE) {
            const name = randomBuiltinPreset(saved);
            selectPreset(name, true);
            if (storeGet('rippl.welcomed')) setTimeout(() => showToast(name), 600);
        }
        else if (!saved) selectPreset(FIRST_LOOK, true);
        else if (saved !== 'Default' && presetNames().indexOf(saved) !== -1) selectPreset(saved, true);
        else selectPreset('Default', false);
    } catch (e) {
        console.warn('Could not restore the last preset; starting from Default', e);
        selectPreset('Default', true);
    }
    // Bring back the look from before a graphics reset
    const recover = storeGet('fluidfix.recover');
    if (recover) {
        storeSet('fluidfix.recover', '');
        try { applyValues(JSON.parse(recover), false); } catch (e) { /* ignore a damaged copy */ }
    }
    settingsHistory.lastSeen = JSON.stringify(snapshotValues());
    settingsHistory.stack = [settingsHistory.lastSeen];
    settingsHistory.index = 0;
}

const BUILTIN_PRESETS = {
    'Default': {},
    'Aurora Dream': { PALETTE: 'Aurora', BACKGROUND: 'Nebula', AUTOPLAY: true, TRAILS: true, GLOW_INTENSITY: 30, AUTO_TRANSITION: true },
    'Lava Lamp': { PALETTE: 'Fire', BACKGROUND: 'Ember', BUOYANCY: 78, VISCOSITY: 45, CURL: 8, SPLAT_RADIUS: 0.45, AUTOPLAY: true },
    'Neon Party': { PALETTE: 'Neon', BLACKLIGHT: true, MIRROR_MODE: 'Complex', AUTOPLAY: true, RAINBOW: true },
    'Ink on Paper': { BACKGROUND: 'Paper', BLOOM: false, SUNRAYS: false, PALETTE: 'Ocean', CURL: 20, DENSITY_DISSIPATION: 0.92 },
    'Starry Galaxy': { SIM_MODE: 'Galaxy', FORCE_FIELD: 'Vortex', FIELD_STRENGTH: 45, CURL: 25, PALETTE: 'Galaxy', BACKGROUND: 'Midnight', PARTICLES: true, PARTICLE_STYLE: 'Dust', PARTICLE_AMOUNT: 'Ultra' },
    // Liquid metal: thick, slow, lit from the side with wet highlights and a drop shadow
    'Molten Gold': {
        PALETTE: 'Gold', BACKGROUND: 'Charcoal',
        VISCOSITY: 55, BUOYANCY: 62, CURL: 12, SPLAT_RADIUS: 0.4, VELOCITY_DISSIPATION: 0.35, TRAILS: true,
        SHADING: true, DEPTH: 55, SPECULAR: true, SPECULAR_STYLE: 'Glossy', REFLECTION: 25,
        BLOOM_INTENSITY: 1.0, BLOOM_THRESHOLD: 0.5, GLOW_INTENSITY: 20, GLOW_RADIUS: 50,
        FLARE: true, FLARE_STYLE: 'Soft', GAMMA: true, GAMMA_MODE: 'Cinematic', CONTRAST: 58,
        SPLASHES: true,
    },
    // The deep sea: glowing bubbles rise through thick dark water, shafts of light from above
    'Abyss': {
        PALETTE: 'Ocean', BACKGROUND: 'Deep Ocean',
        VISCOSITY: 35, BUOYANCY: 70, TURBULENCE: 12, CURL: 18, TRAILS: true, SPLAT_RADIUS: 0.3,
        GLOW_INTENSITY: 35, GLOW_RADIUS: 60, SUNRAYS_WEIGHT: 0.8, BG_BLUR: 40, BLOOM_THRESHOLD: 0.5,
        PARTICLES: true, PARTICLE_STYLE: 'Bubbles', PARTICLE_AMOUNT: 'High', PARTICLE_SIZE: 15, PARTICLE_GLOW: 60,
        PARTICLE_SPEED: 30, PARTICLE_DRAG: 60, PARTICLE_FADE: 15, PARTICLE_TURBULENCE: 20,
        SPLASHES: true,
    },
    // A slowly turning kaleidoscope: every stroke becomes an eight-fold mandala that drifts through the palettes
    'Mandala': {
        PALETTE: 'Candy', BACKGROUND: 'Midnight',
        KALEIDOSCOPE: true, KALEIDO_SEGMENTS: 8, SWIRL: 25, CURL: 20, VELOCITY_DISSIPATION: 0.35,
        DENSITY_DISSIPATION: fadeRate(2.44), TRAILS: true, SPLAT_RADIUS: 0.2,
        AUTO_TRANSITION: true, TRANSITION_TIME: 15, GLOW_INTENSITY: 25,
        MOTION: true, MOTION_STYLE: 'Fluid', MOTION_INTENSITY: 40,
        SPLASHES: true,
    },
    // Crackling plasma: icy arcs in heavy turbulence, sparks fly off the fast parts, the screen trembles
    'Storm Cell': {
        PALETTE: 'Ice', BACKGROUND: 'Charcoal',
        SIM_MODE: 'Plasma', TURBULENCE: 70, CURL: 50, VELOCITY_DISSIPATION: 0.3,
        BLOOM_INTENSITY: 1.1, BLOOM_THRESHOLD: 0.45, CONTRAST: 62, FRINGE: true, CHROMATIC_ABERRATION: 20,
        FLARE: true, FLARE_STYLE: 'Sharp', SHAKE: true, SHAKE_STYLE: 'Subtle', SHAKE_BURST: true,
        PARTICLES: true, PARTICLE_STYLE: 'Sparks', PARTICLE_AMOUNT: 'High', PARTICLE_COLOR_MODE: 'Velocity-Based',
        PARTICLE_SPEED: 70, PARTICLE_LENGTH: 60, PARTICLE_FADE: 50, PARTICLE_SIZE: 12,
    },
    // Chunky pixels, neon colors sweeping through the rainbow, bursts of color that wrap around the screen
    'Pixel Arcade': {
        PALETTE: 'Neon', BACKGROUND: 'Black',
        PIXELS: true, PIXEL_MODE: '8×', SHADING: false, SUNRAYS: false, BLOOM_INTENSITY: 0.6,
        RAINBOW: true, RAINBOW_SPEED: 0.2, SATURATION: 65, CONTRAST: 65,
        MIRROR_MODE: 'Horizontal', INJECTION: 'Burst', CURL: 35, DENSITY_DISSIPATION: fadeRate(1.46),
        EDGE: 'Wrap', AUTOPLAY: true,
    },
    // Pigment bleeding into wet paper: soft, slow, a little grainy, with petals of dust drifting down
    'Watercolor': {
        PALETTE: 'Candy', BACKGROUND: 'Paper',
        BLOOM: false, SUNRAYS: false, SHADING: false, BLUR: 15, SATURATION: 42, CONTRAST: 45, FILTER: true,
        VISCOSITY: 40, CURL: 10, GRAVITY: 10, SPLAT_RADIUS: 0.35, DENSITY_DISSIPATION: fadeRate(2.72), VELOCITY_DISSIPATION: 0.6,
        PARTICLES: true, PARTICLE_STYLE: 'Dust', PARTICLE_AMOUNT: 'Medium', PARTICLE_COLOR_MODE: 'Single Color',
        PARTICLE_COLOR: { r: 255, g: 150, b: 190 }, PARTICLE_SIZE: 25, PARTICLE_SPEED: 20, PARTICLE_DRAG: 70, PARTICLE_FADE: 20, PARTICLE_GLOW: 0,
    },
    // A star tearing itself apart: bursts go off white-hot and cool through orange and red to a violet afterglow
    'Supernova': {
        PALETTE: 'Fire', BACKGROUND: 'Ember',
        SIM_MODE: 'Explosion', CURL: 35, DENSITY_DISSIPATION: fadeRate(2.02), VELOCITY_DISSIPATION: 0.5, EDGE: 'Void',
        AGE_COLORS: true, AGE_COLOR_COUNT: 5, AGE_COLOR_TIME: 70, AGE_COLOR_SHARPNESS: 15,
        AGE_COLOR_1: { r: 255, g: 240, b: 200 }, AGE_COLOR_2: { r: 255, g: 180, b: 40 }, AGE_COLOR_3: { r: 255, g: 60, b: 30 },
        AGE_COLOR_4: { r: 150, g: 30, b: 120 }, AGE_COLOR_5: { r: 40, g: 30, b: 120 },
        BLOOM_INTENSITY: 1.2, BLOOM_THRESHOLD: 0.5, GLOW_INTENSITY: 30, FLARE: true, FLARE_STYLE: 'Cinematic',
        GAMMA: true, GAMMA_MODE: 'Cinematic',
        PARTICLES: true, PARTICLE_STYLE: 'Sparks', PARTICLE_AMOUNT: 'Very High', PARTICLE_COLOR_MODE: 'Temperature-Based',
        PARTICLE_PUSH: 70, PARTICLE_SPEED: 65, PARTICLE_FADE: 45,
    },
    // Chrome: heavy, springy blobs that mirror their surroundings, bend the light and bounce off the edges
    'Mercury': {
        PALETTE: 'Ice', BACKGROUND: 'Charcoal',
        VISCOSITY: 60, CURL: 8, SPLAT_RADIUS: 0.5, ELASTICITY: 35, TRAILS: true, VELOCITY_DISSIPATION: 0.3,
        SHADING: true, SPECULAR: true, SPECULAR_STYLE: 'Sharp', REFLECTION: 70, REFRACTION: 30, DEPTH: 45,
        SATURATION: 25, CONTRAST: 60, BLOOM_THRESHOLD: 0.7,
        EDGE: 'Repel', EDGE_BOUNCE: 40, REPEL_STRENGTH: 60, REPEL_DISTANCE: 12, CORNER: 'Rounded',
    },
    // Fast, springy swirls that drift out from the middle and off the edges, glowing like glass and
    // sweeping slowly through the rainbow; the phone's tilt pours them to one side
    'RGB Swirls': {
        PALETTE: 'Sunset', BACKGROUND: 'Black', BG_BRIGHTNESS: 68, RAINBOW: true, RAINBOW_SPEED: 0.02,
        SPEED: 1.4, INTENSITY: 0.14, DENSITY_DISSIPATION: fadeRate(1.516), VELOCITY_DISSIPATION: 0.21,
        PRESSURE: 0.93, PRESSURE_LEVEL: 'Low', CURL: 38, SPLAT_RADIUS: 0.26,
        VISCOSITY: 25, TURBULENCE: 50, SWIRL: 75, BUOYANCY: 48, ELASTICITY: 81, RANDOMNESS: 23,
        FLOW_DIRECTION: 'Radial Outward', FLOW_SPEED: 21, EDGE: 'Void', EDGE_SOFTNESS: 0,
        GESTURE: 'Swirl', INJECTION: 'Random', RANDOM_INJECTION: true, AUTOPLAY: true, CONTINUOUS_DRAWING: true,
        TOUCH_RADIUS: 100, TOUCH_SENSITIVITY: 100, TOUCH_ATTRACTION: 50, TOUCH_REPULSION: 15, MULTI_TOUCH: 85,
        BLOOM: false, BLOOM_INTENSITY: 0, SUNRAYS: false, GLOW_INTENSITY: 76, GLOW_RADIUS: 100,
        FLARE: true, FLARE_STYLE: 'Cinematic', DEPTH: 51, REFLECTION: 100, REFRACTION: 18, TRANSPARENCY: 49,
        SATURATION: 86, CONTRAST: 67, COLOR_VARIATION: 64,
        PARTICLES: true, PARTICLE_STYLE: 'Dust', PARTICLE_AMOUNT: 'Medium', PARTICLE_INTENSITY: 25, PARTICLE_GLOW: 61,
        PARTICLE_SIZE: 25, PARTICLE_LENGTH: 25, PARTICLE_DENSITY: 50, PARTICLE_SPREAD: 21, PARTICLE_PUSH: 78,
        PARTICLE_TURBULENCE: 51, PARTICLE_FADE: 75,
        TILT: true, TILT_STRENGTH: 100, WAKE_RIPPLE: true,
    },

    // The Classic pack: built only from the original WebGL Fluid Simulation's own settings
    // (fade, drag, pressure, curl, blob size, shading, bloom and sunrays), full-spectrum colors
    // on black, like the original at its best
    // Slow, long-lasting ribbons with a soft glow
    'Classic Silk': {
        PALETTE: 'Classic', DENSITY_DISSIPATION: fadeRate(12), VELOCITY_DISSIPATION: 0.1, PRESSURE: 0.8,
        CURL: 4, SPLAT_RADIUS: 0.14, BLOOM_INTENSITY: 0.5, BLOOM_THRESHOLD: 0.55, SUNRAYS_WEIGHT: 0.6,
    },
    // Hot, thin strokes that burn bright and vanish quickly
    'Classic Neon': {
        PALETTE: 'Classic', DENSITY_DISSIPATION: fadeRate(1.4), VELOCITY_DISSIPATION: 0.3, CURL: 36,
        SPLAT_RADIUS: 0.1, BLOOM_INTENSITY: 1.7, BLOOM_THRESHOLD: 0.2, SUNRAYS: false,
    },
    // Color that stays for most of a minute, flat and matte like ink in water
    'Classic Ink': {
        PALETTE: 'Classic', DENSITY_DISSIPATION: fadeRate(45), VELOCITY_DISSIPATION: 0.8, PRESSURE: 0.6,
        CURL: 18, SPLAT_RADIUS: 0.2, BLOOM: false, SUNRAYS: false, COLORFUL: false,
    },
    // All curl and no drag: every touch keeps churning long after you let go
    'Classic Storm': {
        PALETTE: 'Classic', DENSITY_DISSIPATION: fadeRate(4), VELOCITY_DISSIPATION: 0.04, PRESSURE: 0.9,
        CURL: 50, SPLAT_RADIUS: 0.3, BLOOM_INTENSITY: 0.9, SUNRAYS_WEIGHT: 1.0,
    },
    // Big, soft clouds with strong light shafts and only a faint glow
    'Classic Haze': {
        PALETTE: 'Classic', DENSITY_DISSIPATION: fadeRate(5), VELOCITY_DISSIPATION: 0.5, PRESSURE: 0.8,
        CURL: 26, SPLAT_RADIUS: 0.6, BLOOM_INTENSITY: 0.3, BLOOM_THRESHOLD: 0.4, SUNRAYS_WEIGHT: 1.0,
    },

    // Smoke, water and fire: each built around one element
    // Grey wisps that rise, curl and thin out into the dark
    'Smoke': {
        PALETTE: 'Ice', BACKGROUND: 'Charcoal', BG_BRIGHTNESS: 35,
        AGE_COLORS: true, AGE_COLOR_COUNT: 3, AGE_COLOR_TIME: 60, AGE_COLOR_SHARPNESS: 0,
        AGE_COLOR_1: { r: 235, g: 235, b: 240 }, AGE_COLOR_2: { r: 150, g: 152, b: 162 }, AGE_COLOR_3: { r: 70, g: 72, b: 82 },
        BUOYANCY: 74, TURBULENCE: 25, CURL: 34, VELOCITY_DISSIPATION: 0.35, DENSITY_DISSIPATION: fadeRate(2.6),
        SPLAT_RADIUS: 0.45, CONTINUOUS_DRAWING: true,
        BLOOM_INTENSITY: 0.35, BLOOM_THRESHOLD: 0.6, SUNRAYS_WEIGHT: 0.7, GLOW_INTENSITY: 12, BLUR: 8,
        SPLASHES: true,
    },
    // A still, glassy pond: raindrops ring outward, light catches the ripples
    'Calm Water': {
        PALETTE: 'Ocean', BACKGROUND: 'Deep Ocean',
        SIM_MODE: 'Rain on a Pond', VISCOSITY: 30, CURL: 6, VELOCITY_DISSIPATION: 0.6, DENSITY_DISSIPATION: fadeRate(2.8),
        SPLAT_RADIUS: 0.35, SHADING: true, SPECULAR: true, SPECULAR_STYLE: 'Soft', REFLECTION: 45, REFRACTION: 35,
        DEPTH: 30, TRANSPARENCY: 20, BLOOM_INTENSITY: 0.5, BLOOM_THRESHOLD: 0.55, SUNRAYS_WEIGHT: 0.8,
    },
    // Flames that leap up from your finger, burning white-hot to orange, red and smoke, throwing sparks
    'Wildfire': {
        PALETTE: 'Fire', BACKGROUND: 'Ember',
        BUOYANCY: 85, TURBULENCE: 40, CURL: 40, VELOCITY_DISSIPATION: 0.5, DENSITY_DISSIPATION: fadeRate(1.2),
        SPLAT_RADIUS: 0.22, INJECTION: 'Fountain', CONTINUOUS_DRAWING: true,
        AGE_COLORS: true, AGE_COLOR_COUNT: 4, AGE_COLOR_TIME: 35, AGE_COLOR_SHARPNESS: 10,
        AGE_COLOR_1: { r: 255, g: 245, b: 200 }, AGE_COLOR_2: { r: 255, g: 160, b: 30 }, AGE_COLOR_3: { r: 230, g: 40, b: 20 },
        AGE_COLOR_4: { r: 60, g: 40, b: 40 },
        BLOOM_INTENSITY: 1.3, BLOOM_THRESHOLD: 0.4, GLOW_INTENSITY: 25, FLARE: true, FLARE_STYLE: 'Soft',
        PARTICLES: true, PARTICLE_STYLE: 'Sparks', PARTICLE_AMOUNT: 'High', PARTICLE_COLOR_MODE: 'Temperature-Based',
        PARTICLE_SPEED: 60, PARTICLE_FADE: 55, PARTICLE_SIZE: 10, SPLASHES: true,
    },
    // ----- Water -----
    // Rolling swells that travel across the screen, glossy on top with flecks of foam
    'Ocean Waves': {
        PALETTE: 'Ocean', BACKGROUND: 'Deep Ocean', SIM_MODE: 'Waves', VISCOSITY: 15,
        SHADING: true, SPECULAR: true, SPECULAR_STYLE: 'Glossy', REFLECTION: 40, DEPTH: 35, BLOOM_INTENSITY: 0.5,
        PARTICLES: true, PARTICLE_STYLE: 'Dust', PARTICLE_AMOUNT: 'Medium', PARTICLE_COLOR_MODE: 'Single Color',
        PARTICLE_COLOR: { r: 235, g: 250, b: 255 }, PARTICLE_SIZE: 14, PARTICLE_FADE: 40, PARTICLE_GLOW: 20,
    },
    // Color pours off the top and crashes down through a veil of mist
    'Waterfall': {
        PALETTE: 'Ocean', BACKGROUND: 'Deep Ocean', SIM_MODE: 'Waterfall', CURL: 24,
        SPECULAR: true, SPECULAR_STYLE: 'Soft', REFLECTION: 25, MOTION: true, MOTION_STYLE: 'Fluid', MOTION_INTENSITY: 35,
        PARTICLES: true, PARTICLE_STYLE: 'Points', PARTICLE_AMOUNT: 'High', PARTICLE_COLOR_MODE: 'Single Color',
        PARTICLE_COLOR: { r: 220, g: 245, b: 255 }, PARTICLE_SIZE: 10, PARTICLE_FADE: 60, PARTICLE_GLOW: 30,
    },
    // A deep whirlpool that drags everything down into its dark middle
    'Maelstrom': {
        PALETTE: 'Ocean', BACKGROUND: 'Deep Ocean', SIM_MODE: 'Whirlpool', FIELD_STRENGTH: 85, CURL: 30,
        SHADING: true, DEPTH: 45, REFRACTION: 25, SPECULAR: true, SPECULAR_STYLE: 'Glossy', TRAILS: true,
    },
    // Clear turquoise shallows with sunlight dancing on the bottom
    'Lagoon': {
        PALETTE: 'Aurora', BACKGROUND: 'Deep Ocean', BG_BRIGHTNESS: 70,
        AGE_COLORS: true, AGE_COLOR_COUNT: 3, AGE_COLOR_TIME: 55,
        AGE_COLOR_1: { r: 180, g: 255, b: 240 }, AGE_COLOR_2: { r: 40, g: 210, b: 200 }, AGE_COLOR_3: { r: 20, g: 110, b: 170 },
        VISCOSITY: 20, CURL: 14, REFRACTION: 45, TRANSPARENCY: 25, SUNRAYS_WEIGHT: 1.0, BLOOM_INTENSITY: 0.6,
        SPECULAR: true, SPECULAR_STYLE: 'Soft', SPLASHES: true,
    },
    // White vapour that billows up fast and is gone in a moment
    'Steam': {
        PALETTE: 'Ice', BACKGROUND: 'Midnight',
        AGE_COLORS: true, AGE_COLOR_COUNT: 2, AGE_COLOR_TIME: 30,
        AGE_COLOR_1: { r: 255, g: 255, b: 255 }, AGE_COLOR_2: { r: 170, g: 180, b: 195 },
        BUOYANCY: 90, TURBULENCE: 35, CURL: 30, DENSITY_DISSIPATION: fadeRate(1.5), SPLAT_RADIUS: 0.4,
        BLUR: 12, TRANSPARENCY: 30, BLOOM_INTENSITY: 0.3, CONTINUOUS_DRAWING: true,
    },
    // Slow banks of fog that drift sideways and hang in the air
    'Morning Mist': {
        PALETTE: 'Ice', BACKGROUND: 'Midnight', BG_BRIGHTNESS: 65,
        AGE_COLORS: true, AGE_COLOR_COUNT: 2, AGE_COLOR_TIME: 80,
        AGE_COLOR_1: { r: 225, g: 232, b: 245 }, AGE_COLOR_2: { r: 130, g: 145, b: 175 },
        SPLAT_RADIUS: 0.8, CURL: 10, VELOCITY_DISSIPATION: 1.5, DENSITY_DISSIPATION: fadeRate(8),
        FLOW_DIRECTION: 'Right', FLOW_SPEED: 6, EDGE: 'Wrap', BG_BLUR: 60, BLOOM: false, GLOW_INTENSITY: 15, GLOW_RADIUS: 80,
        SPLASHES: true,
    },
    // Thick, icy color that barely moves, glinting and bending the light like glass
    'Frost': {
        PALETTE: 'Ice', BACKGROUND: 'Midnight',
        VISCOSITY: 70, CURL: 5, DENSITY_DISSIPATION: fadeRate(20), VELOCITY_DISSIPATION: 0.8, SPLAT_RADIUS: 0.18,
        SPECULAR: true, SPECULAR_STYLE: 'Sharp', REFRACTION: 40, REFLECTION: 50, SHARPEN: 40, DEPTH: 30,
        BLOOM_INTENSITY: 0.6, BLOOM_THRESHOLD: 0.5,
    },
    // Snowflakes drift down over a cold night sky; stir them into flurries
    'Snowfall': {
        PALETTE: 'Ice', BACKGROUND: 'Midnight',
        FLOW_DIRECTION: 'Down', FLOW_SPEED: 10, EDGE: 'Wrap', CURL: 12, SPLAT_RADIUS: 0.3, DENSITY_DISSIPATION: fadeRate(2),
        BLOOM_INTENSITY: 0.4, SPLASHES: true,
        PARTICLES: true, PARTICLE_STYLE: 'Dust', PARTICLE_AMOUNT: 'Ultra', PARTICLE_MIX: 70, PARTICLE_COLOR_MODE: 'Single Color',
        PARTICLE_COLOR: { r: 255, g: 255, b: 255 }, PARTICLE_SIZE: 28, PARTICLE_SPEED: 15, PARTICLE_DRAG: 80,
        PARTICLE_FADE: 10, PARTICLE_GLOW: 40, PARTICLE_TURBULENCE: 30,
    },
    // Driving rain in streaks, pouring off the bottom of the screen; shake for thunder
    'Monsoon': {
        PALETTE: 'Ocean', BACKGROUND: 'Charcoal',
        GRAVITY: 60, FLOW_DIRECTION: 'Down', FLOW_SPEED: 50, EDGE: 'Void', CURL: 15, SPLAT_RADIUS: 0.2,
        SHAKE_BURST: true, MOTION: true, MOTION_STYLE: 'Smooth', MOTION_INTENSITY: 30, SATURATION: 35,
        PARTICLES: true, PARTICLE_STYLE: 'Lines', PARTICLE_AMOUNT: 'Very High', PARTICLE_COLOR_MODE: 'Single Color',
        PARTICLE_COLOR: { r: 190, g: 215, b: 240 }, PARTICLE_SPEED: 85, PARTICLE_LENGTH: 80, PARTICLE_SIZE: 8, PARTICLE_FADE: 50,
    },
    // Every touch lights up glowing plankton that fades back into the dark sea
    'Bioluminescent Tide': {
        PALETTE: 'Aurora', BACKGROUND: 'Deep Ocean', BG_BRIGHTNESS: 30,
        AGE_COLORS: true, AGE_COLOR_COUNT: 3, AGE_COLOR_TIME: 45, AGE_COLOR_SHARPNESS: 5,
        AGE_COLOR_1: { r: 180, g: 255, b: 255 }, AGE_COLOR_2: { r: 0, g: 200, b: 255 }, AGE_COLOR_3: { r: 10, g: 40, b: 140 },
        VISCOSITY: 20, CURL: 15, GLOW_INTENSITY: 40, GLOW_RADIUS: 60, BLOOM_INTENSITY: 1.1, BLOOM_THRESHOLD: 0.35,
        PARTICLES: true, PARTICLE_STYLE: 'Glow', PARTICLE_AMOUNT: 'High', PARTICLE_COLOR_MODE: 'Single Color',
        PARTICLE_COLOR: { r: 120, g: 255, b: 255 }, PARTICLE_SPREAD: 30, PARTICLE_FADE: 45, PARTICLE_GLOW: 70,
    },

    // ----- Fire -----
    // Thick molten rock oozing downhill, cooling from yellow through red to a black crust
    'Lava Flow': {
        PALETTE: 'Fire', BACKGROUND: 'Ember',
        VISCOSITY: 80, GRAVITY: 25, CURL: 5, SPLAT_RADIUS: 0.35, DENSITY_DISSIPATION: fadeRate(25), VELOCITY_DISSIPATION: 0.4,
        AGE_COLORS: true, AGE_COLOR_COUNT: 4, AGE_COLOR_TIME: 80, AGE_COLOR_SHARPNESS: 10,
        AGE_COLOR_1: { r: 255, g: 235, b: 120 }, AGE_COLOR_2: { r: 255, g: 120, b: 20 }, AGE_COLOR_3: { r: 170, g: 20, b: 10 },
        AGE_COLOR_4: { r: 35, g: 20, b: 18 },
        SHADING: true, DEPTH: 50, SPECULAR: true, SPECULAR_STYLE: 'Soft', GLOW_INTENSITY: 30, BLOOM_INTENSITY: 1.0,
    },
    // Glowing embers drift up from a dying fire and wink out
    'Embers': {
        PALETTE: 'Fire', BACKGROUND: 'Ember', SIM_MODE: 'Fireflies', BUOYANCY: 70,
        BLOOM_INTENSITY: 1.2, BLOOM_THRESHOLD: 0.4, GLOW_INTENSITY: 20,
        PARTICLES: true, PARTICLE_STYLE: 'Sparks', PARTICLE_AMOUNT: 'High', PARTICLE_COLOR_MODE: 'Temperature-Based',
        PARTICLE_SPEED: 30, PARTICLE_SIZE: 12, PARTICLE_FADE: 35, PARTICLE_TURBULENCE: 40,
    },
    // A single quiet flame that flickers wherever you hold your finger
    'Candlelight': {
        PALETTE: 'Gold', BACKGROUND: 'Black',
        INJECTION: 'Fountain', CONTINUOUS_DRAWING: true, SPLAT_RADIUS: 0.08, BUOYANCY: 80, TURBULENCE: 10, CURL: 10,
        DENSITY_DISSIPATION: fadeRate(0.8), VELOCITY_DISSIPATION: 0.6,
        AGE_COLORS: true, AGE_COLOR_COUNT: 3, AGE_COLOR_TIME: 25,
        AGE_COLOR_1: { r: 255, g: 250, b: 225 }, AGE_COLOR_2: { r: 255, g: 200, b: 60 }, AGE_COLOR_3: { r: 255, g: 100, b: 20 },
        GLOW_INTENSITY: 35, GLOW_RADIUS: 70, FLARE: true, FLARE_STYLE: 'Soft', BLOOM_INTENSITY: 1.0,
    },
    // Fire bursts from the ground, arcs high and rains down as ash, with the screen rumbling
    'Volcano': {
        PALETTE: 'Fire', BACKGROUND: 'Ember', SIM_MODE: 'Fountain', CURL: 25,
        AGE_COLORS: true, AGE_COLOR_COUNT: 4, AGE_COLOR_TIME: 55,
        AGE_COLOR_1: { r: 255, g: 240, b: 150 }, AGE_COLOR_2: { r: 255, g: 110, b: 20 }, AGE_COLOR_3: { r: 160, g: 30, b: 20 },
        AGE_COLOR_4: { r: 60, g: 55, b: 55 },
        BLOOM_INTENSITY: 1.2, GLOW_INTENSITY: 20, SHAKE: true, SHAKE_STYLE: 'Subtle',
        PARTICLES: true, PARTICLE_STYLE: 'Sparks', PARTICLE_AMOUNT: 'High', PARTICLE_COLOR_MODE: 'Temperature-Based',
        PARTICLE_PUSH: 65, PARTICLE_SPEED: 70, PARTICLE_FADE: 40,
    },
    // The churning surface of a star, throwing loops of fire into space
    'Sunspot': {
        PALETTE: 'Gold', BACKGROUND: 'Black', SIM_MODE: 'Solar Flare', TURBULENCE: 30,
        BLOOM_INTENSITY: 1.4, BLOOM_THRESHOLD: 0.35, FLARE: true, FLARE_STYLE: 'Cinematic', GLOW_INTENSITY: 25,
        GAMMA: true, GAMMA_MODE: 'Cinematic',
    },
    // A gas flame burning white at the core and blue-violet at the tips
    'Blue Flame': {
        PALETTE: 'Ice', BACKGROUND: 'Black',
        BUOYANCY: 85, TURBULENCE: 30, CURL: 35, VELOCITY_DISSIPATION: 0.5, DENSITY_DISSIPATION: fadeRate(1),
        SPLAT_RADIUS: 0.18, INJECTION: 'Fountain', CONTINUOUS_DRAWING: true,
        AGE_COLORS: true, AGE_COLOR_COUNT: 4, AGE_COLOR_TIME: 30, AGE_COLOR_SHARPNESS: 10,
        AGE_COLOR_1: { r: 240, g: 250, b: 255 }, AGE_COLOR_2: { r: 80, g: 200, b: 255 }, AGE_COLOR_3: { r: 40, g: 80, b: 255 },
        AGE_COLOR_4: { r: 110, g: 40, b: 200 },
        BLOOM_INTENSITY: 1.3, BLOOM_THRESHOLD: 0.4, GLOW_INTENSITY: 25,
    },

    // ----- Air and sky -----
    // Curtains of green and violet light rippling over a starry night
    'Northern Sky': {
        PALETTE: 'Aurora', BACKGROUND: 'Midnight', SIM_MODE: 'Northern Lights',
        GLOW_INTENSITY: 30, GLOW_RADIUS: 70, BLOOM_INTENSITY: 0.9, MOTION: true, MOTION_STYLE: 'Smooth', MOTION_INTENSITY: 30,
        PARTICLES: true, PARTICLE_STYLE: 'Points', PARTICLE_AMOUNT: 'Medium', PARTICLE_MIX: 40, PARTICLE_COLOR_MODE: 'Single Color',
        PARTICLE_COLOR: { r: 255, g: 255, b: 255 }, PARTICLE_SIZE: 8, PARTICLE_SPEED: 5, PARTICLE_FADE: 5, PARTICLE_GLOW: 50,
    },
    // A dusty funnel that spins up from the ground, flinging grit as it goes
    'Twister': {
        PALETTE: 'Gold', BACKGROUND: 'Charcoal', SIM_MODE: 'Tornado', CURL: 50,
        AGE_COLORS: true, AGE_COLOR_COUNT: 3, AGE_COLOR_TIME: 60,
        AGE_COLOR_1: { r: 225, g: 205, b: 170 }, AGE_COLOR_2: { r: 150, g: 125, b: 95 }, AGE_COLOR_3: { r: 80, g: 70, b: 65 },
        SHAKE: true, SHAKE_STYLE: 'Subtle', BLOOM: false,
        PARTICLES: true, PARTICLE_STYLE: 'Dust', PARTICLE_AMOUNT: 'Very High', PARTICLE_COLOR_MODE: 'Single Color',
        PARTICLE_COLOR: { r: 200, g: 175, b: 135 }, PARTICLE_SPEED: 60, PARTICLE_TURBULENCE: 50,
    },
    // Crackling arcs of electricity jumping between two poles
    'Electric Arc': {
        PALETTE: 'Ice', BACKGROUND: 'Black', SIM_MODE: 'Magnetic', TURBULENCE: 35,
        NEON: true, BLOOM_INTENSITY: 1.5, BLOOM_THRESHOLD: 0.3, CHROMATIC_ABERRATION: 25, FLARE: true, FLARE_STYLE: 'Sharp',
        SHAKE_BURST: true,
        PARTICLES: true, PARTICLE_STYLE: 'Sparks', PARTICLE_AMOUNT: 'High', PARTICLE_COLOR_MODE: 'Velocity-Based',
        PARTICLE_SPEED: 80, PARTICLE_LENGTH: 70, PARTICLE_FADE: 60,
    },
    // Fluffy white clouds building and drifting across a blue sky
    'Cumulus': {
        PALETTE: 'Ice', BACKGROUND: 'Custom', BACK_COLOR: { r: 70, g: 140, b: 220 },
        AGE_COLORS: true, AGE_COLOR_COUNT: 2, AGE_COLOR_TIME: 90,
        AGE_COLOR_1: { r: 255, g: 255, b: 255 }, AGE_COLOR_2: { r: 200, g: 210, b: 225 },
        SPLAT_RADIUS: 0.7, BUOYANCY: 58, CURL: 20, DENSITY_DISSIPATION: fadeRate(10), VELOCITY_DISSIPATION: 1.0,
        FLOW_DIRECTION: 'Right', FLOW_SPEED: 5, EDGE: 'Wrap',
        BLOOM: false, SUNRAYS: false, SHADING: true, DEPTH: 30, SPLASHES: true,
    },
    // Walls of sand blown sideways by a hot desert wind
    'Sandstorm': {
        PALETTE: 'Gold', BACKGROUND: 'Custom', BACK_COLOR: { r: 45, g: 28, b: 12 },
        AGE_COLORS: true, AGE_COLOR_COUNT: 3, AGE_COLOR_TIME: 50,
        AGE_COLOR_1: { r: 240, g: 200, b: 140 }, AGE_COLOR_2: { r: 200, g: 140, b: 70 }, AGE_COLOR_3: { r: 120, g: 70, b: 35 },
        FLOW_DIRECTION: 'Right', FLOW_SPEED: 45, EDGE: 'Wrap', TURBULENCE: 60, CURL: 30, SPLAT_RADIUS: 0.5,
        FILTER: true, BLUR: 5, BLOOM: false, SPLASHES: true,
        PARTICLES: true, PARTICLE_STYLE: 'Dust', PARTICLE_AMOUNT: 'Ultra', PARTICLE_COLOR_MODE: 'Single Color',
        PARTICLE_COLOR: { r: 235, g: 195, b: 130 }, PARTICLE_SIZE: 12, PARTICLE_SPEED: 60, PARTICLE_TURBULENCE: 60,
    },

    // ----- Earth -----
    // A cave of mirrored crystal: every stroke becomes a six-sided gem that catches the light
    'Crystal Cave': {
        PALETTE: 'Galaxy', BACKGROUND: 'Midnight', KALEIDOSCOPE: true, KALEIDO_SEGMENTS: 6,
        CURL: 15, SPLAT_RADIUS: 0.2, SPECULAR: true, SPECULAR_STYLE: 'Sharp', REFRACTION: 50, REFLECTION: 40,
        SHARPEN: 30, SUNRAYS_WEIGHT: 1.0, BLOOM_INTENSITY: 0.9,
    },
    // Bubbling green sludge that glows under ultraviolet light
    'Toxic Waste': {
        PALETTE: 'Forest', BACKGROUND: 'Black', BLACKLIGHT: true, UV_MODE: 'Toxic Green', FLUORESCENCE: 70,
        VISCOSITY: 50, BUOYANCY: 60, CURL: 20, SPLAT_RADIUS: 0.3,
        PARTICLES: true, PARTICLE_STYLE: 'Bubbles', PARTICLE_AMOUNT: 'High', PARTICLE_COLOR_MODE: 'Single Color',
        PARTICLE_COLOR: { r: 140, g: 255, b: 60 }, PARTICLE_SIZE: 18, PARTICLE_SPEED: 25, PARTICLE_GLOW: 60,
    },
    // A rainbow sheen sliding over dark water, the way oil shimmers in a puddle
    'Oil Slick': {
        PALETTE: 'Galaxy', BACKGROUND: 'Black', RAINBOW: true, RAINBOW_SPEED: 0.05,
        VISCOSITY: 45, CURL: 8, DENSITY_DISSIPATION: fadeRate(15), SPLAT_RADIUS: 0.35,
        REFLECTION: 80, SPECULAR: true, SPECULAR_STYLE: 'Glossy', REFRACTION: 20, TRANSPARENCY: 30,
        SATURATION: 70, COLOR_VARIATION: 60, BLOOM_INTENSITY: 0.4,
    },
    // Golden honey: slow, heavy and glossy, sagging down the screen
    'Honey Drip': {
        PALETTE: 'Gold', BACKGROUND: 'Charcoal',
        VISCOSITY: 90, GRAVITY: 30, CURL: 2, DENSITY_DISSIPATION: fadeRate(30), VELOCITY_DISSIPATION: 0.3, SPLAT_RADIUS: 0.3,
        SHADING: true, SPECULAR: true, SPECULAR_STYLE: 'Glossy', DEPTH: 45, REFRACTION: 15, BLOOM_INTENSITY: 0.5,
    },
    // Glowing spores drift through a dark forest floor
    'Forest Spores': {
        PALETTE: 'Forest', BACKGROUND: 'Forest', SIM_MODE: 'Fireflies',
        GLOW_INTENSITY: 25, BG_BLUR: 40, BLOOM_INTENSITY: 1.0,
        PARTICLES: true, PARTICLE_STYLE: 'Dust', PARTICLE_AMOUNT: 'Very High', PARTICLE_COLOR_MODE: 'Single Color',
        PARTICLE_COLOR: { r: 200, g: 255, b: 140 }, PARTICLE_SIZE: 16, PARTICLE_SPEED: 10, PARTICLE_GLOW: 60, PARTICLE_TURBULENCE: 40,
    },

    // ----- Space -----
    // A blazing ring of gas spiralling into a black hole
    'Event Horizon': {
        PALETTE: 'Gold', BACKGROUND: 'Black', SIM_MODE: 'Black Hole',
        BLOOM_INTENSITY: 1.4, BLOOM_THRESHOLD: 0.35, FLARE: true, FLARE_STYLE: 'Radial', CONTRAST: 62, TRAILS: true,
        PARTICLES: true, PARTICLE_STYLE: 'Trails', PARTICLE_AMOUNT: 'High', PARTICLE_COLOR_MODE: 'Temperature-Based',
    },
    // Clouds of glowing gas where new stars are born
    'Star Nursery': {
        PALETTE: 'Galaxy', BACKGROUND: 'Nebula', SIM_MODE: 'Nebula',
        BG_BLUR: 50, GLOW_INTENSITY: 30, GLOW_RADIUS: 70, BLOOM_INTENSITY: 1.0,
        PARTICLES: true, PARTICLE_STYLE: 'Points', PARTICLE_AMOUNT: 'High', PARTICLE_COLOR_MODE: 'Single Color',
        PARTICLE_COLOR: { r: 255, g: 255, b: 255 }, PARTICLE_SIZE: 9, PARTICLE_SPEED: 5, PARTICLE_FADE: 5, PARTICLE_GLOW: 60,
    },
};

// How the built-in presets are grouped in the gallery, in order
const PRESET_GROUPS = [
    { label: 'Originals', names: ['Default', 'Aurora Dream', 'Lava Lamp', 'Neon Party', 'Ink on Paper', 'Starry Galaxy',
        'Molten Gold', 'Abyss', 'Mandala', 'Storm Cell', 'Pixel Arcade', 'Watercolor', 'Supernova', 'Mercury', 'RGB Swirls'] },
    { label: 'Classic', names: ['Classic Silk', 'Classic Neon', 'Classic Ink', 'Classic Storm', 'Classic Haze'] },
    { label: 'Water', names: ['Calm Water', 'Ocean Waves', 'Waterfall', 'Maelstrom', 'Lagoon', 'Steam', 'Morning Mist',
        'Frost', 'Snowfall', 'Monsoon', 'Bioluminescent Tide'] },
    { label: 'Fire', names: ['Wildfire', 'Lava Flow', 'Embers', 'Candlelight', 'Volcano', 'Sunspot', 'Blue Flame'] },
    { label: 'Air and sky', names: ['Smoke', 'Northern Sky', 'Twister', 'Electric Arc', 'Cumulus', 'Sandstorm'] },
    { label: 'Earth', names: ['Crystal Cave', 'Toxic Waste', 'Oil Slick', 'Honey Drip', 'Forest Spores'] },
    { label: 'Space', names: ['Event Horizon', 'Star Nursery'] },
];

const PRESET_SPACES = 10;   // how many presets of your own fit before one has to be replaced

const presetState = {
    user: [],          // [{ name, values }]
    current: 'Default',
};

function loadStoredPresets () {
    try {
        const list = JSON.parse(storeGet('fluidfix.presets') || '[]');
        presetState.user = [];
        if (Array.isArray(list)) {
            list.forEach(p => {
                if (!p || typeof p.name !== 'string' || !p.values || typeof p.values !== 'object') return;
                // Older or tampered entries are cleaned the same way as imports
                presetState.user.push({ name: uniqueName(safeName(p.name)), values: cleanValues(p.values) });
            });
        }
    } catch (e) {
        presetState.user = [];
    }
}

function saveStoredPresets () {
    storeSet('fluidfix.presets', JSON.stringify(presetState.user));
    storeSet('fluidfix.currentPreset', presetState.current);
}

// Preset names end up inside the control panel's HTML, so only plain characters are allowed
function safeName (name, fallback) {
    const clean = String(name == null ? '' : name)
        .replace(/[<>&"'`\\]/g, '')
        // eslint-disable-next-line no-control-regex -- stripping control characters is the point
        .replace(/[\u0000-\u001f\u007f]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 40);
    return clean || fallback || 'Preset';
}

function presetNames () {
    return Object.keys(BUILTIN_PRESETS).concat(presetState.user.map(p => p.name));
}

function isBuiltin (name) {
    return has(BUILTIN_PRESETS, name);
}

function findUserPreset (name) {
    return presetState.user.find(p => p.name === name);
}

function uniqueName (base) {
    const names = new Set(presetNames());
    if (!names.has(base)) return base;
    for (let i = 2; ; i++) {
        const n = base + ' ' + i;
        if (!names.has(n)) return n;
    }
}

function selectPreset (name, apply) {
    presetState.current = name;
    if (apply) {
        const values = isBuiltin(name) ? BUILTIN_PRESETS[name] : (findUserPreset(name) || {}).values;
        applyValues(values || {}, true);
    }
    saveStoredPresets();
    refreshPresetList();
}

// Every way of adding a preset comes through here. It takes a free space while there is one and
// never touches the presets already saved; with every space full it asks which one to give up.
//   entry: { name, values, apply (also switch the app to these values), keepName (the replaced
//   preset keeps its own name), said (toast for a new space), question (what the dialog asks) }
function addPreset (entry) {
    const done = (name, message) => {
        selectPreset(name, !!entry.apply);
        showToast(message);
    };
    if (presetState.user.length < PRESET_SPACES) {
        presetState.user.push({ name: entry.name, values: entry.values });
        done(entry.name, entry.said);
        return;
    }
    openModal({
        title: 'All ' + PRESET_SPACES + ' preset spaces are full',
        text: entry.question,
        stacked: true,
        buttons: presetState.user.map(old => ({
            label: old.name,
            action: () => {
                const was = old.name;
                old.values = entry.values;
                if (!entry.keepName) old.name = entry.name;
                done(old.name, entry.keepName ? 'Saved over ' + was : 'Replaced ' + was + ' with ' + old.name);
            },
        })).concat([{ label: 'Cancel' }]),
    });
}

function presetSave () {
    const name = uniqueName('My preset');
    addPreset({
        name, values: snapshotValues(), keepName: true,
        said: 'Saved as ' + name,
        question: 'Choose a preset to overwrite with the look on screen now.',
    });
}

function presetNew () {
    const name = uniqueName('Preset');
    addPreset({
        name, values: JSON.parse(JSON.stringify(DEFAULT_VALUES)), apply: true,
        said: 'New preset · ' + name,
        question: 'Choose a preset to replace with a new blank one.',
    });
}

function presetClone () {
    const name = uniqueName(safeName(presetState.current + ' copy'));
    addPreset({
        name, values: snapshotValues(),
        said: 'Cloned as ' + name,
        question: 'Choose a preset to replace with the copy.',
    });
}

function presetRename (newName) {
    newName = safeName(newName, '');
    if (!newName || newName === presetState.current) return;
    if (isBuiltin(presetState.current)) {
        showToast('Built-in presets can’t be renamed · duplicate it first');
        return;
    }
    if (presetNames().indexOf(newName) !== -1) {
        showToast('A preset called ' + newName + ' already exists');
        return;
    }
    findUserPreset(presetState.current).name = newName;
    selectPreset(newName, false);
    showToast('Renamed to ' + newName);
}

function presetRenamePrompt () {
    if (isBuiltin(presetState.current)) {
        showToast('Built-in presets can’t be renamed · duplicate it first');
        return;
    }
    openModal({
        title: 'Rename preset',
        input: presetState.current,
        singleLine: true,
        label: 'Preset name',
        buttons: [
            { label: 'Cancel' },
            { label: 'Rename', primary: true, action: presetRename },
        ],
    });
}

function presetDelete () {
    const name = presetState.current;
    if (isBuiltin(name)) {
        showToast('Built-in presets can’t be deleted');
        return;
    }
    openModal({
        title: 'Delete preset?',
        text: '“' + name + '” will be removed from this device. This can’t be undone.',
        buttons: [
            { label: 'Cancel' },
            { label: 'Delete', danger: true, action: () => {
                presetState.user = presetState.user.filter(p => p.name !== name);
                selectPreset('Default', false);
                showToast('Deleted ' + name);
            } },
        ],
    });
}

function presetExport () {
    const name = presetState.current;
    const json = JSON.stringify({ app: 'RIPPL Studio', version: 1, name, values: snapshotValues() }, null, 2);
    const filename = (name.replace(/[^\w\- ]+/g, '').trim() || 'preset') + '.rippl.json';
    const file = () => new Blob([json], { type: 'application/json' });
    const buttons = [{ label: 'Close' }];
    if (platform.canShare())
        buttons.push({ label: 'Share', action: () => {
            platform.shareFile(file(), filename, 'RIPPL Studio preset · ' + name)
                .catch(() => showToast('Couldn’t share the preset · try Copy instead'));
        } });
    if (!platform.isNative)
        buttons.push({ label: 'Download', action: () => downloadText(filename, json) });
    buttons.push({ label: 'Copy', primary: true, action: () => copyText(json) });
    openModal({ title: 'Share preset', text: 'Send this to anyone using RIPPL Studio. They can bring it in with Import.', input: json, readOnly: true, label: 'Preset data', buttons });
}

function presetImport () {
    openModal({
        title: 'Import preset',
        text: 'Paste a preset someone shared with you, or choose a .json file.',
        input: '',
        placeholder: '{ "app": "RIPPL Studio", ... }',
        label: 'Preset data',
        file: true,
        buttons: [
            { label: 'Cancel' },
            { label: 'Import', primary: true, keepOpen: true, action: (text) => importPresetText(text) },
        ],
    });
}

function importPresetText (text) {
    let data;
    try {
        data = JSON.parse(text);
    } catch (e) {
        modalError('That isn’t valid preset text.');
        return;
    }
    const values = cleanValues(data && data.values);
    if (!Object.keys(values).length) {
        modalError('No RIPPL Studio settings found in that text.');
        return;
    }
    const name = uniqueName(safeName(data.name, 'Imported'));
    closeModal();
    addPreset({
        name, values, apply: true,
        said: 'Imported ' + name,
        question: 'Choose a preset to replace with “' + name + '”.',
    });
}

function resetSimulation () {
    selectPreset('Default', true);
    clearFluid();
    showToast('Reset to default');
}

// ---------- Undo / redo (settings) ----------

const settingsHistory = { stack: [], index: -1, lastSeen: null, timer: 0, applying: false };

function recordHistory (dt) {
    settingsHistory.timer += dt;
    if (settingsHistory.timer < 0.3) return;
    settingsHistory.timer = 0;
    const s = JSON.stringify(snapshotValues());
    if (s === settingsHistory.lastSeen) return;
    settingsHistory.lastSeen = s;
    settingsHistory.stack.length = settingsHistory.index + 1;
    settingsHistory.stack.push(s);
    if (settingsHistory.stack.length > 60) settingsHistory.stack.shift();
    settingsHistory.index = settingsHistory.stack.length - 1;
}

// Folds a change the app made by itself into the current undo step instead of adding a new one
function absorbAutomaticChange () {
    if (settingsHistory.index < 0) return;
    const s = JSON.stringify(snapshotValues());
    settingsHistory.stack[settingsHistory.index] = s;
    settingsHistory.lastSeen = s;
}

function undo () {
    if (settingsHistory.index <= 0) { showToast('Nothing to undo'); return; }
    settingsHistory.index--;
    applyValues(JSON.parse(settingsHistory.stack[settingsHistory.index]), false);
    settingsHistory.lastSeen = settingsHistory.stack[settingsHistory.index];   // don't record the undo itself
    showToast('Undo');
}

function redo () {
    if (settingsHistory.index >= settingsHistory.stack.length - 1) { showToast('Nothing to redo'); return; }
    settingsHistory.index++;
    applyValues(JSON.parse(settingsHistory.stack[settingsHistory.index]), false);
    settingsHistory.lastSeen = settingsHistory.stack[settingsHistory.index];
    showToast('Redo');
}

// ---------- Clear fluid, fullscreen, screenshot, wallpaper ----------

function clearFluid () {
    const targets = [dye.read, dye.write, velocity.read, velocity.write, pressure.read, pressure.write,
                     displacement && displacement.read, displacement && displacement.write,
                     historyFBO && historyFBO.read, historyFBO && historyFBO.write,
                     particles.trail && particles.trail.read, particles.trail && particles.trail.write];
    splatQueue.velocity.length = 0;
    splatQueue.dye.length = 0;
    effectQueue.velocity.length = 0;
    effectQueue.dye.length = 0;
    gl.clearColor(0, 0, 0, 0);
    targets.forEach(t => {
        if (!t) return;
        gl.bindFramebuffer(gl.FRAMEBUFFER, t.fbo);
        gl.clear(gl.COLOR_BUFFER_BIT);
    });
    gl.clearColor(0, 0, 0, 1);
}

// iPhone Safari can't make a page fullscreen; a page opened from the Home Screen already is
function canFullscreen () {
    return !!(document.fullscreenEnabled || document.webkitFullscreenEnabled);
}

function showAddToHomeScreen () {
    openModal({
        title: 'Full screen on iPhone',
        text: 'Safari can’t hide its bars for a web page, but RIPPL Studio opens full screen from your Home Screen. In Safari, tap Share, then “Add to Home Screen”, and open RIPPL Studio from its new icon. It works offline too.',
        buttons: [{ label: 'OK', primary: true }],
    });
}

function isFullscreen () {
    return !!(document.fullscreenElement || document.webkitFullscreenElement);
}

function toggleFullscreen () {
    const el = document.documentElement;
    try {
        if (isFullscreen()) {
            (document.exitFullscreen || document.webkitExitFullscreen).call(document);
        } else {
            const req = el.requestFullscreen || el.webkitRequestFullscreen;
            if (!req) throw new Error('unsupported');
            const r = req.call(el);
            if (r && r.catch) r.catch(() => showToast('Fullscreen isn’t available here'));
        }
    } catch (e) {
        showToast('Fullscreen isn’t available here');
    }
}

// ---------- Live wallpaper ----------

// The settings that differ from a fresh start: all a wallpaper needs to rebuild the look
function currentLook () {
    const now = snapshotValues();
    const out = {};
    Object.keys(now).forEach(k => {
        if (!DEFAULT_VALUES || JSON.stringify(now[k]) !== JSON.stringify(DEFAULT_VALUES[k])) out[k] = now[k];
    });
    return out;
}

// A look as text that is safe inside a link: base64url of its JSON, as UTF-8 so any letters survive
function encodeLook (values) {
    const bytes = encodeURIComponent(JSON.stringify(values))
        .replace(/%([0-9A-F]{2})/g, (match, hex) => String.fromCharCode(parseInt(hex, 16)));
    return window.btoa(bytes).split('+').join('-').split('/').join('_').split('=').join('');
}

function decodeLook (text) {
    const bytes = window.atob(text.split('-').join('+').split('_').join('/'));
    const escaped = Array.from(bytes, c => '%' + ('0' + c.charCodeAt(0).toString(16)).slice(-2)).join('');
    return JSON.parse(decodeURIComponent(escaped));
}

// The address of the wallpaper page showing the look on screen now
function wallpaperLink () {
    return window.location.origin + window.location.pathname + '?wallpaper=1#look=' + encodeLook(currentLook());
}

function useAsWallpaper () {
    if (platform.isNative) {
        storeSet(WALLPAPER_LOOK_KEY, JSON.stringify(currentLook()));
        platform.setLiveWallpaper().then(
            () => showToast('Choose “Set wallpaper” to finish'),
            () => openModal({
                title: 'Live wallpaper didn’t open',
                text: 'This phone didn’t open its live wallpaper screen. Look for RIPPL Studio under ' +
                      'Wallpaper in the phone’s settings; it will show the look you just chose.',
            })
        );
        return;
    }
    const link = wallpaperLink();
    openModal({
        title: 'Live desktop background',
        text: 'A web page can’t change your desktop by itself. Copy this link into a wallpaper app that ' +
              'shows web pages, such as Lively Wallpaper on Windows or Plash on a Mac, and this look ' +
              'becomes your moving background.',
        input: link,
        readOnly: true,
        label: 'Wallpaper link',
        buttons: [
            { label: 'Close' },
            { label: 'Preview', action: () => window.open(link, '_blank', 'noopener') },
            { label: 'Copy link', primary: true, action: () => copyText(link) },
        ],
    });
}

// On the wallpaper page: which look is showing, and whether the wallpaper is on screen
const wallpaperPage = { applied: null, hidden: false, stopped: false };

// The look in the link if there is one (desktop), otherwise the one the app saved (Android)
function wallpaperLookText () {
    const inLink = /[#&]look=([^&]*)/.exec(window.location.hash);
    if (inLink) {
        try { return JSON.stringify(decodeLook(inLink[1])); } catch (e) { return '{}'; }
    }
    return storeGet(WALLPAPER_LOOK_KEY) || '{}';
}

function applyWallpaperLook () {
    const text = wallpaperLookText();
    if (text === wallpaperPage.applied) return;
    wallpaperPage.applied = text;
    let values = {};
    try { values = JSON.parse(text); } catch (e) { /* damaged: show the default look */ }
    applyValues(values, true);
    // Nobody is there to stir it, so it has to keep itself moving
    config.PAUSED = false;
    config.SPLASHES = true;
}

if (WALLPAPER_MODE) {
    document.body.classList.add('wallpaper-mode');
    window.addEventListener('storage', e => { if (e.key === WALLPAPER_LOOK_KEY) applyWallpaperLook(); });
    // Called by the Android wallpaper service as the home screen comes and goes
    window.RipplWallpaper = {
        setVisible (visible) {
            wallpaperPage.hidden = !visible;
            if (!visible) { closeSound(); return; }
            applyWallpaperLook();
            wakeRipple();
            if (wallpaperPage.stopped) {
                wallpaperPage.stopped = false;
                lastUpdateTime = null;
                perf.prevDrawn = null;
                requestAnimationFrame(update);
            }
        },
    };
}

const wallpaper = { timer: 2 };

function updateWallpaper (dt) {
    if (!config.SPLASHES || config.PAUSED) return;
    wallpaper.timer -= dt;
    if (wallpaper.timer <= 0) {
        wallpaper.timer = 1.2 + Math.random() * 2.3;
        splatStack.push(1 + Math.floor(Math.random() * 3));
    }
}

document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    if (config.WALLPAPER_CLEAR && dye) {
        clearFluid();
        splatStack.push(4 + Math.floor(Math.random() * 4));
    }
    wakeRipple();
});

function copyText (text) {
    const done = () => showToast('Copied');
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, () => fallbackCopy(text));
    } else {
        fallbackCopy(text);
    }
}

function fallbackCopy (text) {
    const ta = document.getElementById('modal-input');
    if (ta) {
        ta.focus();
        ta.select();
        try { document.execCommand('copy'); showToast('Copied'); return; } catch (e) { /* fall through */ }
    }
    showToast('Select the text and copy it');
}

function downloadText (filename, text) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    // Give the browser time to start the download before releasing the file
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
}

// ---------- Modal ----------

let modalButtons = [];
const PRESET_FILE_MAX = 1024 * 1024;
let modalReturnFocus = null;
let modalSingleLine = false;

function openModal (opts) {
    const m = document.getElementById('modal');
    if (!m) return;
    document.getElementById('modal-title').textContent = opts.title || '';
    document.getElementById('modal-text').textContent = opts.text || '';
    document.getElementById('modal-error').textContent = '';
    const input = document.getElementById('modal-input');
    input.hidden = opts.input == null;
    input.value = opts.input || '';
    input.readOnly = !!opts.readOnly;
    input.placeholder = opts.placeholder || '';
    input.classList.toggle('single', !!opts.singleLine);
    input.rows = opts.singleLine ? 1 : 5;
    input.setAttribute('aria-label', opts.label || opts.title || 'Text');
    modalSingleLine = !!opts.singleLine;
    const file = document.getElementById('modal-file');
    file.hidden = !opts.file;
    file.value = '';
    const actions = document.getElementById('modal-actions');
    actions.innerHTML = '';
    actions.classList.toggle('stacked', !!opts.stacked);   // a list of choices, one per line
    modalButtons = opts.buttons || [{ label: 'OK', primary: true }];
    modalButtons.forEach(b => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = b.label;
        btn.className = 'modal-btn' + (b.primary ? ' primary' : '') + (b.danger ? ' danger' : '');
        btn.addEventListener('click', () => {
            const value = input.value;
            if (!b.keepOpen) closeModal();
            if (b.action) b.action(value);
        });
        actions.appendChild(btn);
    });
    if (m.hidden) modalReturnFocus = document.activeElement;
    m.hidden = false;
    setTimeout(() => {
        if (!input.hidden && !input.readOnly) input.focus();
        else { const p = actions.querySelector('.primary') || actions.lastChild; if (p) p.focus(); }
    }, 30);
}

function closeModal () {
    const m = document.getElementById('modal');
    if (!m || m.hidden) return;
    m.hidden = true;
    if (modalReturnFocus && modalReturnFocus.focus) {
        try { modalReturnFocus.focus(); } catch (e) { /* element is gone */ }
    }
    modalReturnFocus = null;
}

function modalError (text) {
    document.getElementById('modal-error').textContent = text;
}

function modalOpen () {
    const m = document.getElementById('modal');
    return !!(m && !m.hidden);
}

(function setupModal () {
    const m = document.getElementById('modal');
    if (!m || !m.addEventListener) return;
    m.addEventListener('click', e => { if (e.target === m) closeModal(); });
    document.addEventListener('keydown', e => {
        if (!modalOpen()) return;
        if (e.key === 'Escape') {
            closeModal();
            return;
        }
        if (e.key === 'Enter' && modalSingleLine && e.target && e.target.id === 'modal-input') {
            // A one-line field: Enter confirms instead of adding a new line
            e.preventDefault();
            const primary = m.querySelector('.modal-btn.primary');
            if (primary) primary.click();
            return;
        }
        if (e.key === 'Tab') {
            // Keep keyboard focus inside the dialog
            const items = Array.from(m.querySelectorAll('textarea:not([hidden]), input:not([hidden]), button'))
                .filter(el => !el.hidden && !el.disabled);
            if (!items.length) return;
            const first = items[0], last = items[items.length - 1];
            if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
            else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        }
    });
    const file = document.getElementById('modal-file');
    file.addEventListener('change', () => {
        const f = file.files && file.files[0];
        if (!f) return;
        // A preset is a few kilobytes; anything far bigger isn't one and would only stall the page
        if (f.size > PRESET_FILE_MAX) {
            modalError('That file is too big to be a RIPPL Studio preset.');
            file.value = '';
            return;
        }
        modalError('');
        const reader = new FileReader();
        reader.onload = () => { document.getElementById('modal-input').value = String(reader.result || ''); };
        reader.readAsText(f);
    });
})();

// ---------- Text ----------

const TEXT_MODES = ['Paint', 'Obstacle'];
const TEXT_FONTS = {
    'Sans':        'system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    'Serif':       'Georgia, "Times New Roman", Times, serif',
    'Mono':        '"SFMono-Regular", Menlo, Consolas, "Courier New", monospace',
    'Rounded':     '"Arial Rounded MT Bold", "Nunito", "Varela Round", system-ui, sans-serif',
    'Impact':      'Impact, "Arial Black", "Helvetica Neue", sans-serif',
    'Handwriting': '"Segoe Script", "Brush Script MT", "Comic Sans MS", cursive',
};

const textState = {
    canvas: null,
    ctx: null,
    texture: null,
    dirty: true,
    key: '',
};

function textSettingsKey () {
    return JSON.stringify([config.TEXT_CONTENT, config.TEXT_FONT, config.TEXT_SIZE, config.TEXT_COLOR, config.TEXT_OUTLINE,
        config.TEXT_OUTLINE_THICKNESS, config.TEXT_GLOW, config.TEXT_GLOW_INTENSITY, config.TEXT_X, config.TEXT_Y,
        config.TEXT_ROTATION, canvas.width, canvas.height]);
}

function editText () {
    openModal({
        title: 'Edit text',
        text: 'New lines start a new row of text.',
        input: config.TEXT_CONTENT,
        placeholder: 'Type something',
        buttons: [
            { label: 'Cancel' },
            { label: 'Done', primary: true, action: (v) => {
                config.TEXT_CONTENT = String(v).slice(0, 200);
                if (!config.TEXT) config.TEXT = true;
                textState.dirty = true;
                refreshGUI();
            } },
        ],
    });
}

function drawTextCanvas () {
    const scale = Math.min(1, 1024 / Math.max(canvas.width, canvas.height));
    const W = Math.max(2, Math.round(canvas.width * scale));
    const H = Math.max(2, Math.round(canvas.height * scale));
    if (!textState.canvas) {
        textState.canvas = document.createElement('canvas');
        textState.ctx = textState.canvas.getContext('2d');
    }
    const cv = textState.canvas, ctx = textState.ctx;
    if (!ctx) return false;
    cv.width = W;
    cv.height = H;
    ctx.clearRect(0, 0, W, H);

    const lines = String(config.TEXT_CONTENT || '').split('\n');
    const family = TEXT_FONTS[config.TEXT_FONT] || TEXT_FONTS['Sans'];
    let size = (0.04 + 0.36 * config.TEXT_SIZE / 100) * Math.min(W, H);
    ctx.font = '700 ' + size + 'px ' + family;
    // Shrink to fit the screen width
    const widest = Math.max(1, ...lines.map(l => ctx.measureText(l).width));
    if (widest > W * 0.92) size *= W * 0.92 / widest;
    ctx.font = '700 ' + size + 'px ' + family;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const c = config.TEXT_COLOR;
    const fill = 'rgb(' + c.r + ',' + c.g + ',' + c.b + ')';
    const light = (0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b) / 255 > 0.75;
    const lineH = size * 1.15;

    ctx.save();
    ctx.translate(config.TEXT_X / 100 * W, (1 - config.TEXT_Y / 100) * H);
    ctx.rotate((config.TEXT_ROTATION - 50) / 50 * Math.PI);
    const drawLines = fn => lines.forEach((l, i) => fn(l, 0, (i - (lines.length - 1) / 2) * lineH));

    if (config.TEXT_GLOW && config.TEXT_GLOW_INTENSITY > 0) {
        ctx.shadowColor = fill;
        ctx.shadowBlur = size * (0.1 + 0.6 * config.TEXT_GLOW_INTENSITY / 100);
        ctx.fillStyle = fill;
        const passes = 1 + Math.round(config.TEXT_GLOW_INTENSITY / 40);
        for (let i = 0; i < passes; i++) drawLines((l, x, y) => ctx.fillText(l, x, y));
        ctx.shadowBlur = 0;
        ctx.shadowColor = 'transparent';
    }
    if (config.TEXT_OUTLINE && config.TEXT_OUTLINE_THICKNESS > 0) {
        ctx.lineJoin = 'round';
        ctx.lineWidth = 1 + size * 0.16 * config.TEXT_OUTLINE_THICKNESS / 100;
        ctx.strokeStyle = light ? '#111318' : '#ffffff';
        drawLines((l, x, y) => ctx.strokeText(l, x, y));
    }
    ctx.fillStyle = fill;
    drawLines((l, x, y) => ctx.fillText(l, x, y));
    ctx.restore();
    return true;
}

function updateTextTexture () {
    if (!config.TEXT) return false;
    const key = textSettingsKey();
    if (!textState.dirty && key === textState.key && textState.texture) return true;
    textState.key = key;
    textState.dirty = false;
    if (!drawTextCanvas()) return false;
    if (!textState.texture) {
        const tex = gl.createTexture();
        textState.texture = {
            texture: tex,
            attach (id) {
                gl.activeTexture(gl.TEXTURE0 + id);
                gl.bindTexture(gl.TEXTURE_2D, tex);
                return id;
            }
        };
    }
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, textState.texture.texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, textState.canvas);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    return true;
}

function textActive () {
    return config.TEXT && String(config.TEXT_CONTENT || '').trim().length > 0 && textState.texture;
}

// mode 0: block velocity, 1: block color, 2: paint color
function applyText (target, mode, amount, texture) {
    const u = textApplyProgram.uniforms;
    textApplyProgram.bind();
    gl.uniform1i(u.uTarget, target.read.attach(0));
    gl.uniform1i(u.uText, (texture || textState.texture).attach(1));
    gl.uniform1f(u.mode, mode);
    gl.uniform1f(u.amount, amount);
    blit(target.write);
    target.swap();
}

function textVelocityPass () {
    if (!textActive() || config.TEXT_MODE !== 'Obstacle') return;
    applyText(velocity, 0, 1);
}

function textDyePass (dt) {
    if (!textActive()) return;
    if (config.TEXT_MODE === 'Obstacle') applyText(dye, 1, 1);
    else applyText(dye, 2, 1.2 * dt * config.TEXT_OPACITY / 100);
}

function drawTextOverlay (target) {
    if (!textActive() || config.TEXT_MODE !== 'Obstacle' || config.TEXT_OPACITY <= 0) return;
    textOverlayProgram.bind();
    gl.uniform1i(textOverlayProgram.uniforms.uText, textState.texture.attach(0));
    gl.uniform1f(textOverlayProgram.uniforms.opacity, config.TEXT_OPACITY / 100);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    blit(target);
}

// ---------- Typing into the fluid ----------

// Each key pressed splashes its letter into the fluid, typewriter style. A hidden text box
// brings up the keyboard on phones; on a computer the keys go straight in.
const TYPE_SIZE = 0.13;           // letter height, as a share of the shorter side of the screen
const TYPE_IDLE_NEW_LINE = 6000;  // after a pause this long the next letter starts a new line
const typing = {
    on: false, input: null, bar: null, value: '', composing: false,
    x: 0, y: 0, advances: [], last: 0, pending: [],
    canvas: null, ctx: null, texture: null,
};

function typingDims () {
    const scale = Math.min(1, 768 / Math.max(canvas.width, canvas.height, 1));
    return { W: Math.max(2, Math.round(canvas.width * scale)), H: Math.max(2, Math.round(canvas.height * scale)) };
}

function typingFont (px) {
    return '800 ' + px + 'px ' + (TEXT_FONTS[config.TEXT_FONT] || TEXT_FONTS['Sans']);
}

function typingContext () {
    if (!typing.canvas) {
        typing.canvas = document.createElement('canvas');
        typing.ctx = typing.canvas.getContext('2d');
    }
    return typing.ctx;
}

// Letter height in canvas pixels, and the line layout in shares of the screen
function typingLayout () {
    const { W, H } = typingDims();
    const px = Math.max(8, TYPE_SIZE * Math.min(W, H));
    const lineH = px * 1.25 / H;
    const top = 0.18 + px * 0.5 / H;
    // Where the on-screen keyboard covers the page without resizing it, stay above the keyboard
    const vv = window.visualViewport;
    const shown = vv && window.innerHeight > 0 ? Math.min(1, vv.height / window.innerHeight) : 1;
    return { W, H, px, lineH, left: 0.07, right: 0.93, top, bottom: Math.max(top, Math.min(0.9, shown - 0.08)) };
}

function newTypingLine (first) {
    const L = typingLayout();
    typing.x = L.left;
    typing.y = first ? L.top : typing.y + L.lineH;
    if (typing.y > L.bottom) typing.y = L.top;
    typing.advances = [];
}

function typeChar (ch) {
    if (!ch) return;
    const now = performance.now();
    if (typing.last && now - typing.last > TYPE_IDLE_NEW_LINE) newTypingLine(false);
    typing.last = now;
    if (ch === '\n' || ch === '\r') { newTypingLine(false); return; }
    const L = typingLayout();
    const ctx = typingContext();
    let width = L.px * 0.33;
    if (ctx) {
        ctx.font = typingFont(L.px);
        const measured = ctx.measureText(ch).width;
        if (measured > 0) width = measured;
    }
    const advance = (width + L.px * 0.04) / L.W;
    if (/\s/.test(ch)) {
        typing.x += advance;
        typing.advances.push(advance);
        if (typing.x > L.right) newTypingLine(false);
        return;
    }
    if (typing.x + width / L.W > L.right && typing.x > L.left) newTypingLine(false);
    const base = generateColor();
    const peak = Math.max(base.r, base.g, base.b, 1e-4);
    typing.pending.push({ ch, x: typing.x, y: typing.y, w: width / L.W, color: { r: base.r / peak, g: base.g / peak, b: base.b / peak } });
    typing.x += advance;
    typing.advances.push(advance);
    if (typing.pending.length > 64) typing.pending.shift();
}

function typeBackspace () {
    const L = typingLayout();
    if (typing.advances.length) typing.x = Math.max(L.left, typing.x - typing.advances.pop());
}

// Draws this frame's letters and pours them into the fluid, with a soft puff of motion
function flushTyping () {
    if (!typing.pending.length || !dye || !velocity) return;
    const letters = typing.pending.splice(0);
    const ctx = typingContext();
    if (!ctx) return;
    const L = typingLayout();
    const cv = typing.canvas;
    if (cv.width !== L.W || cv.height !== L.H) { cv.width = L.W; cv.height = L.H; }
    ctx.clearRect(0, 0, L.W, L.H);
    ctx.font = typingFont(L.px);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    letters.forEach(l => {
        const fill = 'rgb(' + Math.round(l.color.r * 255) + ',' + Math.round(l.color.g * 255) + ',' + Math.round(l.color.b * 255) + ')';
        ctx.fillStyle = fill;
        ctx.shadowColor = fill;
        ctx.shadowBlur = L.px * 0.12;
        ctx.fillText(l.ch, l.x * L.W, l.y * L.H);
    });
    ctx.shadowBlur = 0;
    if (!typing.texture) {
        const tex = gl.createTexture();
        typing.texture = {
            texture: tex,
            attach (id) {
                gl.activeTexture(gl.TEXTURE0 + id);
                gl.bindTexture(gl.TEXTURE_2D, tex);
                return id;
            },
        };
    }
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, typing.texture.texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.disable(gl.BLEND);
    applyText(dye, 2, 0.9, typing.texture);
    letters.forEach(l => {
        const cx = l.x + l.w / 2, cy = 1 - l.y;
        for (let k = 0; k < 6; k++) {
            const a = Math.PI * 2 * k / 6 + Math.random() * 0.5;
            splatVelocity(cx + Math.cos(a) * 0.015, cy + Math.sin(a) * 0.015, Math.cos(a) * 180, Math.sin(a) * 180 + 60, 0.35);
        }
    });
}

function onTypingInput () {
    if (!typing.on) return;
    const next = typing.input.value;
    const prev = typing.value;
    let same = 0;
    while (same < prev.length && same < next.length && prev[same] === next[same]) same++;
    for (let i = same; i < prev.length; i++) typeBackspace();
    for (const ch of next.slice(same)) typeChar(ch);
    typing.value = next;
    // Keep the box short, but never empty it in the middle of a word the keyboard is still composing
    if (!typing.composing && next.length > 24) {
        typing.input.value = '';
        typing.value = '';
    }
}

function ensureTypingInput () {
    if (typing.input) return typing.input;
    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'type-input';
    input.setAttribute('aria-label', 'Type letters into the fluid');
    input.setAttribute('autocomplete', 'off');
    input.setAttribute('autocorrect', 'off');
    input.setAttribute('autocapitalize', 'none');
    input.setAttribute('spellcheck', 'false');
    input.setAttribute('enterkeyhint', 'enter');
    input.addEventListener('input', onTypingInput);
    input.addEventListener('compositionstart', () => { typing.composing = true; });
    input.addEventListener('compositionend', () => { typing.composing = false; onTypingInput(); });
    input.addEventListener('keydown', e => {
        if (e.key === 'Escape') { e.preventDefault(); stopTyping(); }
        else if (e.key === 'Enter') { e.preventDefault(); typeChar('\n'); }
        else if (e.key === 'Backspace' && !input.value) typeBackspace();   // nothing left in the box to delete
    });
    document.body.appendChild(input);
    typing.input = input;
    return input;
}

function focusTyping () {
    if (!typing.on || !typing.input) return;
    try { typing.input.focus({ preventScroll: true }); } catch (e) { typing.input.focus(); }
}

function startTyping () {
    if (typing.on) { focusTyping(); return; }
    const input = ensureTypingInput();
    typing.on = true;
    typing.value = '';
    input.value = '';
    typing.last = 0;
    newTypingLine(true);
    if (window.RipplUI.isOpen()) window.RipplUI.close();
    typing.bar = liveBar('typing', 'Done', stopTyping, focusTyping);
    typing.bar.text.textContent = 'Type · each letter splashes in';
    focusTyping();
    refreshGUI();
}

function stopTyping () {
    if (!typing.on) return;
    typing.on = false;
    if (typing.input) {
        typing.input.blur();
        typing.input.value = '';
    }
    typing.value = '';
    removeLiveBar(typing.bar);
    typing.bar = null;
    refreshGUI();
}

function toggleTyping () {
    if (typing.on) stopTyping();
    else startTyping();
}

// ---------- Background blur backdrop ----------

let bgBlurFBO = null;
let bgBlurTemp = null;

function applyBackgroundBlur () {
    if (config.BG_BLUR <= 0) return;
    if (!bgBlurFBO) {
        const res = getResolution(96);
        const rgba = ext.formatRGBA;
        const filtering = ext.supportLinearFiltering ? gl.LINEAR : gl.NEAREST;
        bgBlurFBO = createFBO(res.width, res.height, rgba.internalFormat, rgba.format, ext.halfFloatTexType, filtering);
        bgBlurTemp = createFBO(res.width, res.height, rgba.internalFormat, rgba.format, ext.halfFloatTexType, filtering);
    }
    gl.disable(gl.BLEND);
    copyProgram.bind();
    gl.uniform1i(copyProgram.uniforms.uTexture, dye.read.attach(0));
    blit(bgBlurFBO);
    blurTarget(bgBlurFBO, bgBlurTemp, 2 + Math.round(config.BG_BLUR / 100 * 10));
}

// ---------- Interface ----------
// Every setting is described here as plain data; ui.js turns the description into touch controls.

const platform = window.RipplNative;

// ---------- Device settings (kept on this device, never part of a preset) ----------

const CAPTURE_SIZES = { 'Standard (720p)': 720, 'High (1080p)': 1080, 'Maximum (1440p)': 1440 };
const SIM_RESOLUTIONS = { '32': 32, '64': 64, '128': 128, '256': 256 };
const deviceSettings = { HAPTICS: true, KEEP_AWAKE: false, WALLPAPER_MIC: false, RANDOM_START: true };
const DEVICE_CHOICES = {
    PERFORMANCE_MODE: Object.keys(PERFORMANCE_MODES),
    FPS_LIMIT: Object.keys(FPS_LIMITS),
    EFFECT_QUALITY: EFFECT_NAMES,
    PARTICLE_LIMIT: Object.keys(PARTICLE_AMOUNTS),
    DYE_RESOLUTION: Object.values(QUALITY_LEVELS),
    SIM_RESOLUTION: Object.values(SIM_RESOLUTIONS),
    CAPTURE_RESOLUTION: Object.values(CAPTURE_SIZES),
};
const DEVICE_KEYS = Object.keys(DEVICE_CHOICES).concat(['RENDER_SCALE', 'ADAPTIVE_QUALITY', 'BATTERY_SAVER', 'PREMIUM']);
const deviceStore = { saved: null, timer: 0 };

function deviceSnapshot () {
    const out = { HAPTICS: deviceSettings.HAPTICS, KEEP_AWAKE: deviceSettings.KEEP_AWAKE, WALLPAPER_MIC: deviceSettings.WALLPAPER_MIC,
        RANDOM_START: deviceSettings.RANDOM_START };
    DEVICE_KEYS.forEach(k => { out[k] = config[k]; });
    return JSON.stringify(out);
}

// ---------- Graphics resets ----------

// Android can take the GPU away from the app. One reset is routine; several close together
// mean the device can't carry the current settings.
const GFX_RESET_WINDOW = 2 * 60 * 1000;
const GFX_RESETS_SAFE = 2;   // this many in the window: restart on safe settings
const GFX_RESETS_STOP = 4;   // this many: stop restarting and explain
const SAFE_DEVICE_SETTINGS = { EFFECT_QUALITY: 'Low', PARTICLE_LIMIT: 'Medium', ADAPTIVE_QUALITY: true, PREMIUM: false };

function recentGraphicsResets () {
    let list = [];
    try { list = JSON.parse(storeGet('rippl.gfxResets') || '[]'); } catch (e) { /* damaged: start counting again */ }
    if (!Array.isArray(list)) return [];
    const now = Date.now();
    return list.filter(t => typeof t === 'number' && t <= now && now - t < GFX_RESET_WINDOW);
}

function applySafeDeviceSettings () {
    Object.assign(config, SAFE_DEVICE_SETTINGS);
    config.DYE_RESOLUTION = Math.min(config.DYE_RESOLUTION, 512);
    config.SIM_RESOLUTION = Math.min(config.SIM_RESOLUTION, 128);
    config.RENDER_SCALE = Math.min(config.RENDER_SCALE, 70);
    showToast('Graphics kept resetting · quality lowered');
}

function reloadApp () {
    window.location.reload();
}

function loadDeviceSettings () {
    // Phones start capped at 60 frames a second with adaptive quality on; desktops run flat out
    if (isMobile()) {
        Object.assign(config, PERFORMANCE_MODES.Balanced);
        config.PERFORMANCE_MODE = 'Balanced';
    }
    let stored = null;
    try { stored = JSON.parse(storeGet('rippl.device') || 'null'); } catch (e) { /* damaged: use the defaults */ }
    if (stored && typeof stored === 'object') {
        DEVICE_KEYS.forEach(k => {
            const v = stored[k];
            if (typeof v !== typeof config[k]) return;
            if (DEVICE_CHOICES[k] && DEVICE_CHOICES[k].indexOf(v) === -1) return;
            if (typeof v === 'number' && !(v >= 0 && v <= 4096)) return;
            // Devices without smooth texture filtering stay on the safe quality level
            if (k === 'DYE_RESOLUTION' && !ext.supportLinearFiltering) return;
            config[k] = v;
        });
        if (typeof stored.HAPTICS === 'boolean') deviceSettings.HAPTICS = stored.HAPTICS;
        if (typeof stored.KEEP_AWAKE === 'boolean') deviceSettings.KEEP_AWAKE = stored.KEEP_AWAKE;
        if (typeof stored.WALLPAPER_MIC === 'boolean') deviceSettings.WALLPAPER_MIC = stored.WALLPAPER_MIC;
        if (typeof stored.RANDOM_START === 'boolean') deviceSettings.RANDOM_START = stored.RANDOM_START;
    }
    if (WALLPAPER_MODE) {
        // A wallpaper runs all day behind everything else, so it stays light on the battery
        Object.assign(config, { FPS_LIMIT: '30 FPS', ADAPTIVE_QUALITY: true });
        config.RENDER_SCALE = Math.min(config.RENDER_SCALE, 70);
        deviceSettings.KEEP_AWAKE = false;
    }
    platform.setHaptics(deviceSettings.HAPTICS);
    if (deviceSettings.KEEP_AWAKE) platform.keepAwake(true);
    watchBattery();
    deviceStore.saved = deviceSnapshot();
    if (recentGraphicsResets().length >= GFX_RESETS_SAFE) {
        applySafeDeviceSettings();
        deviceStore.saved = deviceSnapshot();
        storeSet('rippl.device', deviceStore.saved);
    }
}

// Saves device settings shortly after they change
function persistDeviceSettings (dt) {
    deviceStore.timer += dt;
    if (deviceStore.timer < 1) return;
    deviceStore.timer = 0;
    const now = deviceSnapshot();
    if (now === deviceStore.saved) return;
    deviceStore.saved = now;
    storeSet('rippl.device', now);
}

function setKeepAwake (on) {
    deviceSettings.KEEP_AWAKE = on;
    platform.keepAwake(on).then(ok => {
        if (ok || !on) return;
        deviceSettings.KEEP_AWAKE = false;
        showToast('This device can’t keep the screen on from here');
        refreshGUI();
    });
}

// ---------- Descriptions ----------
// One short sentence for every setting, shown when descriptions are switched on (the ? button)
// and searched by the settings search. Keys are config keys (or PCT keys for mapped sliders).

const HELP = {
    // Scene
    SIM_MODE: 'A ready-made scene. Each one sets its own forces and most keep moving on their own.',
    SPEED: 'How fast the simulation runs. 1.0× is normal; 0 stops it.',
    MIRROR_MODE: 'Repeats everything you paint across one or more mirror lines.',
    KALEIDOSCOPE: 'Repeats everything you paint in rotated, reflected wedges around the centre.',
    KALEIDO_SEGMENTS: 'How many wedges the kaleidoscope has.',
    // Touch
    GESTURE: 'What a finger does to the fluid as it moves.',
    INJECTION: 'How color is released while you touch.',
    TOUCH_FORCE: 'How hard every touch and automatic emitter pushes. 1.0× is normal.',
    TOUCH_RADIUS: 'How wide an area each touch affects.',
    TOUCH_SENSITIVITY: 'Below the middle, tiny jitters are ignored; above it, small movements are amplified.',
    TOUCH_ATTRACTION: 'Pulls nearby fluid toward your finger while it is down.',
    TOUCH_REPULSION: 'Pushes nearby fluid away from your finger while it is down.',
    MULTI_TOUCH: 'Extra strength applied while two or more fingers are down.',
    CONTINUOUS_DRAWING: 'Keeps adding color under a finger that is holding still.',
    RANDOM_INJECTION: 'Every new touch starts with a burst of random colors.',
    // Color
    PALETTE: 'The set of colors the fluid is painted with.',
    COLORFUL: 'Each finger changes to a new color from the palette every moment, instead of keeping one.',
    AUTO_TRANSITION: 'Fades smoothly to the next palette every few seconds.',
    TRANSITION_TIME: 'How long each palette stays before the next one fades in.',
    RAINBOW: 'Colors sweep continuously around the color wheel.',
    AGE_COLORS: 'The fluid starts in one color and shifts through up to seven more as it gets older. These colors take the place of the palette.',
    AGE_COLOR_COUNT: 'How many of the colors the fluid passes through.',
    AGE_COLOR_1: 'The color of fluid the moment it appears. Only the hue counts; brightness comes from how much fluid there is.',
    AGE_COLOR_2: 'The second color the fluid turns.',
    AGE_COLOR_3: 'The third color the fluid turns.',
    AGE_COLOR_4: 'The fourth color the fluid turns.',
    AGE_COLOR_5: 'The fifth color the fluid turns.',
    AGE_COLOR_6: 'The sixth color the fluid turns.',
    AGE_COLOR_7: 'The seventh color the fluid turns.',
    AGE_COLOR_8: 'The eighth color the fluid turns.',
    AGE_COLOR_SATURATION: 'How strong the colors are, from white at 0% to the full colors you chose at 100%.',
    AGE_COLOR_SHARPNESS: 'How suddenly the fluid goes from one color to the next: a long, gentle blend at 0%, an instant switch at 100%.',
    AGE_COLOR_TIME: 'How long fluid takes to go from its first color to its last. Fluid that fades away sooner never gets that far.',
    RAINBOW_SPD: 'How quickly the rainbow moves through its colors.',
    BACKGROUND: 'What sits behind the fluid.',
    BACK_COLOR: 'Your own background color. Choosing one switches the background to Custom.',
    BG_BRIGHTNESS: 'Makes the background darker or brighter.',
    BG_BLUR: 'Adds a soft, out-of-focus copy of the fluid behind the sharp one.',
    BG_OPACITY: 'How strongly the background shows.',
    BLACKLIGHT: 'Shows the fluid as fluorescent paint under ultraviolet light.',
    BLACKLIGHT_INTENSITY: 'How strong the ultraviolet light is.',
    FLUORESCENCE: 'How brightly the colors glow, including their glowing edges.',
    UV_MODE: 'The color the fluid glows under blacklight.',
    // Effects: light
    BLOOM: 'Bright areas spill a soft glow onto their surroundings.',
    BLOOM_INT: 'How strong the bloom glow is.',
    BLOOM_THR: 'How bright a color must be before it blooms. Lower makes more of the picture glow.',
    GLOW_INTENSITY: 'An extra halo around all color, bright or not.',
    GLOW_RADIUS: 'How far the glow halo spreads.',
    SUNRAYS: 'Beams of light streak out from the bright areas.',
    SUNRAYS_W: 'How strong the sunrays are.',
    FLARE: 'Adds camera-style streaks and ghosts around the brightest spots.',
    FLARE_STYLE: 'The shape of the lens flare.',
    // Effects: surface
    SHADING: 'Lights the fluid from the side so it looks raised rather than flat.',
    SPECULAR: 'Adds shiny highlights, as if the fluid were wet.',
    SPECULAR_STYLE: 'How broad or tight the shiny highlights are.',
    REFLECTION: 'Makes the surface mirror-like, picking up light from its surroundings.',
    REFRACTION: 'Bends what is seen through the fluid, like looking through glass.',
    DEPTH: 'Gives the fluid height, with relief lighting and a drop shadow.',
    TRANSPARENCY: 'Lets the background show through the fluid.',
    SOFT_HIGHLIGHTS: 'Rolls the brightest parts off gently so they keep their color, instead of burning out to flat white.',
    EXPOSURE: 'Makes the whole picture darker or brighter. The middle leaves it unchanged.',
    // Effects: tone
    GAMMA: 'Remaps brightness the way a camera would, using the tone below.',
    GAMMA_MODE: 'The brightness curve used by tone mapping.',
    SATURATION: 'How vivid the colors are. The middle leaves them unchanged.',
    CONTRAST: 'The difference between dark and bright. The middle leaves it unchanged.',
    COLOR_VARIATION: 'Shifts hues slightly across the picture so colors look less uniform.',
    FILTER: 'A warm color grade with a dark vignette and film grain.',
    INVERT: 'Swaps every color for its opposite.',
    // Effects: stylize
    BLUR: 'Softens the whole picture.',
    SHARPEN: 'Makes edges crisper.',
    CHROMATIC_ABERRATION: 'Splits colors apart toward the edges, like a cheap lens.',
    FRINGE: 'Adds colored fringes around bright edges.',
    NEON: 'Draws the edges of the fluid as glowing lines.',
    EMBOSS: 'Makes the picture look pressed into metal.',
    PIXELS: 'Turns the picture into large square pixels.',
    PIXEL_MODE: 'How big the pixels are.',
    // Effects: motion
    MOTION: 'Leaves fading copies of earlier frames behind moving color.',
    VIDEO_LENGTH: 'How long a video records before it saves by itself. Stop saves it sooner.',
    VIDEO_BLUR: 'Softens fast movement in videos with a light motion blur, so they play back smoothly.',
    MOTION_STYLE: 'How the echoes blend with the picture.',
    MOTION_INTENSITY: 'How long the echoes last.',
    SHAKE: 'Shakes the screen the harder you stir. Off when your device asks for reduced motion.',
    SHAKE_STYLE: 'How strong the shake is.',
    // Physics: fluid
    RADIUS: 'How large each blob of color is when it enters the fluid.',
    DISSIPATION: 'How long color takes to fade away. All the way up, it never fades and keeps building up.',
    TRAILS: 'Color fades about eight times more slowly, leaving long trails.',
    VISCOSITY: 'How thick the fluid is. Higher moves like honey.',
    VORTICITY: 'How readily the fluid curls into small swirls.',
    DRAG: 'How quickly motion dies down. Low keeps the fluid moving for a long time.',
    FLOW_STRENGTH: 'How far the fluid carries its own motion. The middle is normal.',
    PRESSURE_LEVEL: 'How carefully pressure is solved. Max is more accurate and uses more power.',
    PRESSURE_STR: 'How much pressure carries over between frames. Higher feels springier.',
    // Physics: forces
    GRAVITY: 'Pulls colored fluid downward.',
    BUOYANCY: 'Makes colored fluid sink or rise. The middle is neutral.',
    TURBULENCE: 'Stirs the fluid with constantly shifting swirls.',
    SWIRL: 'Spins the whole fluid around the centre.',
    ELASTICITY: 'Makes the fluid spring back with a wobble.',
    RANDOMNESS: 'Adds random variation to where color goes and how hard it is pushed.',
    FLOW_DIRECTION: 'A steady current that carries the color in one direction or pattern.',
    FLOW_SPEED: 'How fast the steady current moves.',
    FORCE_FIELD: 'An invisible force that shapes the whole fluid.',
    FIELD_STRENGTH: 'How strong the force field is.',
    // Physics: edges
    EDGE: 'What happens when fluid reaches the edge of the screen.',
    CORNER: 'How the four corners treat the fluid.',
    REPEL_STRENGTH: 'How hard a repelling edge or corner pushes the fluid back.',
    REPEL_DISTANCE: 'How far from the edge the push begins.',
    EDGE_BOUNCE: 'Makes fluid rebound off the edges.',
    EDGE_FRICTION: 'Slows fluid down as it slides along the edges.',
    EDGE_SOFTNESS: 'How gradually edge effects build up. Low is abrupt, high is gentle.',
    // Particles
    PARTICLES: 'Thousands of small particles that ride on the fluid’s motion.',
    PARTICLE_STYLE: 'What each particle looks like.',
    PARTICLE_AMOUNT: 'How many particles there are. More looks richer and uses more power.',
    PARTICLE_COLOR_MODE: 'Where particles get their color.',
    PARTICLE_COLOR: 'The color used when the color mode is Single Color.',
    PARTICLE_MIX: 'The balance between the fluid and the particles, from fluid only to particles only.',
    PARTICLE_INTENSITY: 'How bright the particles are.',
    PARTICLE_SIZE: 'How big each particle is.',
    PARTICLE_LENGTH: 'How long the streak behind a moving particle is.',
    PARTICLE_GLOW: 'The halo around each particle.',
    PARTICLE_SPEED: 'How fast particles fly.',
    PARTICLE_DENSITY: 'The share of the particles that is shown.',
    PARTICLE_SPREAD: 'Where particles are born: anywhere there is fluid at the top, only in the fluid around your finger lower down.',
    PARTICLE_FADE: 'How quickly each particle disappears.',
    PARTICLE_DRAG: 'How quickly particles lose their speed after they set off. At 0% they keep going.',
    PARTICLE_PUSH: 'How hard particles are pushed outward, away from the middle of the fluid.',
    PARTICLE_TURBULENCE: 'Adds jitter to particle paths.',
    PARTICLE_ATTRACTION: 'Makes particles drift toward each other.',
    PARTICLE_COLLISION: 'Crowded particles push each other apart.',
    PARTICLE_TRAILS: 'Particles leave fading lines behind them.',
    // Text
    TEXT: 'Shows your words in the fluid.',
    TEXT_MODE: 'Whether the letters pour color into the fluid or stand in its way.',
    TEXT_FONT: 'The typeface.',
    TEXT_SIZE: 'How big the letters are.',
    TEXT_COLOR: 'The color of the letters.',
    TEXT_OPACITY: 'How solid the letters look.',
    TEXT_OUTLINE: 'Draws a line around each letter.',
    TEXT_OUTLINE_THICKNESS: 'How thick the outline is.',
    TEXT_GLOW: 'Adds a glow around the letters.',
    TEXT_GLOW_INTENSITY: 'How strong the glow around the letters is.',
    TEXT_X: 'Moves the text left or right.',
    TEXT_Y: 'Moves the text up or down.',
    TEXT_ROTATION: 'Turns the text. 0° is level.',
    // System
    PERFORMANCE_MODE: 'One tap sets all the options below for your battery or your eyes.',
    DYE_RESOLUTION: 'How sharp the color is. Higher looks crisper and uses more power.',
    SIM_RESOLUTION: 'How finely the motion is calculated. Higher gives smaller swirls and uses more power.',
    FPS_LIMIT: 'The most frames drawn per second. Lower saves battery.',
    RENDER_SCALE: 'The resolution the picture is drawn at, as a share of your screen’s.',
    EFFECT_QUALITY: 'The resolution of bloom, sunrays and glow.',
    PREMIUM: 'Full screen resolution, sharper color, smoother lighting, finer glow and no banding. Uses more power.',
    PARTICLE_LIMIT: 'The most particles allowed, whatever the Particles tab asks for.',
    ADAPTIVE_QUALITY: 'Lowers quality automatically when frames run slow and restores it when they recover.',
    BATTERY_SAVER: 'Caps the frame rate, resolution, effects and particles to save power.',
    CAPTURE_RESOLUTION: 'How large saved images are. Bigger takes a moment longer.',
    TRANSPARENT: 'Saves images without a background, for use over other pictures.',
    SPLASHES: 'Drops a few gentle splashes every couple of seconds, so the screen is never still.',
    WALLPAPER_CLEAR: 'Clears the fluid and starts with new splashes each time you return to the app.',
    // Scene: reacts to
    SOUND: 'The fluid follows what the microphone hears. Nothing is recorded or sent anywhere.',
    SOUND_SENSITIVITY: 'How loud a sound has to be to count. Raise it for quiet rooms.',
    SOUND_PULSE: 'How strongly a beat in the bass bursts and spins the fluid.',
    SOUND_STIR: 'How much loudness stirs the fluid.',
    SOUND_GLOW: 'How much loudness brightens the glow.',
    SOUND_SPARKS: 'How much high notes brighten the particles.',
    TILT: 'Gravity follows the way you hold the phone, so color pours toward the low side.',
    TILT_STRENGTH: 'How hard the tilt pulls, on top of the Gravity setting.',
    SHAKE_BURST: 'A firm shake of the phone sets off a burst of color.',
    TIME_OF_DAY: 'Dawn and dusk warm the colors, night cools them, and the middle of the day is the look itself.',
    FOLLOW_THEME: 'Uses a paper-light background while the device is in light mode.',
    WAKE_RIPPLE: 'A ring of color spreads from the middle when the screen wakes or the charger goes in.',
    BATTERY_TINT: 'A nearly flat battery warms the colors toward fire; charging pulls them toward green.',
};

// Descriptions of individual choices; the one for the current choice is shown under the control
const OPTION_HELP = {
    SIM_MODE: {
        'Standard Fluid': 'plain fluid with every scene force switched off.',
        'Vortex': 'the fluid circles the centre.',
        'Whirlpool': 'color pours in at the rim and drains in the middle.',
        'Tornado': 'a rising, twisting column.',
        'Explosion': 'bursts go off at regular intervals.',
        'Fountain': 'a jet that arcs up and falls.',
        'Waterfall': 'color falls from the top and out of the bottom.',
        'Waves': 'a travelling ribbon of waves.',
        'Orbit': 'planets of color on orbits around the centre.',
        'Magnetic': 'color streams along field lines between two poles.',
        'Plasma': 'crackling arcs in turbulence.',
        'Galaxy': 'two spiral arms around a bright core.',
        'Black Hole': 'clouds spiral inward and vanish.',
        'Northern Lights': 'glowing curtains ripple and drift across the sky.',
        'Nebula': 'soft clouds of color bloom among twinkling stars.',
        'Lotus': 'two flowers of light trace their petals over and over.',
        'Pulsar': 'a spinning star sweeps out spiral beams and pulses with shockwaves.',
        'Ink Drops': 'drops of ink fall and unfurl into curling tendrils.',
        'Fireflies': 'little lights drift and blink in the dark.',
        'Harmonograph': 'a swinging pen draws looping curves that slowly die away, then starts anew.',
        'Twin Vortices': 'two whirlpools circle each other and wind their colors together.',
        'Silk': 'three ribbons braid around each other as they flow past.',
        'Rain on a Pond': 'raindrops spread rings of ripples.',
        'Solar Flare': 'a glowing sun throws arcs of fire that loop back to its surface.',
        'Blossoms': 'flowers open one after another, each petal curling outward.',
        'Reverse Flow': 'the fluid moves against your finger.',
    },
    GESTURE: {
        'Push': 'the classic: fluid follows your finger.',
        'Pull': 'draws color in behind the finger.',
        'Swirl': 'spins the fluid around the finger.',
        'Attract': 'hold to pull color in.',
        'Repel': 'hold to push color away.',
        'Inject': 'adds color with very little force.',
        'Erase': 'wipes color away.',
        'Vortex': 'makes a whirlpool under the finger.',
    },
    INJECTION: {
        'Continuous': 'a steady stream of color.',
        'Burst': 'a ring of color when you touch down.',
        'Pulse': 'rhythmic bursts while you hold.',
        'Spray': 'spray-paint speckles.',
        'Fountain': 'an upward jet.',
        'Random': 'random directions and colors.',
        'Directional': 'a steady jet in the direction you last moved.',
    },
    FORCE_FIELD: {
        'None': 'no force field.',
        'Vortex': 'everything circles the centre.',
        'Attractor': 'everything is pulled to the centre.',
        'Repeller': 'everything is pushed from the centre.',
        'Spiral': 'everything spirals inward.',
        'Radial': 'a turning star of rays.',
        'Wave': 'travelling waves.',
        'Magnetic': 'two poles, like a bar magnet.',
    },
    EDGE: {
        'Wall': 'fluid stops at the edge.',
        'Wrap': 'fluid leaving one side comes back on the other.',
        'Void': 'fluid flows out and is gone.',
        'Repel': 'the edge pushes fluid back before it arrives.',
    },
    TEXT_MODE: {
        'Paint': 'the letters keep pouring color into the fluid.',
        'Obstacle': 'the fluid flows around solid letters.',
    },
    PERFORMANCE_MODE: {
        'Battery Saver': '30 frames a second, lower resolution, fewer particles.',
        'Balanced': '60 frames a second with quality that adapts.',
        'Performance': 'full resolution, no frame limit.',
        'Maximum Performance': 'full resolution with the highest effect quality.',
    },
};

// ---------- Control descriptions ----------

const described = (key, control) => {
    control.help = HELP[key];
    if (OPTION_HELP[key]) control.optionHelp = OPTION_HELP[key];
    return control;
};

const ctl = {
    toggle: (key, label, after, extra) => described(key, Object.assign({
        type: 'toggle', label,
        get: () => config[key],
        set: v => { config[key] = v; if (after) after(v); },
    }, extra)),
    slider: (key, label, extra) => described(key, Object.assign({
        type: 'slider', label,
        get: () => config[key],
        set: v => { config[key] = v; },
    }, extra)),
    // A 0-100% slider mapped onto a tuned engine value (see PCT)
    pct: (key, label, extra) => described(key, Object.assign({
        type: 'slider', label,
        get: () => Math.round(Math.min(100, Math.max(0, PCT[key].from(config[PCT[key].cfg])))),
        set: v => { config[PCT[key].cfg] = PCT[key].to(v); },
    }, extra)),
    select: (key, label, options, after, extra) => described(key, Object.assign({
        type: 'select', label, options,
        get: () => config[key],
        set: v => { config[key] = v; if (after) after(v); },
    }, extra)),
    color: (key, label, after) => described(key, {
        type: 'color', label,
        get: () => config[key],
        set: v => { config[key] = v; if (after) after(v); },
    }),
    action: (label, run, help, extra) => Object.assign({ type: 'action', label, run, help }, extra),
    heading: label => ({ type: 'heading', label }),
};

// Shows the given controls only while test() is true, so a feature's options appear with the feature
const shownIf = (test, controls) => controls.map(c => Object.assign(c, { visible: test }));
const on = key => () => !!config[key];
const centered = (low, high) => v => v === 50 ? 'Neutral' : (v < 50 ? low : high) + ' ' + Math.abs(v - 50) * 2 + '%';

function paletteSwatch (name) {
    const colors = PALETTES[name] || ['#ff3b3b', '#ffd23b', '#3bff7a', '#3bb8ff', '#b03bff'];
    return 'conic-gradient(' + colors.concat(colors[0]).join(', ') + ')';
}

function backgroundSwatch (name) {
    if (name === 'Transparent') return 'repeating-conic-gradient(#3a3a44 0 25%, #1c1c24 0 50%) 0 0 / 16px 16px';
    if (name === 'Custom') return 'linear-gradient(135deg, #8b5cf6, #22d3ee, #f472b6)';
    const b = BACKGROUNDS[name];
    return 'linear-gradient(' + b[0] + ', ' + b[1] + ')';
}

// A small picture of a preset, built from its palette and background
function presetPreview (name) {
    const values = (isBuiltin(name) ? BUILTIN_PRESETS[name] : (findUserPreset(name) || {}).values) || {};
    const colors = PALETTES[values.PALETTE] || ['#ff3b3b', '#ffd23b', '#3bff7a', '#3bb8ff', '#b03bff'];
    let bg = BACKGROUNDS[values.BACKGROUND || 'Black'];
    if (values.BACKGROUND === 'Custom' && values.BACK_COLOR) {
        const c = 'rgb(' + [values.BACK_COLOR.r, values.BACK_COLOR.g, values.BACK_COLOR.b].map(Math.round).join(', ') + ')';
        bg = [c, c];
    }
    if (!bg) bg = ['#101014', '#000000'];
    return 'radial-gradient(circle at 28% 38%, ' + colors[0] + ' 0, transparent 44%), ' +
           'radial-gradient(circle at 74% 56%, ' + colors[2] + ' 0, transparent 46%), ' +
           'radial-gradient(circle at 50% 88%, ' + colors[4] + ' 0, transparent 40%), ' +
           'linear-gradient(' + bg[0] + ', ' + bg[1] + ')';
}

const MIT_NOTICE = [
    'MIT License',
    '',
    'Copyright (c) 2017 Pavel Dobryakov',
    '',
    'Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated ' +
    'documentation files (the "Software"), to deal in the Software without restriction, including without limitation ' +
    'the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and ' +
    'to permit persons to whom the Software is furnished to do so, subject to the following conditions:',
    '',
    'The above copyright notice and this permission notice shall be included in all copies or substantial portions of ' +
    'the Software.',
    '',
    'THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ' +
    'THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE ' +
    'AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF ' +
    'CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS ' +
    'IN THE SOFTWARE.',
].join('\n');

function showAbout () {
    openModal({
        title: 'RIPPL Studio ' + APP_VERSION,
        text: 'An interactive fluid simulation. Built on WebGL Fluid Simulation by Pavel Dobryakov, used under the MIT License below.',
        input: MIT_NOTICE,
        readOnly: true,
        label: 'License',
        buttons: [{ label: 'Close', primary: true }],
    });
}

function showPrivacy () {
    openModal({
        title: 'Privacy',
        text: 'RIPPL Studio doesn’t collect, send or share any data. There are no accounts, ads or analytics. ' +
              'Your presets and settings stay on this device, and images are saved or shared only when you ask.',
        buttons: [{ label: 'OK', primary: true }],
    });
}

// The menu. Tabs hold sections; sections hold controls under headings. Options that belong to a
// feature (bloom intensity, particle size, …) only appear while that feature is switched on.
function buildTabs () {
    const scene = [
        { type: 'quick', label: 'Quick actions', items: [
            { label: 'Splash',     icon: 'drop',      help: 'Adds a handful of random bursts of color.',    title: 'Add random splashes (Space)', run: () => splatStack.push(parseInt(Math.random() * 20) + 5) },
            { label: 'Clear',      icon: 'clear',     help: 'Wipes the fluid clean.',                       title: 'Clear the fluid',             run: () => { clearFluid(); showToast('Cleared'); } },
            { label: 'Palette',    icon: 'palette',   help: 'Switches to the next color palette.',          title: 'Next palette (C)',            run: cyclePalette },
            { label: 'Auto-play',  icon: 'wave',      help: 'Three streams paint by themselves.',           title: 'Auto-play (A)',               run: () => toggleMode('AUTOPLAY', 'Auto-play'), on: () => config.AUTOPLAY },
            { label: 'Vortex',     icon: 'vortex',    help: 'Orbiting arms stir a continuous whirlpool.',   title: 'Vortex (V)',                  run: () => toggleMode('VORTEX', 'Vortex'), on: () => config.VORTEX },
            { label: 'Particles',  icon: 'particles', help: 'Thousands of particles ride the fluid.',       title: 'Particles (O)',               run: () => toggleMode('PARTICLES', 'Particles'), on: () => config.PARTICLES },
            { label: 'Trails',     icon: 'physics',   help: 'Color fades slowly and leaves long trails.',   title: 'Color trails (T)',            run: () => toggleMode('TRAILS', 'Color trails'), on: () => config.TRAILS },
            { label: 'Blacklight', icon: 'bulb',      help: 'Fluorescent colors under ultraviolet light.',  title: 'Blacklight (B)',              run: () => toggleMode('BLACKLIGHT', 'Blacklight'), on: () => config.BLACKLIGHT },
        ] },
        ctl.heading('Simulation'),
        ctl.select('SIM_MODE', 'Mode', SIM_MODE_NAMES, null, {
            chips: true,
            set: v => { applySimMode(v); showToast('Mode · ' + v); },
        }),
        ctl.pct('SPEED', 'Speed', { format: v => pctSpeedTo(v).toFixed(1) + '×' }),
        ctl.heading('Symmetry'),
        ctl.select('MIRROR_MODE', 'Mirror', MIRROR_MODES, v => { if (v !== 'None') config.KALEIDOSCOPE = false; }, { chips: true }),
        ctl.toggle('KALEIDOSCOPE', 'Kaleidoscope', v => { if (v) config.MIRROR_MODE = 'None'; }),
        ...shownIf(on('KALEIDOSCOPE'), [
            ctl.select('KALEIDO_SEGMENTS', 'Segments', SEGMENT_CHOICES, null, { chips: true }),
        ]),
    ];

    const reacts = [
        ctl.heading('Sound'),
        ctl.toggle('SOUND', 'Sound reactive', v => { if (v) openSound(); else closeSound(); }),
        ...shownIf(on('SOUND'), [
            ctl.slider('SOUND_SENSITIVITY', 'Sensitivity'),
            ctl.slider('SOUND_PULSE', 'Bass pulse'),
            ctl.slider('SOUND_STIR', 'Stirring'),
            ctl.slider('SOUND_GLOW', 'Glow'),
            ctl.slider('SOUND_SPARKS', 'Sparks'),
        ]),
        ctl.heading('Tilt and shake'),
        ctl.toggle('TILT', 'Tilt sets gravity', v => { if (v) askForMotion(); }),
        ...shownIf(on('TILT'), [ctl.slider('TILT_STRENGTH', 'Tilt strength')]),
        ctl.toggle('SHAKE_BURST', 'Shake for a burst', v => { if (v) askForMotion(); }),
        ctl.heading('Time of day'),
        ctl.toggle('TIME_OF_DAY', 'Follow the time of day'),
        ctl.toggle('FOLLOW_THEME', 'Lighter in light mode'),
        ctl.heading('Phone'),
        ctl.toggle('WAKE_RIPPLE', 'Ripple when the screen wakes'),
        ...(canWatchBattery() ? [ctl.toggle('BATTERY_TINT', 'Colors follow the battery')] : []),
    ];

    const touch = [
        ctl.heading('What a touch does'),
        ctl.select('GESTURE', 'Gesture', GESTURE_MODES, null, { chips: true }),
        ctl.select('INJECTION', 'Color release', INJECTION_MODES, null, { chips: true }),
        ctl.toggle('CONTINUOUS_DRAWING', 'Keep drawing while held still'),
        ctl.toggle('RANDOM_INJECTION', 'Random color for each touch'),
        ctl.heading('Strength'),
        ctl.pct('TOUCH_FORCE', 'Force', { format: v => pctSpeedTo(v).toFixed(1) + '×' }),
        ctl.slider('TOUCH_RADIUS', 'Radius'),
        ctl.slider('TOUCH_SENSITIVITY', 'Sensitivity'),
        ctl.slider('MULTI_TOUCH', 'Multi-touch strength'),
        ctl.heading('Pull and push'),
        ctl.slider('TOUCH_ATTRACTION', 'Attraction'),
        ctl.slider('TOUCH_REPULSION', 'Repulsion'),
    ];

    const palette = [
        ctl.select('PALETTE', 'Palette', PALETTE_NAMES, null, { swatch: paletteSwatch, set: v => setPalette(v, 1.2) }),
        ctl.toggle('COLORFUL', 'Keep changing color'),
        ctl.heading('Automatic'),
        ctl.toggle('AUTO_TRANSITION', 'Change palette automatically'),
        ...shownIf(on('AUTO_TRANSITION'), [
            ctl.select('TRANSITION_TIME', 'Time per palette', TRANSITION_CHOICES, null, { chips: true }),
        ]),
        ctl.toggle('RAINBOW', 'Rainbow'),
        ...shownIf(on('RAINBOW'), [ctl.pct('RAINBOW_SPD', 'Rainbow speed')]),
        ctl.heading('Over its life'),
        ctl.toggle('AGE_COLORS', 'Change color with age'),
        ...shownIf(on('AGE_COLORS'), [
            ctl.select('AGE_COLOR_COUNT', 'How many colors', AGE_COLOR_COUNTS, null, { chips: true }),
        ]),
        // Only the colors in use are shown
        ...AGE_COLOR_KEYS.map((key, i) => Object.assign(ctl.color(key, 'Color ' + (i + 1)),
            { visible: () => config.AGE_COLORS && i < ageColorCount() })),
        ...shownIf(on('AGE_COLORS'), [
            ctl.slider('AGE_COLOR_SATURATION', 'Saturation'),
            ctl.slider('AGE_COLOR_SHARPNESS', 'Change sharpness'),
            ctl.slider('AGE_COLOR_TIME', 'Time to change', { format: () => ageColorSeconds().toFixed(ageColorSeconds() < 10 ? 1 : 0) + ' s' }),
        ]),
    ];

    const background = [
        ctl.select('BACKGROUND', 'Background', BACKGROUND_NAMES, null, { swatch: backgroundSwatch }),
        ctl.color('BACK_COLOR', 'Custom color', () => { config.BACKGROUND = 'Custom'; }),
        ctl.heading('Adjust'),
        ctl.slider('BG_BRIGHTNESS', 'Brightness', { format: centered('Darker', 'Brighter') }),
        ctl.slider('BG_OPACITY', 'Opacity'),
        ctl.slider('BG_BLUR', 'Blurred fluid behind'),
    ];

    const blacklight = [
        ctl.toggle('BLACKLIGHT', 'Blacklight'),
        ...shownIf(on('BLACKLIGHT'), [
            ctl.select('UV_MODE', 'UV color', Object.keys(UV_MODES), null, { chips: true }),
            ctl.slider('BLACKLIGHT_INTENSITY', 'Intensity'),
            ctl.slider('FLUORESCENCE', 'Fluorescence'),
        ]),
    ];

    const light = [
        ctl.heading('Bloom'),
        ctl.toggle('BLOOM', 'Bloom'),
        ...shownIf(on('BLOOM'), [
            ctl.pct('BLOOM_INT', 'Bloom intensity'),
            ctl.pct('BLOOM_THR', 'Bloom threshold'),
        ]),
        ctl.heading('Glow'),
        ctl.slider('GLOW_INTENSITY', 'Glow'),
        Object.assign(ctl.slider('GLOW_RADIUS', 'Glow radius'), { visible: () => config.GLOW_INTENSITY > 0 }),
        ctl.heading('Rays and flare'),
        ctl.toggle('SUNRAYS', 'Sunrays'),
        ...shownIf(on('SUNRAYS'), [ctl.pct('SUNRAYS_W', 'Sunrays strength')]),
        ctl.toggle('FLARE', 'Lens flare'),
        ...shownIf(on('FLARE'), [ctl.select('FLARE_STYLE', 'Flare style', FLARE_STYLES, null, { chips: true })]),
    ];

    const surface = [
        ctl.toggle('SHADING', 'Shading'),
        ctl.toggle('SPECULAR', 'Shiny highlights'),
        ...shownIf(on('SPECULAR'), [ctl.select('SPECULAR_STYLE', 'Highlight style', Object.keys(SPECULAR_STYLES))]),
        ctl.heading('Material'),
        ctl.slider('DEPTH', 'Depth'),
        ctl.slider('REFLECTION', 'Reflection'),
        ctl.slider('REFRACTION', 'Refraction'),
        ctl.slider('TRANSPARENCY', 'Transparency'),
    ];

    const tone = [
        ctl.slider('EXPOSURE', 'Exposure', { format: centered('Darker', 'Brighter') }),
        ctl.toggle('SOFT_HIGHLIGHTS', 'Soft highlights', updateKeywords),
        ctl.slider('SATURATION', 'Saturation', { format: centered('Less', 'More') }),
        ctl.slider('CONTRAST', 'Contrast', { format: centered('Less', 'More') }),
        ctl.slider('COLOR_VARIATION', 'Color variation'),
        ctl.heading('Looks'),
        ctl.toggle('GAMMA', 'Tone mapping'),
        ...shownIf(on('GAMMA'), [ctl.select('GAMMA_MODE', 'Tone', GAMMA_MODES, null, { chips: true })]),
        ctl.toggle('FILTER', 'Film look'),
        ctl.toggle('INVERT', 'Invert colors'),
    ];

    const stylize = [
        ctl.heading('Sharpness'),
        ctl.slider('BLUR', 'Blur'),
        ctl.slider('SHARPEN', 'Sharpen'),
        ctl.heading('Lens'),
        ctl.slider('CHROMATIC_ABERRATION', 'Color split'),
        ctl.toggle('FRINGE', 'Lens fringe'),
        ctl.heading('Art styles'),
        ctl.toggle('NEON', 'Neon outlines'),
        ctl.toggle('EMBOSS', 'Emboss'),
        ctl.toggle('PIXELS', 'Pixelate'),
        ...shownIf(on('PIXELS'), [ctl.select('PIXEL_MODE', 'Pixel size', Object.keys(PIXEL_MODES), null, { chips: true })]),
    ];

    const motion = [
        ctl.toggle('MOTION', 'Motion echoes'),
        ...shownIf(on('MOTION'), [
            ctl.select('MOTION_STYLE', 'Echo style', MOTION_STYLES),
            ctl.slider('MOTION_INTENSITY', 'Echo strength'),
        ]),
        ctl.toggle('SHAKE', 'Screen shake', v => {
            if (v && prefersReducedMotion()) showToast('Shake is off because your device asks for reduced motion');
        }),
        ...shownIf(on('SHAKE'), [ctl.select('SHAKE_STYLE', 'Shake strength', Object.keys(SHAKE_STYLES))]),
    ];

    const fluid = [
        ctl.heading('Color'),
        ctl.pct('RADIUS', 'Blob size'),
        ctl.pct('DISSIPATION', 'Fade time', { format: formatFade }),
        ctl.toggle('TRAILS', 'Long color trails'),
        ctl.heading('Motion'),
        ctl.slider('VISCOSITY', 'Thickness'),
        ctl.pct('VORTICITY', 'Curl'),
        ctl.pct('DRAG', 'Drag'),
        ctl.slider('FLOW_STRENGTH', 'Flow strength', { format: v => pctSpeedTo(v).toFixed(1) + '×' }),
        ctl.heading('Pressure'),
        ctl.select('PRESSURE_LEVEL', 'Pressure accuracy', Object.keys(PRESSURE_LEVELS)),
        ctl.pct('PRESSURE_STR', 'Pressure strength'),
    ];

    const forces = [
        ctl.heading('Weight'),
        ctl.slider('GRAVITY', 'Gravity'),
        ctl.slider('BUOYANCY', 'Buoyancy', { format: centered('Sinks', 'Rises') }),
        ctl.heading('Stirring'),
        ctl.slider('TURBULENCE', 'Turbulence'),
        ctl.slider('SWIRL', 'Swirl'),
        ctl.slider('ELASTICITY', 'Elasticity'),
        ctl.slider('RANDOMNESS', 'Randomness'),
        ctl.heading('Current'),
        ctl.select('FLOW_DIRECTION', 'Direction', Object.keys(FLOW_DIRECTIONS)),
        Object.assign(ctl.slider('FLOW_SPEED', 'Current speed'), { visible: () => config.FLOW_DIRECTION !== 'None' }),
        ctl.heading('Force field'),
        ctl.select('FORCE_FIELD', 'Field', FORCE_FIELDS, null, { chips: true }),
        Object.assign(ctl.slider('FIELD_STRENGTH', 'Field strength'), { visible: () => config.FORCE_FIELD !== 'None' }),
    ];

    const repelling = () => config.EDGE === 'Repel' || config.CORNER === 'Repel';
    const edges = [
        ctl.select('EDGE', 'Edges', EDGE_MODES, onEdgeChange),
        ctl.select('CORNER', 'Corners', CORNER_MODES, null, { chips: true }),
        ...shownIf(repelling, [
            ctl.heading('Repel'),
            ctl.slider('REPEL_STRENGTH', 'Repel strength'),
            ctl.slider('REPEL_DISTANCE', 'Repel distance'),
        ]),
        ctl.heading('Feel'),
        ctl.slider('EDGE_BOUNCE', 'Bounce'),
        ctl.slider('EDGE_FRICTION', 'Friction'),
        ctl.slider('EDGE_SOFTNESS', 'Softness'),
    ];

    const parts = [
        ctl.toggle('PARTICLES', 'Particles'),
        ...shownIf(on('PARTICLES'), [
            ctl.select('PARTICLE_STYLE', 'Style', PARTICLE_STYLES, null, { chips: true }),
            ctl.select('PARTICLE_AMOUNT', 'Amount', Object.keys(PARTICLE_AMOUNTS)),
            ctl.slider('PARTICLE_MIX', 'Balance with the fluid', { format: v => v === 50 ? 'Both' : v < 50 ? 'Fluid ' + (100 - v) + '%' : 'Particles ' + v + '%' }),
            ctl.heading('Color'),
            ctl.select('PARTICLE_COLOR_MODE', 'Color mode', PARTICLE_COLOR_MODES),
        ]),
        Object.assign(ctl.color('PARTICLE_COLOR', 'Single color'), { visible: () => config.PARTICLES && config.PARTICLE_COLOR_MODE === 'Single Color' }),
        ...shownIf(on('PARTICLES'), [
            ctl.slider('PARTICLE_INTENSITY', 'Brightness'),
            ctl.slider('PARTICLE_GLOW', 'Glow'),
            ctl.heading('Shape'),
            ctl.slider('PARTICLE_SIZE', 'Size'),
            ctl.slider('PARTICLE_LENGTH', 'Streak length'),
            ctl.toggle('PARTICLE_TRAILS', 'Trails'),
            ctl.heading('Movement'),
            ctl.slider('PARTICLE_SPEED', 'Speed'),
            ctl.slider('PARTICLE_DRAG', 'Slow down'),
            ctl.slider('PARTICLE_PUSH', 'Outward push'),
            ctl.slider('PARTICLE_TURBULENCE', 'Jitter'),
            ctl.slider('PARTICLE_ATTRACTION', 'Attraction'),
            ctl.toggle('PARTICLE_COLLISION', 'Collision'),
            ctl.heading('Where and how long'),
            ctl.slider('PARTICLE_SPREAD', 'Spread'),
            ctl.slider('PARTICLE_DENSITY', 'Density'),
            ctl.slider('PARTICLE_FADE', 'Fade'),
        ]),
    ];

    const text = [
        ctl.toggle('TEXT', 'Show text'),
        ctl.action('Edit text', editText, 'Type the words to show. New lines start a new row.', { icon: 'edit' }),
        ctl.action('Type into the fluid', toggleTyping,
            'Opens the keyboard. Every letter you type splashes into the fluid in its own color, and flows away. Done or Esc stops.',
            { icon: 'edit' }),
        ...shownIf(on('TEXT'), [
            ctl.select('TEXT_MODE', 'Behavior', TEXT_MODES),
            ctl.heading('Letters'),
            ctl.select('TEXT_FONT', 'Font', Object.keys(TEXT_FONTS)),
            ctl.slider('TEXT_SIZE', 'Size'),
            ctl.color('TEXT_COLOR', 'Color'),
            ctl.slider('TEXT_OPACITY', 'Opacity'),
            ctl.heading('Outline and glow'),
            ctl.toggle('TEXT_OUTLINE', 'Outline'),
        ]),
        ...shownIf(() => config.TEXT && config.TEXT_OUTLINE, [ctl.slider('TEXT_OUTLINE_THICKNESS', 'Outline width')]),
        ...shownIf(on('TEXT'), [ctl.toggle('TEXT_GLOW', 'Glow')]),
        ...shownIf(() => config.TEXT && config.TEXT_GLOW, [ctl.slider('TEXT_GLOW_INTENSITY', 'Glow strength')]),
        ...shownIf(on('TEXT'), [
            ctl.heading('Position'),
            ctl.slider('TEXT_X', 'Across'),
            ctl.slider('TEXT_Y', 'Down'),
            ctl.slider('TEXT_ROTATION', 'Rotation', { format: v => Math.round((v - 50) * 3.6) + '°' }),
        ]),
    ];

    const performance = [
        ctl.select('PERFORMANCE_MODE', 'Performance mode', Object.keys(PERFORMANCE_MODES), null, {
            chips: true,
            set: v => { applyPerformanceMode(v); showToast('Performance · ' + v); },
        }),
        ctl.toggle('BATTERY_SAVER', 'Battery saver'),
        ctl.toggle('ADAPTIVE_QUALITY', 'Adaptive quality'),
        ctl.heading('Detail'),
        ctl.toggle('PREMIUM', 'Premium rendering', () => { updateKeywords(); initFramebuffers(); }),
        ctl.select('DYE_RESOLUTION', 'Color sharpness', QUALITY_LEVELS, initFramebuffers),
        ctl.select('SIM_RESOLUTION', 'Motion detail', SIM_RESOLUTIONS, initFramebuffers),
        ctl.select('EFFECT_QUALITY', 'Effect quality', EFFECT_NAMES),
        ctl.slider('RENDER_SCALE', 'Render scale'),
        ctl.heading('Limits'),
        ctl.select('FPS_LIMIT', 'Frame rate limit', Object.keys(FPS_LIMITS)),
        ctl.select('PARTICLE_LIMIT', 'Particle limit', Object.keys(PARTICLE_AMOUNTS)),
    ];

    const capture = [
        ctl.action(platform.isNative ? 'Save image to gallery' : 'Save image', captureScreenshot,
            'Saves the picture as it is now, without the controls.', { icon: 'camera', primary: true }),
        ...(platform.canShare() ? [ctl.action('Share image', shareScreenshot, 'Sends the picture to another app.', { icon: 'share' })] : []),
        ctl.select('CAPTURE_RESOLUTION', 'Image size', CAPTURE_SIZES),
        ctl.toggle('TRANSPARENT', 'Transparent background in images'),
        ctl.heading('Video'),
        ctl.action('Record video', toggleRecording,
            (platform.isNative ? 'Records the fluid, without the controls, and saves it to your gallery.' : 'Records the fluid, without the controls, and saves it as a video.') +
            ' Keep painting while it records.', { icon: 'camera', disabled: () => !canRecordVideo() }),
        ctl.select('VIDEO_LENGTH', 'Video length', Object.keys(VIDEO_LENGTHS), null, { chips: true }),
        ctl.toggle('VIDEO_BLUR', 'Motion blur in videos'),
        ctl.heading('Living display'),
        ctl.toggle('SPLASHES', 'Gentle automatic splashes'),
        ctl.toggle('WALLPAPER_CLEAR', 'Start fresh when you come back'),
        ctl.action('Hide the controls', () => window.RipplUI.setHidden(true),
            'Shows only the fluid. Tap the small arrow at the bottom to bring the controls back.', { icon: 'hide' }),
        ...(!platform.isNative && canFullscreen() ? [ctl.action('Fullscreen', toggleFullscreen, 'Fills the whole screen, hiding the browser.', { icon: 'expand' })] : []),
        ...(platform.isIOS && !platform.isNative && !platform.isStandalone
            ? [ctl.action('Full screen on iPhone', showAddToHomeScreen, 'Add RIPPL Studio to your Home Screen to open it without the browser bars.', { icon: 'expand' })]
            : []),
        platform.isNative
            ? ctl.action('Set as live wallpaper', useAsWallpaper, 'Puts the look on screen now behind your home screen, as a moving wallpaper you can touch.', { icon: 'phone' })
            : ctl.action('Use as a live desktop background', useAsWallpaper, 'Makes a link to this look that a desktop wallpaper app can show as a moving background.', { icon: 'phone' }),
    ];

    const app = [
        ...(platform.hasHaptics ? [{ type: 'toggle', label: 'Haptic feedback',
          help: 'A light vibration when you tap a control.',
          get: () => deviceSettings.HAPTICS,
          set: v => { deviceSettings.HAPTICS = v; platform.setHaptics(v); } }] : []),
        { type: 'toggle', label: 'Random look at start',
          help: 'Opens with a different built-in preset every time. When off, RIPPL Studio reopens the last preset you used.',
          get: () => deviceSettings.RANDOM_START, set: v => { deviceSettings.RANDOM_START = v; } },
        { type: 'toggle', label: 'Keep the screen on',
          help: 'Stops the screen from dimming or locking while RIPPL Studio is open.',
          get: () => deviceSettings.KEEP_AWAKE, set: setKeepAwake },
        ...(platform.isNative ? [{ type: 'toggle', label: 'Microphone on the live wallpaper',
          help: 'Lets Sound reactive hear on the live wallpaper too. The microphone indicator then stays on while the home screen shows.',
          get: () => deviceSettings.WALLPAPER_MIC,
          set: v => { deviceSettings.WALLPAPER_MIC = v; } }] : []),
        ctl.heading('About'),
        ctl.action('About RIPPL Studio', showAbout, 'Version, credits and license.', { icon: 'logo' }),
        ctl.action('Privacy', showPrivacy, 'What RIPPL Studio does with your data: nothing leaves your device.', { icon: 'look' }),
    ];

    return [
        { id: 'presets', label: 'Presets', icon: 'presets', custom: 'presets',
          help: 'Saved looks. Tap one to use it; save your own from the current settings.' },
        { id: 'scene', label: 'Scene', icon: 'scene', sections: [
            { id: 'scene', label: 'Scene', controls: scene, help: 'What is happening on screen.' },
            { id: 'touch', label: 'Touch', controls: touch, help: 'What your fingers do to the fluid.' },
            { id: 'reacts', label: 'Reacts to', controls: reacts, help: 'What the fluid reacts to besides your fingers.' },
        ] },
        { id: 'color', label: 'Color', icon: 'palette', sections: [
            { id: 'palette', label: 'Palette', controls: palette, help: 'The colors the fluid is painted with.' },
            { id: 'background', label: 'Background', controls: background, help: 'What sits behind the fluid.' },
            { id: 'blacklight', label: 'Blacklight', controls: blacklight, help: 'Fluorescent paint under ultraviolet light.' },
        ] },
        { id: 'effects', label: 'Effects', icon: 'sparkle', sections: [
            { id: 'light', label: 'Light', controls: light, help: 'Glow and light that spills from the bright areas.' },
            { id: 'surface', label: 'Surface', controls: surface, help: 'How the surface of the fluid catches the light.' },
            { id: 'tone', label: 'Tone', controls: tone, help: 'Overall color and brightness of the picture.' },
            { id: 'stylize', label: 'Stylize', controls: stylize, help: 'Filters that change the style of the whole picture.' },
            { id: 'motion', label: 'Motion', controls: motion, help: 'Effects that follow movement.' },
        ] },
        { id: 'physics', label: 'Physics', icon: 'physics', sections: [
            { id: 'fluid', label: 'Fluid', controls: fluid, help: 'How the fluid itself behaves.' },
            { id: 'forces', label: 'Forces', controls: forces, help: 'Forces that act on the fluid without you touching it.' },
            { id: 'edges', label: 'Edges', controls: edges, help: 'What happens at the edges of the screen.' },
        ] },
        { id: 'layers', label: 'Layers', icon: 'layers', sections: [
            { id: 'particles', label: 'Particles', controls: parts, help: 'Small particles that ride on the fluid.' },
            { id: 'text', label: 'Text', controls: text, help: 'Words that paint into the fluid or stand in its way.' },
        ] },
        { id: 'system', label: 'System', icon: 'system', sections: [
            { id: 'performance', label: 'Performance', controls: performance, help: 'Trade picture quality against speed and battery.' },
            { id: 'capture', label: 'Capture', controls: capture, help: 'Save and share images, or let the app run as a display.' },
            { id: 'app', label: 'App', controls: app, help: 'Settings for the app itself.' },
        ] },
    ];
}

function startUI () {
    loadDeviceSettings();
    const builtinNow = () => isBuiltin(presetState.current);
    window.RipplUI.init({
        title: 'RIPPL STUDIO',
        startTab: 'scene',
        tabs: buildTabs(),
        dock: [
            { label: 'Presets', icon: 'presets', title: 'Presets', run: () => window.RipplUI.open('presets') },
            { label: 'Random',  icon: 'sparkle', title: 'Randomize the look (R)', run: randomizeConfig },
            { label: 'Controls', icon: 'controls', title: 'Open the controls', main: true },
            { label: () => config.PAUSED ? 'Resume' : 'Freeze', icon: () => config.PAUSED ? 'play' : 'pause',
              title: 'Freeze or resume (F)', run: toggleFreeze, on: () => config.PAUSED },
            { label: 'Capture', icon: 'camera', title: 'Save an image', run: captureScreenshot },
        ],
        headActions: [
            { label: 'Undo the last change', icon: 'undo', run: undo },
            { label: 'Redo', icon: 'redo', run: redo },
        ],
        presets: {
            names: presetNames,
            groups: () => PRESET_GROUPS,
            current: () => presetState.current,
            isBuiltin,
            preview: presetPreview,
            select: name => { selectPreset(name, true); showToast(name); },
            actions: [
                { label: 'Save this look', icon: 'save', run: presetSave, primary: true, wide: true,
                  help: 'Keeps the current settings as a new preset, leaving the others as they are. Once all ' + PRESET_SPACES + ' spaces are full, it asks which one to overwrite.' },
                { label: 'Rename', icon: 'edit', run: presetRenamePrompt, disabled: builtinNow, help: 'Gives the selected preset a new name.' },
                { label: 'Duplicate', icon: 'copy', run: presetClone, help: 'Makes a copy of the current settings as a new preset.' },
                { label: 'Share', icon: 'share', run: presetExport, help: 'Sends the selected preset to someone, as a file or as text.' },
                { label: 'Import', icon: 'open', run: presetImport, help: 'Adds a preset someone shared with you.' },
                { label: 'New blank', icon: 'plus', run: presetNew, help: 'Starts a new preset from the default settings.' },
                { label: 'Delete', icon: 'trash', run: presetDelete, danger: true, disabled: builtinNow, help: 'Removes the selected preset from this device.' },
                { label: 'Reset everything', icon: 'reset', run: resetSimulation, danger: true, wide: true,
                  help: 'Returns to the Default preset and clears the fluid. Undo brings your settings back.' },
            ],
        },
        status: () => presetState.current + ' · ' + config.SIM_MODE + ' · ' + perf.fps + ' fps',
        toast: showToast,
        dialogOpen: modalOpen,
        closeDialog: () => {
            if (modalOpen()) { closeModal(); return true; }
            if (typing.on) { stopTyping(); return true; }
            return false;
        },
    });
}

startUI();

function getWebGLContext (canvas) {
    const params = { alpha: true, depth: false, stencil: false, antialias: false, preserveDrawingBuffer: false };

    let gl = canvas.getContext('webgl2', params);
    const isWebGL2 = !!gl;
    if (!isWebGL2)
        gl = canvas.getContext('webgl', params) || canvas.getContext('experimental-webgl', params);
    if (!gl)
        fatal('Your browser or device doesn’t support WebGL, which RIPPL Studio needs to draw the simulation.');

    let halfFloat;
    let supportLinearFiltering;
    if (isWebGL2) {
        gl.getExtension('EXT_color_buffer_float');
        supportLinearFiltering = gl.getExtension('OES_texture_float_linear');
    } else {
        halfFloat = gl.getExtension('OES_texture_half_float');
        supportLinearFiltering = gl.getExtension('OES_texture_half_float_linear');
        if (!halfFloat)
            fatal('This device’s graphics don’t support the floating-point textures RIPPL Studio needs.');
    }

    gl.clearColor(0.0, 0.0, 0.0, 1.0);

    const halfFloatTexType = isWebGL2 ? gl.HALF_FLOAT : halfFloat.HALF_FLOAT_OES;
    let formatRGBA;
    let formatRG;
    let formatR;

    if (isWebGL2)
    {
        formatRGBA = getSupportedFormat(gl, gl.RGBA16F, gl.RGBA, halfFloatTexType);
        formatRG = getSupportedFormat(gl, gl.RG16F, gl.RG, halfFloatTexType);
        formatR = getSupportedFormat(gl, gl.R16F, gl.RED, halfFloatTexType);
    }
    else
    {
        formatRGBA = getSupportedFormat(gl, gl.RGBA, gl.RGBA, halfFloatTexType);
        formatRG = getSupportedFormat(gl, gl.RGBA, gl.RGBA, halfFloatTexType);
        formatR = getSupportedFormat(gl, gl.RGBA, gl.RGBA, halfFloatTexType);
    }
    if (!formatRGBA || !formatRG || !formatR)
        fatal('This device’s graphics can’t draw into the floating-point textures RIPPL Studio needs.');

    return {
        gl,
        ext: {
            formatRGBA,
            formatRG,
            formatR,
            halfFloatTexType,
            supportLinearFiltering
        }
    };
}

// Shows a readable message on the page and stops the script
function fatal (message) {
    const inApp = !!(window.RipplNative && window.RipplNative.isNative);
    showFatal(message + (inApp
        ? ' Updating “Android System WebView” from the Play Store usually fixes this.'
        : ' Try a recent version of Chrome, Firefox or Safari.'));
    throw new Error(message);
}

// Covers the app with a readable message
function showFatal (text) {
    const box = document.createElement('div');
    box.setAttribute('role', 'alert');
    box.className = 'rs-fatal';
    box.textContent = text;
    document.body.appendChild(box);
}

function getSupportedFormat (gl, internalFormat, format, type)
{
    if (!supportRenderTextureFormat(gl, internalFormat, format, type))
    {
        switch (internalFormat)
        {
            case gl.R16F:
                return getSupportedFormat(gl, gl.RG16F, gl.RG, type);
            case gl.RG16F:
                return getSupportedFormat(gl, gl.RGBA16F, gl.RGBA, type);
            default:
                return null;
        }
    }

    return {
        internalFormat,
        format
    }
}

function supportRenderTextureFormat (gl, internalFormat, format, type) {
    let texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, internalFormat, 4, 4, 0, format, type, null);

    let fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);

    let status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.deleteFramebuffer(fbo);
    gl.deleteTexture(texture);
    return status == gl.FRAMEBUFFER_COMPLETE;
}

function isMobile () {
    return /Mobi|Android/i.test(navigator.userAgent);
}

// Renders the current frame at the chosen image size and hands back a PNG
function captureImage () {
    let res = getResolution(config.CAPTURE_RESOLUTION);
    let target = createFBO(res.width, res.height, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, gl.NEAREST);
    render(target);

    let texture = framebufferToTexture(target);
    texture = normalizeTexture(texture, target.width, target.height);

    destroyFBO(target);

    let captureCanvas = textureToCanvas(texture, target.width, target.height);
    return new Promise((resolve, reject) => {
        captureCanvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('The image could not be created')), 'image/png');
    });
}

function captureName (extension) {
    const d = new Date();
    const two = n => ('0' + n).slice(-2);
    return 'rippl-' + d.getFullYear() + two(d.getMonth() + 1) + two(d.getDate()) + '-' +
           two(d.getHours()) + two(d.getMinutes()) + two(d.getSeconds()) + '.' + (extension || 'png');
}

let captureBusy = false;

function exportImage (send, messages) {
    if (captureBusy) return;
    captureBusy = true;
    captureImage()
        .then(blob => send(blob, captureName()))
        .then(result => { if (messages[result]) showToast(messages[result]); })
        .catch(e => {
            console.error(e);
            showToast('Couldn’t save the image · try a smaller image size');
        })
        .then(() => { captureBusy = false; });
}

function captureScreenshot () {
    exportImage((blob, name) => platform.saveImage(blob, name),
        { saved: 'Saved to your gallery', downloaded: 'Image saved' });
}

function shareScreenshot () {
    exportImage((blob, name) => platform.shareFile(blob, name, 'Made with RIPPL Studio'),
        { downloaded: 'Image saved' });
}

// ---------- Video recording ----------

// The screen is recorded as it is drawn (filters, echoes and particles included, controls not)
// MP4 first: it plays everywhere and the gallery and Photos accept it; WebM where that's all there is
const VIDEO_FORMATS = [
    ['video/mp4;codecs=avc1.42E01F', 'mp4'], ['video/mp4;codecs=avc1', 'mp4'], ['video/mp4', 'mp4'],
    ['video/webm;codecs=vp9', 'webm'], ['video/webm;codecs=vp8', 'webm'], ['video/webm', 'webm'],
];
const VIDEO_BITRATE = 6000000;

function videoFormat () {
    if (typeof window.MediaRecorder !== 'function' || typeof canvas.captureStream !== 'function') return null;
    const supported = type => {
        try { return typeof MediaRecorder.isTypeSupported !== 'function' || MediaRecorder.isTypeSupported(type); }
        catch (e) { return false; }
    };
    const found = VIDEO_FORMATS.find(([type]) => supported(type));
    return found ? { type: found[0], ext: found[1] } : null;
}

function canRecordVideo () {
    return !!videoFormat();
}

function isRecording () {
    return !!recording.recorder;
}

function toggleRecording () {
    if (isRecording()) stopRecording();
    else startRecording();
}

function startRecording () {
    if (isRecording()) return;
    if (recording.saving) { showToast('Still saving the last video'); return; }
    const format = videoFormat();
    if (!format) { showToast('Video recording isn’t available in this browser'); return; }
    let recorder;
    try {
        const stream = canvas.captureStream(30);
        recorder = new MediaRecorder(stream, { mimeType: format.type, videoBitsPerSecond: VIDEO_BITRATE });
    } catch (e) {
        console.error(e);
        showToast('Couldn’t start recording');
        return;
    }
    recording.recorder = recorder;
    recording.chunks = [];
    recording.started = null;
    recording.length = VIDEO_LENGTHS[config.VIDEO_LENGTH] || 10;
    recording.type = format.type.split(';')[0];
    recording.ext = format.ext;
    recording.blur = !!config.VIDEO_BLUR;
    recorder.ondataavailable = e => { if (e.data && e.data.size) recording.chunks.push(e.data); };
    recorder.onstop = finishRecording;
    recorder.onerror = e => { console.error(e && e.error || e); stopRecording(); };
    try {
        recorder.start(1000);
    } catch (e) {
        console.error(e);
        recording.recorder = null;
        recording.blur = false;
        showToast('Couldn’t start recording');
        return;
    }
    if (window.RipplUI.isOpen()) window.RipplUI.close();
    recording.bar = liveBar('rec', 'Stop', stopRecording);
    updateRecordingBar(0);
    refreshGUI();
}

function stopRecording () {
    const recorder = recording.recorder;
    if (!recorder) return;
    if (recorder.state !== 'inactive') {
        try { recorder.stop(); return; } catch (e) { console.error(e); }
    }
    finishRecording();
}

function finishRecording () {
    if (!recording.recorder) return;
    recording.recorder = null;
    recording.blur = false;
    removeLiveBar(recording.bar);
    recording.bar = null;
    const blob = new Blob(recording.chunks, { type: recording.type });
    recording.chunks = [];
    refreshGUI();
    if (!blob.size) {
        showToast('Nothing was recorded · try again');
        return;
    }
    recording.saving = true;
    showToast('Saving the video…');
    Promise.resolve()
        .then(() => platform.saveVideo(blob, captureName(recording.ext)))
        .then(result => {
            const messages = { saved: 'Video saved to your gallery', downloaded: 'Video saved' };
            if (messages[result]) showToast(messages[result]);
        })
        .catch(e => {
            console.error(e);
            showToast('Couldn’t save the video · try a shorter one');
        })
        .then(() => { recording.saving = false; });
}

// Runs every frame: counts down and stops at the chosen length
function updateRecording (now) {
    if (!isRecording()) return;
    if (recording.started == null) recording.started = now;
    const elapsed = (now - recording.started) / 1000;
    if (elapsed >= recording.length) {
        stopRecording();
        return;
    }
    updateRecordingBar(elapsed);
}

function updateRecordingBar (elapsed) {
    if (!recording.bar) return;
    const left = Math.max(1, Math.ceil(recording.length - elapsed));
    const text = 'Recording · ' + left + ' s';
    if (recording.bar.text.textContent !== text) recording.bar.text.textContent = text;
}

// Small bars at the top of the screen for things that are running (recording, typing)
function liveBar (kind, buttonLabel, onButton, onBar) {
    let host = document.getElementById('live-bars');
    if (!host) {
        host = document.createElement('div');
        host.id = 'live-bars';
        host.className = 'live-bars';
        document.body.appendChild(host);
    }
    const el = document.createElement('div');
    el.className = 'live-bar ' + kind;
    el.setAttribute('role', 'status');
    const dot = document.createElement('span');
    dot.className = 'live-dot';
    dot.setAttribute('aria-hidden', 'true');
    const text = document.createElement('span');
    text.className = 'live-text';
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'live-button';
    button.textContent = buttonLabel;
    button.addEventListener('click', e => { e.stopPropagation(); onButton(); });
    if (onBar) {
        text.setAttribute('role', 'button');
        text.tabIndex = 0;
        text.addEventListener('click', onBar);
    }
    el.append(dot, text, button);
    host.appendChild(el);
    return { el, text, button };
}

function removeLiveBar (bar) {
    if (bar && bar.el) bar.el.remove();
}

// Out of sight the screen stops drawing, so whatever was recorded is saved
document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') stopRecording();
});

function framebufferToTexture (target) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo);
    let length = target.width * target.height * 4;
    let texture = new Uint8Array(length);
    gl.readPixels(0, 0, target.width, target.height, gl.RGBA, gl.UNSIGNED_BYTE, texture);
    return texture;
}

function normalizeTexture (texture, width, height) {
    let result = new Uint8Array(texture.length);
    let id = 0;
    for (let i = height - 1; i >= 0; i--) {
        for (let j = 0; j < width; j++) {
            let nid = i * width * 4 + j * 4;
            result[nid + 0] = texture[id + 0];
            result[nid + 1] = texture[id + 1];
            result[nid + 2] = texture[id + 2];
            result[nid + 3] = texture[id + 3];
            id += 4;
        }
    }
    return result;
}

function textureToCanvas (texture, width, height) {
    let captureCanvas = document.createElement('canvas');
    let ctx = captureCanvas.getContext('2d');
    captureCanvas.width = width;
    captureCanvas.height = height;

    let imageData = ctx.createImageData(width, height);
    imageData.data.set(texture);
    ctx.putImageData(imageData, 0, 0);

    return captureCanvas;
}

class Material {
    constructor (vertexShader, fragmentShaderSource) {
        this.vertexShader = vertexShader;
        this.fragmentShaderSource = fragmentShaderSource;
        this.programs = [];
        this.activeProgram = null;
        this.uniforms = [];
    }

    setKeywords (keywords) {
        let hash = keywords.join('|');

        let program = this.programs[hash];
        if (program == null)
        {
            let fragmentShader = compileShader(gl.FRAGMENT_SHADER, this.fragmentShaderSource, keywords);
            program = createProgram(this.vertexShader, fragmentShader);
            this.programs[hash] = program;
        }

        if (program == this.activeProgram) return;

        this.uniforms = getUniforms(program);
        this.activeProgram = program;
    }

    bind () {
        gl.useProgram(this.activeProgram);
    }
}

class Program {
    constructor (vertexShader, fragmentShader) {
        this.uniforms = {};
        this.program = createProgram(vertexShader, fragmentShader);
        // These are the simulation itself; without one of them nothing sensible can be drawn
        if (!gl.getProgramParameter(this.program, gl.LINK_STATUS))
            fatal('This device’s graphics couldn’t prepare the simulation.');
        this.uniforms = getUniforms(this.program);
    }

    bind () {
        gl.useProgram(this.program);
    }
}

function createProgram (vertexShader, fragmentShader) {
    let program = gl.createProgram();
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS))
        console.trace(gl.getProgramInfoLog(program));

    return program;
}

function getUniforms (program) {
    let uniforms = [];
    let uniformCount = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < uniformCount; i++) {
        let uniformName = gl.getActiveUniform(program, i).name;
        uniforms[uniformName] = gl.getUniformLocation(program, uniformName);
    }
    return uniforms;
}

function compileShader (type, source, keywords) {
    source = addKeywords(source, keywords);

    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);

    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
        console.trace(gl.getShaderInfoLog(shader));

    return shader;
};

function addKeywords (source, keywords) {
    if (keywords == null) return source;
    let keywordsString = '';
    keywords.forEach(keyword => {
        keywordsString += '#define ' + keyword + '\n';
    });
    return keywordsString + source;
}

const baseVertexShader = compileShader(gl.VERTEX_SHADER, `
    precision highp float;

    attribute vec2 aPosition;
    varying vec2 vUv;
    varying vec2 vL;
    varying vec2 vR;
    varying vec2 vT;
    varying vec2 vB;
    uniform vec2 texelSize;

    void main () {
        vUv = aPosition * 0.5 + 0.5;
        vL = vUv - vec2(texelSize.x, 0.0);
        vR = vUv + vec2(texelSize.x, 0.0);
        vT = vUv + vec2(0.0, texelSize.y);
        vB = vUv - vec2(0.0, texelSize.y);
        gl_Position = vec4(aPosition, 0.0, 1.0);
    }
`);

const blurVertexShader = compileShader(gl.VERTEX_SHADER, `
    precision highp float;

    attribute vec2 aPosition;
    varying vec2 vUv;
    varying vec2 vL;
    varying vec2 vR;
    uniform vec2 texelSize;

    void main () {
        vUv = aPosition * 0.5 + 0.5;
        float offset = 1.33333333;
        vL = vUv - texelSize * offset;
        vR = vUv + texelSize * offset;
        gl_Position = vec4(aPosition, 0.0, 1.0);
    }
`);

const blurShader = compileShader(gl.FRAGMENT_SHADER, `
    precision mediump float;
    precision mediump sampler2D;

    varying vec2 vUv;
    varying vec2 vL;
    varying vec2 vR;
    uniform sampler2D uTexture;

    void main () {
        vec4 sum = texture2D(uTexture, vUv) * 0.29411764;
        sum += texture2D(uTexture, vL) * 0.35294117;
        sum += texture2D(uTexture, vR) * 0.35294117;
        gl_FragColor = sum;
    }
`);

const copyShader = compileShader(gl.FRAGMENT_SHADER, `
    precision mediump float;
    precision mediump sampler2D;

    varying highp vec2 vUv;
    uniform sampler2D uTexture;

    void main () {
        gl_FragColor = texture2D(uTexture, vUv);
    }
`);

const clearShader = compileShader(gl.FRAGMENT_SHADER, `
    precision mediump float;
    precision mediump sampler2D;

    varying highp vec2 vUv;
    uniform sampler2D uTexture;
    uniform float value;

    void main () {
        gl_FragColor = value * texture2D(uTexture, vUv);
    }
`);

const checkerboardShader = compileShader(gl.FRAGMENT_SHADER, `
    precision highp float;
    precision highp sampler2D;

    varying vec2 vUv;
    uniform sampler2D uTexture;
    uniform float aspectRatio;

    #define SCALE 25.0

    void main () {
        vec2 uv = floor(vUv * SCALE * vec2(aspectRatio, 1.0));
        float v = mod(uv.x + uv.y, 2.0);
        v = v * 0.1 + 0.8;
        gl_FragColor = vec4(vec3(v), 1.0);
    }
`);

const backgroundShader = compileShader(gl.FRAGMENT_SHADER, `
    precision highp float;

    varying vec2 vUv;
    uniform vec3 top;
    uniform vec3 bottom;
    uniform vec3 glow;
    uniform float aspectRatio;
    uniform float brightness;
    uniform float opacity;
    uniform sampler2D uBlur;
    uniform float blurAmount;

    void main () {
        vec3 c = mix(bottom, top, smoothstep(0.0, 1.0, vUv.y));
        vec2 p = (vUv - 0.5) * vec2(aspectRatio, 1.0);
        float r = length(p);
        c += glow * exp(-r * r * 3.0);
        c *= 1.0 - 0.35 * smoothstep(0.45, 1.2, r);
        float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
        c += (n - 0.5) / 255.0;
        c = c * brightness + vec3(max(brightness - 1.0, 0.0) * 0.12);
        // Background blur: a soft, out-of-focus copy of the fluid behind it
        c += texture2D(uBlur, vUv).rgb * blurAmount;
        gl_FragColor = vec4(max(c, 0.0) * opacity, opacity);
    }
`);

// Catmull-Rom (bicubic) sampling in nine filtered taps: sharper than plain bilinear filtering, so fine
// wisps stay crisp as they move and as they are scaled up to the screen. The result is held between
// its four nearest texels, so it never rings or overshoots.
const CUBIC_GLSL = `
    vec4 cubic (sampler2D sam, vec2 uv, vec2 tsize) {
        vec2 pos = uv / tsize;
        vec2 p1 = floor(pos - 0.5) + 0.5;
        vec2 f = pos - p1;
        vec2 w0 = f * (-0.5 + f * (1.0 - 0.5 * f));
        vec2 w1 = 1.0 + f * f * (-2.5 + 1.5 * f);
        vec2 w2 = f * (0.5 + f * (2.0 - 1.5 * f));
        vec2 w3 = f * f * (-0.5 + 0.5 * f);
        vec2 w12 = w1 + w2;
        vec2 p0 = (p1 - 1.0) * tsize;
        vec2 p3 = (p1 + 2.0) * tsize;
        vec2 pm = (p1 + w2 / w12) * tsize;
        vec4 r = (texture2D(sam, vec2(p0.x, p0.y)) * w0.x + texture2D(sam, vec2(pm.x, p0.y)) * w12.x + texture2D(sam, vec2(p3.x, p0.y)) * w3.x) * w0.y
               + (texture2D(sam, vec2(p0.x, pm.y)) * w0.x + texture2D(sam, vec2(pm.x, pm.y)) * w12.x + texture2D(sam, vec2(p3.x, pm.y)) * w3.x) * w12.y
               + (texture2D(sam, vec2(p0.x, p3.y)) * w0.x + texture2D(sam, vec2(pm.x, p3.y)) * w12.x + texture2D(sam, vec2(p3.x, p3.y)) * w3.x) * w3.y;
        vec2 c = p1 * tsize;
        vec4 a = texture2D(sam, c);
        vec4 b = texture2D(sam, c + vec2(tsize.x, 0.0));
        vec4 d = texture2D(sam, c + vec2(0.0, tsize.y));
        vec4 e = texture2D(sam, c + tsize);
        return clamp(r, min(min(a, b), min(d, e)), max(max(a, b), max(d, e)));
    }
`;

// Under one 8-bit step of fixed noise breaks up the bands smooth dark gradients otherwise show;
// it fades out toward pure black, so black stays black
const DITHER_GLSL = `
    float ditherNoise (vec2 p) {
        float a = fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
        float b = fract(sin(dot(p, vec2(39.3468, 11.1351))) * 24634.6345);
        return a + b - 1.0;
    }
`;

const displayShaderSource = `
    precision highp float;
    #define SOFT_KNEE 0.7
    precision highp sampler2D;

    varying vec2 vUv;
    varying vec2 vL;
    varying vec2 vR;
    varying vec2 vT;
    varying vec2 vB;
    uniform sampler2D uTexture;
    uniform sampler2D uBloom;
    uniform sampler2D uSunrays;
    uniform sampler2D uDithering;
    uniform sampler2D uGlow;
    uniform vec2 ditherScale;
    uniform vec2 texelSize;
    uniform float specularPower;
    uniform float specularStrength;
    uniform float refraction;
    uniform float reflection;
    uniform float transparency;
    uniform float exposure;
    uniform float depth;
    uniform float glowIntensity;
    uniform float flareStyle;
    uniform float blIntensity;
    uniform float fluorescence;
    uniform float uvTint;
    uniform vec3 uvColor;
    uniform vec3 envTop;
    uniform vec3 envBottom;
    uniform float fluidAmount;
    uniform vec2 dyeTexel;
${CUBIC_GLSL}
${DITHER_GLSL}
    #if defined(SHADING) || defined(SPECULAR) || defined(REFRACTION) || defined(REFLECTION) || defined(DEPTH) || defined(BLACKLIGHT)
    #define NEEDS_NORMAL
    #endif

    vec3 linearToGamma (vec3 color) {
        color = max(color, vec3(0));
        return max(1.055 * pow(color, vec3(0.416666667)) - 0.055, vec3(0));
    }

    float maxc (vec3 c) {
        return max(c.r, max(c.g, c.b));
    }

    #ifdef FLARE
    float ghostWeight (vec2 o, float power) {
        return pow(max(1.0 - length(vec2(0.5) - o) / 0.7071, 0.0), power);
    }

    vec3 flare (vec2 uv) {
        vec2 tc = vec2(1.0) - uv;
        vec2 toC = vec2(0.5) - tc;
        vec3 res = vec3(0.0);
        if (flareStyle < 0.5) {
            // Soft: a few wide, gentle ghosts
            for (int i = 0; i < 4; i++) {
                vec2 o = tc + toC * 0.45 * float(i);
                res += texture2D(uBloom, o).rgb * ghostWeight(o, 6.0);
            }
            res *= 0.35;
        } else if (flareStyle < 1.5) {
            // Sharp: a chain of crisp ghosts with color fringing
            for (int i = 0; i < 7; i++) {
                vec2 o = tc + toC * 0.28 * float(i);
                float w = ghostWeight(o, 10.0);
                res.r += texture2D(uBloom, o + toC * 0.012).r * w;
                res.g += texture2D(uBloom, o).g * w;
                res.b += texture2D(uBloom, o - toC * 0.012).b * w;
            }
            res *= 0.6;
        } else if (flareStyle < 2.5) {
            // Radial: a halo ring around the center
            vec2 hv = normalize(toC + vec2(1e-5)) * 0.42;
            vec2 o = tc + hv;
            res = texture2D(uBloom, o).rgb * ghostWeight(o, 4.0) * 0.9;
            vec2 o2 = tc + hv * 0.6;
            res += texture2D(uBloom, o2).rgb * ghostWeight(o2, 4.0) * vec3(0.6, 0.8, 1.0) * 0.4;
        } else {
            // Cinematic: blue anamorphic horizontal streaks
            for (int i = -6; i <= 6; i++) {
                float f = float(i);
                res += texture2D(uBloom, uv + vec2(f * 0.035, 0.0)).rgb * exp(-abs(f) * 0.35);
            }
            res *= vec3(0.35, 0.55, 1.0) * 0.35;
        }
        return res;
    }
    #endif

    void main () {
        vec2 uv = vUv;
        vec3 n = vec3(0.0, 0.0, 1.0);
        float edge = 0.0;

    #ifdef NEEDS_NORMAL
    #ifdef PREMIUM
        // Slopes measured one color texel apart give smooth, rounded lighting instead of
        // the faint blocky facets of measuring between screen pixels
        vec3 lc = texture2D(uTexture, vUv - vec2(dyeTexel.x, 0.0)).rgb;
        vec3 rc = texture2D(uTexture, vUv + vec2(dyeTexel.x, 0.0)).rgb;
        vec3 tc = texture2D(uTexture, vUv + vec2(0.0, dyeTexel.y)).rgb;
        vec3 bc = texture2D(uTexture, vUv - vec2(0.0, dyeTexel.y)).rgb;
        float nz = length(dyeTexel);
    #else
        vec3 lc = texture2D(uTexture, vL).rgb;
        vec3 rc = texture2D(uTexture, vR).rgb;
        vec3 tc = texture2D(uTexture, vT).rgb;
        vec3 bc = texture2D(uTexture, vB).rgb;
        float nz = length(texelSize);
    #endif

        float dx = length(rc) - length(lc);
        float dy = length(tc) - length(bc);

        n = normalize(vec3(dx, dy, nz));
        edge = length(vec2(dx, dy));
    #endif

    #ifdef REFRACTION
        uv += n.xy * refraction;
    #endif

    #ifdef PREMIUM
        vec3 c = max(cubic(uTexture, uv, dyeTexel).rgb, 0.0) * fluidAmount;
    #else
        vec3 c = texture2D(uTexture, uv).rgb * fluidAmount;
    #endif
        float presence = clamp(maxc(c) * 3.0, 0.0, 1.0);

    #ifdef SHADING
        float diffuse = clamp(dot(n, vec3(0.0, 0.0, 1.0)) + 0.7, 0.7, 1.0);
        c *= diffuse;
    #endif

    #ifdef DEPTH
        vec3 ld = normalize(vec3(-0.5, 0.6, 1.0));
        c *= mix(1.0, clamp(dot(n, ld) * 1.4 - 0.15, 0.25, 1.3), depth);
    #endif

    #ifdef SPECULAR
        vec3 L = normalize(vec3(-0.6, 0.7, 0.45));
        vec3 H = normalize(L + vec3(0.0, 0.0, 1.0));
        float spec = pow(max(dot(n, H), 0.0), specularPower) - pow(H.z, specularPower);
        c += vec3(max(spec, 0.0) * specularStrength) * presence;
    #endif

    #ifdef REFLECTION
        vec3 R = reflect(vec3(0.0, 0.0, -1.0), n);
        vec3 env = mix(envBottom, envTop, smoothstep(-0.6, 0.8, R.y));
        env += vec3(1.0) * pow(max(dot(R, normalize(vec3(-0.4, 0.7, 0.6))), 0.0), 24.0);
        float fres = pow(1.0 - clamp(n.z, 0.0, 1.0), 1.5);
        c += env * reflection * (0.15 + 0.85 * fres) * presence;
    #endif

    #if defined(BLOOM) || defined(FLARE)
        vec3 bloom = texture2D(uBloom, vUv).rgb * fluidAmount;
    #endif

    #ifdef SUNRAYS
        float sunrays = texture2D(uSunrays, vUv).r;
        c *= sunrays;
    #if defined(BLOOM) || defined(FLARE)
        bloom *= sunrays;
    #endif
    #endif

    #ifdef BLOOM
        float noise = texture2D(uDithering, vUv * ditherScale).r;
        noise = noise * 2.0 - 1.0;
        bloom += noise / 255.0;
        bloom = linearToGamma(bloom);
        c += bloom;
    #endif

    #ifdef GLOW
        c += texture2D(uGlow, vUv).rgb * glowIntensity;
    #endif

    #ifdef FLARE
        c += linearToGamma(flare(vUv));
    #endif

    #ifdef BLACKLIGHT
        float lumMax = maxc(c);
        c = mix(c, uvColor * lumMax * 1.2, uvTint);
        float lum = dot(c, vec3(0.2126, 0.7152, 0.0722));
        c = max(mix(vec3(lum), c, 1.0 + 0.9 * blIntensity), 0.0) * (0.9 + 0.7 * fluorescence);
        vec3 hue = c / max(maxc(c), 1e-4);
        c += hue * clamp(edge * 120.0, 0.0, 1.0) * fluorescence * 0.6 * clamp(lumMax * 4.0, 0.0, 1.0);
    #endif

        c *= exposure;
    #ifdef SOFT_HIGHLIGHTS
        // Everything adds up (color, glow, bloom, flare), so bright spots easily pass full strength.
        // Above the knee the brightest channel is compressed smoothly toward 1 and the color scaled
        // with it, so it keeps its hue; very bright light also turns gently toward white, as in a photo.
        float peak = max(c.r, max(c.g, c.b));
        if (peak > SOFT_KNEE) {
            float x = (peak - SOFT_KNEE) / (1.0 - SOFT_KNEE);
            float mapped = SOFT_KNEE + (1.0 - SOFT_KNEE) * x / (1.0 + x);
            c = mix(c * (mapped / peak), vec3(mapped), clamp((peak - 1.0) * 0.06, 0.0, 0.3));
        }
    #endif
        float a = max(c.r, max(c.g, c.b));
        c *= 1.0 - transparency * 0.8;
        a *= 1.0 - transparency;

    #ifdef DEPTH
        // Drop shadow cast onto the background (light from the top left)
        float sh = length(texture2D(uTexture, vUv + vec2(-0.006, 0.008)).rgb);
        a += clamp(sh * 2.0, 0.0, 1.0) * depth * 0.55 * (1.0 - clamp(a, 0.0, 1.0));
    #endif

        c += ditherNoise(gl_FragCoord.xy) / 255.0 * smoothstep(0.0, 0.03, a);
        gl_FragColor = vec4(c, a);
    }
`;

const postShaderSource = `
    precision highp float;
    precision highp sampler2D;

    varying vec2 vUv;
    uniform sampler2D uFrame;
    uniform sampler2D uHistory;
    uniform vec2 resolution;
    uniform float time;
    uniform vec2 shake;
    uniform float pixelSize;
    uniform float caAmount;
    uniform float fringeAmount;
    uniform float blurAmount;
    uniform float sharpenAmount;
    uniform float saturation;
    uniform float contrast;
    uniform float variation;
    uniform float gammaMode;
    uniform float motionMix;
    uniform float motionStyle;
${DITHER_GLSL}
    float hash (vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
    }

    float noise (vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
                   mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
    }

    vec3 hueRotate (vec3 c, float a) {
        vec3 k = vec3(0.57735);
        float ca = cos(a);
        return c * ca + cross(k, c) * sin(a) + k * dot(k, c) * (1.0 - ca);
    }

    float luma (vec3 c) {
        return dot(c, vec3(0.2126, 0.7152, 0.0722));
    }

    vec3 sampleColor (vec2 uv) {
    #ifdef CHROMA
        vec2 off = vec2(caAmount, 0.0) + (uv - 0.5) * fringeAmount;
        return vec3(texture2D(uFrame, uv + off).r, texture2D(uFrame, uv).g, texture2D(uFrame, uv - off).b);
    #else
        return texture2D(uFrame, uv).rgb;
    #endif
    }

    void main () {
        vec2 uv = vUv;
        vec2 px = 1.0 / resolution;

    #ifdef SHAKE
        uv = (uv - 0.5) * 0.97 + 0.5 + shake;
    #endif

    #ifdef PIXELATE
        vec2 cells = resolution / pixelSize;
        uv = (floor(uv * cells) + 0.5) / cells;
    #endif

        vec3 c = sampleColor(uv);

    #ifdef BLUR
        vec3 s = vec3(0.0);
        for (int i = 0; i < 8; i++) {
            float a = float(i) * 0.7853982;
            vec2 d = vec2(cos(a), sin(a)) * px * blurAmount;
            s += texture2D(uFrame, uv + d).rgb * 0.6 + texture2D(uFrame, uv + d * 2.0).rgb * 0.3;
        }
        c = (c + s) / (1.0 + 8.0 * 0.9);
    #endif

    #ifdef SHARPEN
        vec3 nb = (texture2D(uFrame, uv + vec2(px.x, 0.0)).rgb + texture2D(uFrame, uv - vec2(px.x, 0.0)).rgb
                 + texture2D(uFrame, uv + vec2(0.0, px.y)).rgb + texture2D(uFrame, uv - vec2(0.0, px.y)).rgb) * 0.25;
        c += (c - nb) * sharpenAmount;
    #endif

    #ifdef EMBOSS
        float e = luma(texture2D(uFrame, uv + px * 1.5).rgb) - luma(texture2D(uFrame, uv - px * 1.5).rgb);
        e *= 4.0;
        c = c * (1.0 + e * 1.5) + vec3(max(e, 0.0)) * 0.25;
    #endif

    #ifdef NEON
        float tl = luma(texture2D(uFrame, uv + vec2(-px.x, px.y) * 1.5).rgb);
        float tm = luma(texture2D(uFrame, uv + vec2(0.0, px.y) * 1.5).rgb);
        float tr = luma(texture2D(uFrame, uv + vec2(px.x, px.y) * 1.5).rgb);
        float ml = luma(texture2D(uFrame, uv + vec2(-px.x, 0.0) * 1.5).rgb);
        float mr = luma(texture2D(uFrame, uv + vec2(px.x, 0.0) * 1.5).rgb);
        float bl = luma(texture2D(uFrame, uv + vec2(-px.x, -px.y) * 1.5).rgb);
        float bm = luma(texture2D(uFrame, uv + vec2(0.0, -px.y) * 1.5).rgb);
        float br = luma(texture2D(uFrame, uv + vec2(px.x, -px.y) * 1.5).rgb);
        float gx = (tr + 2.0 * mr + br) - (tl + 2.0 * ml + bl);
        float gy = (tl + 2.0 * tm + tr) - (bl + 2.0 * bm + br);
        float g = length(vec2(gx, gy));
        vec3 hue = c / max(max(c.r, max(c.g, c.b)), 0.05);
        c = c * 0.25 + hue * smoothstep(0.02, 0.25, g) * 1.6;
    #endif

    #ifdef GRADE
        c = mix(vec3(luma(c)), c, saturation);
        c = (c - 0.5) * contrast + 0.5;
        if (variation > 0.0) {
            float nz = noise(uv * 3.0 + vec2(time * 0.07, -time * 0.05));
            c = hueRotate(c, (nz - 0.5) * 6.2831853 * variation);
        }
        c = max(c, 0.0);
    #endif

    #ifdef GAMMA
        c = max(c, 0.0);
        if (gammaMode < 0.5) {
            c = pow(c, vec3(0.9));
        } else if (gammaMode < 1.5) {
            c = pow(1.0 - exp(-c * 1.8), vec3(0.8));
        } else if (gammaMode < 2.5) {
            c = pow(c, vec3(1.5)) * 0.9;
        } else {
            c = (c * (2.51 * c + 0.03)) / (c * (2.43 * c + 0.59) + 0.14);
            c = mix(c * vec3(0.92, 1.02, 1.06), c * vec3(1.08, 1.0, 0.9), smoothstep(0.2, 0.8, luma(c)));
        }
    #endif

    #ifdef FILM
        c *= vec3(1.06, 1.0, 0.92);
        c *= mix(0.55, 1.0, smoothstep(0.95, 0.35, length(vUv - 0.5)));
        c += (hash(vUv * resolution + vec2(time * 61.0, time * 37.0)) - 0.5) * 0.06;
    #endif

    #ifdef INVERT
        c = 1.0 - clamp(c, 0.0, 1.0);
    #endif

    #ifdef MOTION
        vec2 huv = vUv;
        if (motionStyle > 0.5 && motionStyle < 1.5) {
            // Fluid: echoes drift and slowly rotate
            vec2 d = vUv - 0.5;
            float a = 0.012 * sin(time * 0.3);
            huv = 0.5 + vec2(d.x * cos(a) - d.y * sin(a), d.x * sin(a) + d.y * cos(a)) * 0.996 + vec2(0.0, 0.0012);
        } else if (motionStyle > 1.5) {
            // Dramatic: echoes zoom outward like a tunnel and shift hue
            huv = 0.5 + (vUv - 0.5) * 0.985;
        }
        vec3 h = texture2D(uHistory, huv).rgb;
        if (motionStyle > 1.5) h = hueRotate(h, 0.06);
        c = max(c, h * motionMix);
    #endif

        c += ditherNoise(gl_FragCoord.xy + 0.5) / 255.0 * smoothstep(0.0, 0.03, max(c.r, max(c.g, c.b)));
        gl_FragColor = vec4(clamp(c, 0.0, 1.0), texture2D(uFrame, vUv).a);
    }
`;


const bloomPrefilterShader = compileShader(gl.FRAGMENT_SHADER, `
    precision mediump float;
    precision mediump sampler2D;

    varying vec2 vUv;
    uniform sampler2D uTexture;
    uniform vec3 curve;
    uniform float threshold;

    void main () {
        vec3 c = texture2D(uTexture, vUv).rgb;
        float br = max(c.r, max(c.g, c.b));
        float rq = clamp(br - curve.x, 0.0, curve.y);
        rq = curve.z * rq * rq;
        c *= max(rq, br - threshold) / max(br, 0.0001);
        gl_FragColor = vec4(c, 0.0);
    }
`);

const bloomBlurShader = compileShader(gl.FRAGMENT_SHADER, `
    precision mediump float;
    precision mediump sampler2D;

    varying vec2 vL;
    varying vec2 vR;
    varying vec2 vT;
    varying vec2 vB;
    uniform sampler2D uTexture;

    void main () {
        vec4 sum = vec4(0.0);
        sum += texture2D(uTexture, vL);
        sum += texture2D(uTexture, vR);
        sum += texture2D(uTexture, vT);
        sum += texture2D(uTexture, vB);
        sum *= 0.25;
        gl_FragColor = sum;
    }
`);

const bloomFinalShader = compileShader(gl.FRAGMENT_SHADER, `
    precision mediump float;
    precision mediump sampler2D;

    varying vec2 vL;
    varying vec2 vR;
    varying vec2 vT;
    varying vec2 vB;
    uniform sampler2D uTexture;
    uniform float intensity;

    void main () {
        vec4 sum = vec4(0.0);
        sum += texture2D(uTexture, vL);
        sum += texture2D(uTexture, vR);
        sum += texture2D(uTexture, vT);
        sum += texture2D(uTexture, vB);
        sum *= 0.25;
        gl_FragColor = sum * intensity;
    }
`);

const sunraysMaskShader = compileShader(gl.FRAGMENT_SHADER, `
    precision highp float;
    precision highp sampler2D;

    varying vec2 vUv;
    uniform sampler2D uTexture;

    void main () {
        vec4 c = texture2D(uTexture, vUv);
        float br = max(c.r, max(c.g, c.b));
        c.a = 1.0 - min(max(br * 20.0, 0.0), 0.8);
        gl_FragColor = c;
    }
`);

const sunraysShader = compileShader(gl.FRAGMENT_SHADER, `
    precision highp float;
    precision highp sampler2D;

    varying vec2 vUv;
    uniform sampler2D uTexture;
    uniform float weight;

    #define ITERATIONS 16

    void main () {
        float Density = 0.3;
        float Decay = 0.95;
        float Exposure = 0.7;

        vec2 coord = vUv;
        vec2 dir = vUv - 0.5;

        dir *= 1.0 / float(ITERATIONS) * Density;
        float illuminationDecay = 1.0;

        float color = texture2D(uTexture, vUv).a;

        for (int i = 0; i < ITERATIONS; i++)
        {
            coord -= dir;
            float col = texture2D(uTexture, coord).a;
            color += col * illuminationDecay * weight;
            illuminationDecay *= Decay;
        }

        gl_FragColor = vec4(color * Exposure, 0.0, 0.0, 1.0);
    }
`);

// Up to SPLAT_BATCH splats are applied in one pass instead of one full-screen pass each.
// The batch size respects the device's uniform limit.
const SPLAT_BATCH = Math.max(1, Math.min(16, Math.floor(((gl.getParameter(gl.MAX_FRAGMENT_UNIFORM_VECTORS) || 64) - 6) / 2)));

// With Wrap edges, a splat has a copy beyond every edge. Using only the copy nearest each pixel
// leaves a hard seam half a screen from the splat, where the nearest copy switches sides.
// Adding the nearest and the next copy along each axis keeps the falloff continuous everywhere.
// Each function is plain arithmetic, so the tests can run this exact code (tests/app.test.mjs).
const WRAP_GLSL = `
    float wrapNear (float t) { return t - floor(t + 0.5); }
    float wrapNext (float a) { return a < 0.0 ? a + 1.0 : a - 1.0; }
    float wrapGauss (float t, float s, float r) { float a = wrapNear(t) * s; float b = wrapNext(wrapNear(t)) * s; return exp(-a * a / r) + exp(-b * b / r); }
`;

const splatShader = compileShader(gl.FRAGMENT_SHADER, `
    precision highp float;
    precision highp sampler2D;

    varying vec2 vUv;
    uniform sampler2D uTarget;
    uniform float aspectRatio;
    uniform float wrap;
    uniform int count;
    uniform vec3 points[BATCH];   // x, y, radius
    uniform vec3 colors[BATCH];
    ${WRAP_GLSL}
    void main () {
        vec3 sum = vec3(0.0);
        for (int i = 0; i < BATCH; i++) {
            if (i >= count) break;
            vec2 p = vUv - points[i].xy;
            float r = points[i].z;
            if (wrap > 0.5) {
                // Wrap edges: the Gaussian splits into x and y, so the four nearby copies add up as a product
                sum += wrapGauss(p.x, aspectRatio, r) * wrapGauss(p.y, 1.0, r) * colors[i];
            } else {
                p.x *= aspectRatio;
                sum += exp(-dot(p, p) / r) * colors[i];
            }
        }
        // The dye's fourth channel carries its age (see the advection shader); new color adds none
        vec4 base = texture2D(uTarget, vUv);
        gl_FragColor = vec4(base.xyz + sum, base.w);
    }
`, ['BATCH ' + SPLAT_BATCH]);

const advectionSource = `
    precision highp float;
    precision highp sampler2D;

    varying vec2 vUv;
    uniform sampler2D uVelocity;
    uniform sampler2D uSource;
    uniform vec2 texelSize;
    uniform vec2 dyeTexelSize;
    uniform float dt;
    uniform float dissipation;
    uniform float dyeCap;       // brightest the dye may get (keeping its hue); 0 = no limit
    uniform float ageStep;      // seconds the dye ages this step; 0 when advecting velocity
    uniform float ageColors;    // 1 = recolor the dye by its age
    uniform float ageSpan;      // seconds from the first color to the last one
    uniform float ageCount;     // how many of the colors are in use
    uniform float ageSoft;      // half the share of each step spent blending (0.5 = all of it)
    uniform vec3 ageTints[AGE_COLOR_MAX];

    vec4 bilerp (sampler2D sam, vec2 uv, vec2 tsize) {
        vec2 st = uv / tsize - 0.5;

        vec2 iuv = floor(st);
        vec2 fuv = fract(st);

        vec4 a = texture2D(sam, (iuv + vec2(0.5, 0.5)) * tsize);
        vec4 b = texture2D(sam, (iuv + vec2(1.5, 0.5)) * tsize);
        vec4 c = texture2D(sam, (iuv + vec2(0.5, 1.5)) * tsize);
        vec4 d = texture2D(sam, (iuv + vec2(1.5, 1.5)) * tsize);

        return mix(mix(a, b, fuv.x), mix(c, d, fuv.x), fuv.y);
    }
${CUBIC_GLSL}
    void main () {
    #ifdef MANUAL_FILTERING
        vec2 coord = vUv - dt * bilerp(uVelocity, vUv, texelSize).xy * texelSize;
        vec4 result = bilerp(uSource, coord, dyeTexelSize);
    #else
        vec2 coord = vUv - dt * texture2D(uVelocity, vUv).xy * texelSize;
    #ifdef CUBIC
        vec4 result = cubic(uSource, coord, dyeTexelSize);
    #else
        vec4 result = texture2D(uSource, coord);
    #endif
    #endif
        // The dye's fourth channel holds age x amount, so where old and new fluid mix the age
        // comes out as their weighted average. Age is capped so it can't overflow the texture.
        float amount = max(result.r, max(result.g, result.b));
        result.a = min(result.a + amount * ageStep, amount * 600.0);
        if (ageColors > 0.5 && amount > 0.0001) {
            // x counts the color changes so far: 0 at the first color, ageCount - 1 at the last
            float x = clamp(result.a / amount / ageSpan, 0.0, 1.0) * (ageCount - 1.0);
            vec3 tint = ageTints[0];
            for (int i = 1; i < AGE_COLOR_MAX; i++) {
                if (float(i) > ageCount - 0.5) break;
                float f = clamp(x - float(i - 1), 0.0, 1.0);
                tint = mix(tint, ageTints[i], smoothstep(0.5 - ageSoft, 0.5 + ageSoft, f));
            }
            result.rgb = tint * amount;
        }
        // Color that lasts a long time would otherwise pile up until the screen turns white;
        // above the limit it is scaled down whole, so new strokes mix with and replace old paint
        if (dyeCap > 0.0) {
            float peak = max(result.r, max(result.g, result.b));
            if (peak > dyeCap) result *= dyeCap / peak;
        }
        float decay = 1.0 + dissipation * dt;
        gl_FragColor = result / decay;
    }`;
const advectionKeywords = ['AGE_COLOR_MAX ' + AGE_COLOR_MAX].concat(ext.supportLinearFiltering ? [] : ['MANUAL_FILTERING']);
const advectionShader = compileShader(gl.FRAGMENT_SHADER, advectionSource, advectionKeywords);
// Premium rendering moves the color with sharper (cubic) sampling; needs smooth texture filtering
const advectionCubicShader = ext.supportLinearFiltering
    ? compileShader(gl.FRAGMENT_SHADER, advectionSource, advectionKeywords.concat(['CUBIC'])) : null;

const divergenceShader = compileShader(gl.FRAGMENT_SHADER, `
    precision mediump float;
    precision mediump sampler2D;

    varying highp vec2 vUv;
    varying highp vec2 vL;
    varying highp vec2 vR;
    varying highp vec2 vT;
    varying highp vec2 vB;
    uniform sampler2D uVelocity;
    uniform float edgeMode;

    void main () {
        float L = texture2D(uVelocity, vL).x;
        float R = texture2D(uVelocity, vR).x;
        float T = texture2D(uVelocity, vT).y;
        float B = texture2D(uVelocity, vB).y;

        vec2 C = texture2D(uVelocity, vUv).xy;
        if (edgeMode > 1.5 && edgeMode < 2.5) {
            // Void: open boundary, fluid flows straight out
            if (vL.x < 0.0) { L = C.x; }
            if (vR.x > 1.0) { R = C.x; }
            if (vT.y > 1.0) { T = C.y; }
            if (vB.y < 0.0) { B = C.y; }
        } else if (edgeMode < 0.5 || edgeMode > 2.5) {
            // Wall and Repel: solid boundary
            if (vL.x < 0.0) { L = -C.x; }
            if (vR.x > 1.0) { R = -C.x; }
            if (vT.y > 1.0) { T = -C.y; }
            if (vB.y < 0.0) { B = -C.y; }
        }

        float div = 0.5 * (R - L + T - B);
        gl_FragColor = vec4(div, 0.0, 0.0, 1.0);
    }
`);

const forcesShader = compileShader(gl.FRAGMENT_SHADER, `
    precision highp float;
    precision highp sampler2D;

    varying vec2 vUv;
    uniform sampler2D uVelocity;
    uniform sampler2D uDye;
    uniform sampler2D uDisp;
    uniform float dt;
    uniform float time;
    uniform float aspectRatio;
    uniform float flowMode;
    uniform vec2 flowDir;
    uniform float flowSpeed;
    uniform float swirl;
    uniform float turbulence;
    uniform vec2 gravity;
    uniform float elasticity;
    uniform float edgeMode;
    uniform float cornerMode;
    uniform float repelStrength;
    uniform float repelDistance;
    uniform float edgeFriction;
    uniform float edgeBounce;
    uniform float edgeSoftness;
    uniform float fieldMode;
    uniform float fieldStrength;

    float hash (vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
    }

    float noise (vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
                   mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
    }

    float field (vec2 p) {
        return noise(p * 3.0 + vec2(time * 0.31, -time * 0.23))
             + 0.5 * noise(p * 6.1 + vec2(-time * 0.47, time * 0.37) + 17.0);
    }

    // Pushes velocity toward a target along a direction without overshooting
    vec2 relax (vec2 v, vec2 dir, float target, float rate) {
        float along = dot(v, dir);
        return dir * max(target - along, 0.0) * min(rate * dt, 1.0);
    }

    float band (float d) {
        float x = clamp(1.0 - d / repelDistance, 0.0, 1.0);
        return pow(x, mix(3.0, 0.6, edgeSoftness));
    }

    void main () {
        vec2 v = texture2D(uVelocity, vUv).xy;
        vec3 dye = texture2D(uDye, vUv).rgb;
        float w = clamp(dot(dye, vec3(0.3333)) * 4.0, 0.0, 1.0);

        vec2 p = (vUv - 0.5) * vec2(aspectRatio, 1.0);
        float r = length(p);
        vec2 radial = r > 1e-4 ? p / r : vec2(0.0);
        vec2 tangent = vec2(-radial.y, radial.x);

        // Flow direction
        if (flowMode > -0.5) {
            vec2 d = flowDir;
            if (flowMode > 0.5 && flowMode < 1.5) d = radial * smoothstep(0.0, 0.06, r);
            else if (flowMode > 1.5 && flowMode < 2.5) d = -radial * smoothstep(0.0, 0.06, r);
            else if (flowMode > 2.5) d = tangent * smoothstep(0.0, 0.06, r);
            v += relax(v, d, flowSpeed, 2.0 * (0.35 + 0.65 * w));
        }

        // Swirl around the center, strongest in the middle third
        if (swirl > 0.0) {
            float profile = smoothstep(0.0, 0.12, r) * exp(-r * r * 4.0);
            v += relax(v, tangent, swirl * profile, 3.0);
        }

        // Turbulence: divergence-free curl noise
        if (turbulence > 0.0) {
            float e = 0.01;
            float n1 = field(p + vec2(0.0, e));
            float n2 = field(p - vec2(0.0, e));
            float n3 = field(p + vec2(e, 0.0));
            float n4 = field(p - vec2(e, 0.0));
            vec2 c = vec2(n1 - n2, -(n3 - n4)) / (2.0 * e);
            v += c * turbulence * dt;
        }

        // Gravity and buoyancy act on the colored fluid, along whichever way is down
        v += gravity * w * dt;

        // Force fields
        if (fieldMode > 0.5) {
            float S = fieldStrength;
            float near = smoothstep(0.0, 0.08, r);
            if (fieldMode < 1.5) {
                // Vortex: whole-screen rotation, faster near the middle
                v += relax(v, tangent, S * near * 1.6 / (1.0 + 3.0 * r), 2.5);
            } else if (fieldMode < 2.5) {
                // Attractor: colored fluid falls toward the center
                v -= radial * near * S * 3.0 * w * dt;
            } else if (fieldMode < 3.5) {
                // Repeller: colored fluid is pushed out from the center
                v += radial * near * S * 3.0 * w * dt;
            } else if (fieldMode < 4.5) {
                // Spiral: rotation plus inward pull
                v += relax(v, tangent, S * near * 1.1 / (1.0 + 3.0 * r), 2.0);
                v -= radial * near * S * 2.0 * w * dt;
            } else if (fieldMode < 5.5) {
                // Radial: slowly turning star of outward and inward rays
                float ang = atan(p.y, p.x);
                v += radial * near * sin(6.0 * ang + time * 0.5) * S * 3.0 * (0.3 + 0.7 * w) * dt;
            } else if (fieldMode < 6.5) {
                // Wave: traveling vertical waves
                v.y += sin(p.x * 9.0 - time * 2.0) * S * 2.0 * dt;
                v.x += sin(p.y * 7.0 + time * 1.3) * S * 0.6 * dt;
            } else {
                // Magnetic: two opposite poles; flow circles them and follows field lines
                vec2 a = vec2(-0.22 * aspectRatio, 0.0);
                vec2 b = vec2(0.22 * aspectRatio, 0.0);
                vec2 pa = p - a;
                vec2 pb = p - b;
                vec2 E = pa / (dot(pa, pa) + 0.02) - pb / (dot(pb, pb) + 0.02);
                vec2 R = vec2(-E.y, E.x);
                v += (R * 0.5 + E * 0.8 * w) * S * 0.25 * dt;
            }
        }

        // Elasticity: spring back toward where the fluid started
        if (elasticity > 0.0)
            v -= texture2D(uDisp, vUv).xy * elasticity * dt;

        // Edges (not used when wrapping)
        if (edgeMode < 0.5 || edgeMode > 1.5) {
            vec2 halfSize = vec2(aspectRatio * 0.5, 0.5);
            vec2 q = halfSize - abs(p);
            float d;
            vec2 nOut;
            if (q.x < q.y) { d = q.x; nOut = vec2(sign(p.x), 0.0); }
            else           { d = q.y; nOut = vec2(0.0, sign(p.y)); }

            // Corner zone
            vec2 toCorner = halfSize * sign(p) - p;
            float cd = length(toCorner);
            float cornerZone = max(repelDistance * 1.5, 0.12);
            float c = 1.0 - smoothstep(0.0, cornerZone, cd);
            vec2 nCorner = cd > 1e-4 ? toCorner / cd : nOut;

            // Rounded corners: outside the rounded rectangle counts as solid
            if (cornerMode > 0.5 && cornerMode < 1.5) {
                float rr = 0.14;
                vec2 k = abs(p) - (halfSize - rr);
                float sd = length(max(k, 0.0)) + min(max(k.x, k.y), 0.0) - rr;
                if (k.x > 0.0 && k.y > 0.0) {
                    vec2 n = normalize(k) * sign(p);
                    float inside = -sd;
                    d = min(d, max(inside, 0.0));
                    nOut = n;
                    if (sd > 0.0) {
                        v -= n * max(dot(v, n), 0.0);
                        v -= n * 400.0 * min(sd / rr, 1.0) * dt;
                    }
                }
            }

            float f = band(d);
            float vn = dot(v, nOut);
            vec2 tn = vec2(-nOut.y, nOut.x);

            if (edgeMode > 2.5)
                v -= nOut * repelStrength * f * dt;
            if (edgeBounce > 0.0 && vn > 0.0)
                v -= nOut * vn * (1.0 + edgeBounce) * f;
            if (edgeFriction > 0.0)
                v -= tn * dot(v, tn) * edgeFriction * f * min(10.0 * dt, 1.0);

            if (cornerMode > 1.5 && cornerMode < 2.5)
                v -= nCorner * max(repelStrength, 300.0) * 1.5 * c * dt;
            if (cornerMode > 2.5 && cornerMode < 3.5) {
                float vc = dot(v, nCorner);
                if (vc > 0.0) v -= nCorner * vc * (1.0 + max(edgeBounce, 0.6)) * c;
            }
            if (cornerMode > 3.5 && cornerMode < 4.5)
                v *= 1.0 - c * min(4.0 * dt, 1.0);
            if (cornerMode > 4.5)
                v = mix(v, texture2D(uVelocity, vec2(1.0) - vUv).xy, c * min(8.0 * dt, 0.5));
        }

        // Keep runaway forces from blowing up the solver
        float speed = length(v);
        if (speed > 2500.0) v *= 2500.0 / speed;

        gl_FragColor = vec4(v, 0.0, 1.0);
    }
`);

const textApplyShader = compileShader(gl.FRAGMENT_SHADER, `
    precision highp float;
    precision highp sampler2D;

    varying vec2 vUv;
    uniform sampler2D uTarget;
    uniform sampler2D uText;
    uniform float mode;
    uniform float amount;

    void main () {
        vec4 c = texture2D(uTarget, vUv);
        vec4 t = texture2D(uText, vUv);
        float m = smoothstep(0.35, 0.65, t.a);
        if (mode < 0.5) c.xy *= 1.0 - m;           // obstacle: no flow inside letters
        else if (mode < 1.5) c.rgb *= 1.0 - m;     // obstacle: no color inside letters
        else c.rgb += t.rgb * amount;              // paint: letters keep adding color
        gl_FragColor = c;
    }
`);

const textOverlayShader = compileShader(gl.FRAGMENT_SHADER, `
    precision mediump float;
    precision mediump sampler2D;

    varying vec2 vUv;
    uniform sampler2D uText;
    uniform float opacity;

    void main () {
        gl_FragColor = texture2D(uText, vUv) * opacity;
    }
`);

const pointForceShader = compileShader(gl.FRAGMENT_SHADER, `
    precision highp float;
    precision highp sampler2D;

    varying vec2 vUv;
    uniform sampler2D uTarget;
    uniform float aspectRatio;
    uniform float wrap;
    uniform float mode;           // 0: velocity (radial, tangential, fade)  1: color (warp, fade)
    uniform int count;
    uniform vec3 points[BATCH];   // x, y, radius
    uniform vec3 params[BATCH];
    ${WRAP_GLSL}
    void main () {
        vec2 add = vec2(0.0);
        vec2 off = vec2(0.0);
        float keep = 1.0;
        for (int i = 0; i < BATCH; i++) {
            if (i >= count) break;
            vec2 d0 = vUv - points[i].xy;
            vec2 nearest = d0, next = d0;
            if (wrap > 0.5) {
                nearest = vec2(wrapNear(d0.x), wrapNear(d0.y));
                next = vec2(wrapNext(nearest.x), wrapNext(nearest.y));
            }
            vec3 q = params[i];
            float total = 0.0;
            // Wrap edges: the nearest and next copy along each axis, so nothing switches abruptly
            for (int k = 0; k < 4; k++) {
                if (k > 0 && wrap < 0.5) break;
                vec2 d = vec2(k == 1 || k == 3 ? next.x : nearest.x, k >= 2 ? next.y : nearest.y);
                d.x *= aspectRatio;
                float r = length(d);
                float g = exp(-dot(d, d) / points[i].z);
                vec2 dir = r > 1e-5 ? d / r : vec2(0.0);
                if (mode < 0.5) add += (dir * q.x + vec2(-dir.y, dir.x) * q.y) * g;
                else off += dir * q.x * g;
                total += g;
            }
            total = min(total, 1.0);
            keep *= 1.0 - (mode < 0.5 ? q.z : q.y) * total;
        }
        if (mode < 0.5) {
            vec4 c = texture2D(uTarget, vUv);
            c.xy = (c.xy + add) * keep;
            gl_FragColor = c;
        } else {
            off.x /= aspectRatio;
            gl_FragColor = texture2D(uTarget, vUv - off) * keep;
        }
    }
`, ['BATCH ' + SPLAT_BATCH]);

const displacementShader = compileShader(gl.FRAGMENT_SHADER, `
    precision highp float;
    precision highp sampler2D;

    varying vec2 vUv;
    uniform sampler2D uDisp;
    uniform sampler2D uVelocity;
    uniform float dt;

    void main () {
        vec2 d = texture2D(uDisp, vUv).xy + texture2D(uVelocity, vUv).xy * dt;
        d *= 1.0 / (1.0 + 1.5 * dt);
        gl_FragColor = vec4(d, 0.0, 1.0);
    }
`);

const viscosityShader = compileShader(gl.FRAGMENT_SHADER, `
    precision highp float;
    precision highp sampler2D;

    varying vec2 vUv;
    varying vec2 vL;
    varying vec2 vR;
    varying vec2 vT;
    varying vec2 vB;
    uniform sampler2D uVelocity;
    uniform float alpha;

    void main () {
        vec2 c = texture2D(uVelocity, vUv).xy;
        vec2 sum = texture2D(uVelocity, vL).xy + texture2D(uVelocity, vR).xy
                 + texture2D(uVelocity, vT).xy + texture2D(uVelocity, vB).xy;
        gl_FragColor = vec4(c + alpha * (sum - 4.0 * c), 0.0, 1.0);
    }
`);

const edgeDyeShader = compileShader(gl.FRAGMENT_SHADER, `
    precision highp float;
    precision highp sampler2D;

    varying vec2 vUv;
    uniform sampler2D uTarget;
    uniform float dt;
    uniform float aspectRatio;
    uniform float edgeMode;
    uniform float cornerMode;
    uniform float repelDistance;
    uniform float edgeSoftness;

    void main () {
        vec4 col = texture2D(uTarget, vUv);
        vec2 p = (vUv - 0.5) * vec2(aspectRatio, 1.0);
        vec2 halfSize = vec2(aspectRatio * 0.5, 0.5);
        vec2 q = halfSize - abs(p);
        float d = min(q.x, q.y);

        // Void: fluid fades away as it leaves through the edges
        if (edgeMode > 1.5 && edgeMode < 2.5) {
            float x = clamp(1.0 - d / max(repelDistance * 0.5, 0.02), 0.0, 1.0);
            float f = pow(x, mix(3.0, 0.6, edgeSoftness));
            col *= 1.0 - f * min(8.0 * dt, 1.0);
        }

        float cd = length(halfSize * sign(p) - p);
        float c = 1.0 - smoothstep(0.0, max(repelDistance * 1.5, 0.12), cd);
        if (cornerMode > 3.5 && cornerMode < 4.5)
            col *= 1.0 - c * min(4.0 * dt, 1.0);
        if (cornerMode > 4.5)
            col = mix(col, texture2D(uTarget, vec2(1.0) - vUv), c * min(8.0 * dt, 0.5));

        gl_FragColor = col;
    }
`);

const curlShader = compileShader(gl.FRAGMENT_SHADER, `
    precision mediump float;
    precision mediump sampler2D;

    varying highp vec2 vUv;
    varying highp vec2 vL;
    varying highp vec2 vR;
    varying highp vec2 vT;
    varying highp vec2 vB;
    uniform sampler2D uVelocity;

    void main () {
        float L = texture2D(uVelocity, vL).y;
        float R = texture2D(uVelocity, vR).y;
        float T = texture2D(uVelocity, vT).x;
        float B = texture2D(uVelocity, vB).x;
        float vorticity = R - L - T + B;
        gl_FragColor = vec4(0.5 * vorticity, 0.0, 0.0, 1.0);
    }
`);

const vorticityShader = compileShader(gl.FRAGMENT_SHADER, `
    precision highp float;
    precision highp sampler2D;

    varying vec2 vUv;
    varying vec2 vL;
    varying vec2 vR;
    varying vec2 vT;
    varying vec2 vB;
    uniform sampler2D uVelocity;
    uniform sampler2D uCurl;
    uniform float curl;
    uniform float dt;

    void main () {
        float L = texture2D(uCurl, vL).x;
        float R = texture2D(uCurl, vR).x;
        float T = texture2D(uCurl, vT).x;
        float B = texture2D(uCurl, vB).x;
        float C = texture2D(uCurl, vUv).x;

        vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
        force /= length(force) + 0.0001;
        force *= curl * C;
        force.y *= -1.0;

        vec2 velocity = texture2D(uVelocity, vUv).xy;
        velocity += force * dt;
        velocity = min(max(velocity, -1000.0), 1000.0);
        gl_FragColor = vec4(velocity, 0.0, 1.0);
    }
`);

const pressureShader = compileShader(gl.FRAGMENT_SHADER, `
    precision mediump float;
    precision mediump sampler2D;

    varying highp vec2 vUv;
    varying highp vec2 vL;
    varying highp vec2 vR;
    varying highp vec2 vT;
    varying highp vec2 vB;
    uniform sampler2D uPressure;
    uniform sampler2D uDivergence;

    void main () {
        float L = texture2D(uPressure, vL).x;
        float R = texture2D(uPressure, vR).x;
        float T = texture2D(uPressure, vT).x;
        float B = texture2D(uPressure, vB).x;
        float C = texture2D(uPressure, vUv).x;
        float divergence = texture2D(uDivergence, vUv).x;
        float pressure = (L + R + B + T - divergence) * 0.25;
        gl_FragColor = vec4(pressure, 0.0, 0.0, 1.0);
    }
`);

const gradientSubtractShader = compileShader(gl.FRAGMENT_SHADER, `
    precision mediump float;
    precision mediump sampler2D;

    varying highp vec2 vUv;
    varying highp vec2 vL;
    varying highp vec2 vR;
    varying highp vec2 vT;
    varying highp vec2 vB;
    uniform sampler2D uPressure;
    uniform sampler2D uVelocity;

    void main () {
        float L = texture2D(uPressure, vL).x;
        float R = texture2D(uPressure, vR).x;
        float T = texture2D(uPressure, vT).x;
        float B = texture2D(uPressure, vB).x;
        vec2 velocity = texture2D(uVelocity, vUv).xy;
        velocity.xy -= vec2(R - L, T - B);
        gl_FragColor = vec4(velocity, 0.0, 1.0);
    }
`);

const blit = (() => {
    const quadBuffer = gl.createBuffer();
    const indexBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 1, 2, 0, 2, 3]), gl.STATIC_DRAW);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(0);

    const fn = (target, clear = false) => {
        if (target == null)
        {
            gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
            gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        }
        else
        {
            gl.viewport(0, 0, target.width, target.height);
            gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo);
        }
        if (clear)
        {
            gl.clearColor(0.0, 0.0, 0.0, 1.0);
            gl.clear(gl.COLOR_BUFFER_BIT);
        }
        // CHECK_FRAMEBUFFER_STATUS();
        gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
    };

    // Particles draw from their own buffer; this puts the fullscreen quad back
    fn.restore = () => {
        gl.bindBuffer(gl.ARRAY_BUFFER, quadBuffer);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
        gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
        gl.enableVertexAttribArray(0);
    };

    return fn;
})();

let dye;
let velocity;
let divergence;
let curl;
let pressure;
let bloom;
let bloomFramebuffers = [];
let sunrays;
let sunraysTemp;

let ditheringTexture = createTextureAsync('LDR_LLL1_0.png');

const blurProgram            = new Program(blurVertexShader, blurShader);
const copyProgram            = new Program(baseVertexShader, copyShader);
const clearProgram           = new Program(baseVertexShader, clearShader);
const checkerboardProgram    = new Program(baseVertexShader, checkerboardShader);
const bloomPrefilterProgram  = new Program(baseVertexShader, bloomPrefilterShader);
const bloomBlurProgram       = new Program(baseVertexShader, bloomBlurShader);
const bloomFinalProgram      = new Program(baseVertexShader, bloomFinalShader);
const sunraysMaskProgram     = new Program(baseVertexShader, sunraysMaskShader);
const sunraysProgram         = new Program(baseVertexShader, sunraysShader);
const splatProgram           = new Program(baseVertexShader, splatShader);
const backgroundProgram      = new Program(baseVertexShader, backgroundShader);
const forcesProgram          = new Program(baseVertexShader, forcesShader);
const displacementProgram    = new Program(baseVertexShader, displacementShader);
const viscosityProgram       = new Program(baseVertexShader, viscosityShader);
const pointForceProgram      = new Program(baseVertexShader, pointForceShader);
const textApplyProgram       = new Program(baseVertexShader, textApplyShader);
const textOverlayProgram     = new Program(baseVertexShader, textOverlayShader);
const edgeDyeProgram         = new Program(baseVertexShader, edgeDyeShader);
const advectionProgram       = new Program(baseVertexShader, advectionShader);
const advectionCubicProgram  = advectionCubicShader ? new Program(baseVertexShader, advectionCubicShader) : null;
const divergenceProgram      = new Program(baseVertexShader, divergenceShader);
const curlProgram            = new Program(baseVertexShader, curlShader);
const vorticityProgram       = new Program(baseVertexShader, vorticityShader);
const pressureProgram        = new Program(baseVertexShader, pressureShader);
const gradienSubtractProgram = new Program(baseVertexShader, gradientSubtractShader);

const displayMaterial = new Material(baseVertexShader, displayShaderSource);
const postMaterial = new Material(baseVertexShader, postShaderSource);

function initFramebuffers () {
    perf.appliedSim = effSimResolution();
    perf.appliedDye = effDyeResolution();
    let simRes = getResolution(perf.appliedSim);
    let dyeRes = getResolution(perf.appliedDye);

    const texType = ext.halfFloatTexType;
    const rgba    = ext.formatRGBA;
    const rg      = ext.formatRG;
    const r       = ext.formatR;
    const filtering = ext.supportLinearFiltering ? gl.LINEAR : gl.NEAREST;

    gl.disable(gl.BLEND);

    if (dye == null)
        dye = createDoubleFBO(dyeRes.width, dyeRes.height, rgba.internalFormat, rgba.format, texType, filtering);
    else
        dye = resizeDoubleFBO(dye, dyeRes.width, dyeRes.height, rgba.internalFormat, rgba.format, texType, filtering);

    if (velocity == null)
        velocity = createDoubleFBO(simRes.width, simRes.height, rg.internalFormat, rg.format, texType, filtering);
    else
        velocity = resizeDoubleFBO(velocity, simRes.width, simRes.height, rg.internalFormat, rg.format, texType, filtering);

    destroyFBO(divergence);
    destroyFBO(curl);
    destroyDoubleFBO(pressure);
    divergence = createFBO      (simRes.width, simRes.height, r.internalFormat, r.format, texType, gl.NEAREST);
    curl       = createFBO      (simRes.width, simRes.height, r.internalFormat, r.format, texType, gl.NEAREST);
    pressure   = createDoubleFBO(simRes.width, simRes.height, r.internalFormat, r.format, texType, gl.NEAREST);

    // Targets sized from the screen shape are rebuilt on their next use
    destroyFBO(bgBlurFBO);
    destroyFBO(bgBlurTemp);
    bgBlurFBO = bgBlurTemp = null;
    destroyFBO(particles.density);
    particles.density = null;

    if (displacement == null)
        displacement = createDoubleFBO(simRes.width, simRes.height, rg.internalFormat, rg.format, texType, filtering);
    else
        displacement = resizeDoubleFBO(displacement, simRes.width, simRes.height, rg.internalFormat, rg.format, texType, filtering);
    applyEdgeWrap();

    initBloomFramebuffers();
    initSunraysFramebuffers();
}

function initBloomFramebuffers () {
    let res = getResolution(config.BLOOM_RESOLUTION);

    const texType = ext.halfFloatTexType;
    const rgba = ext.formatRGBA;
    const filtering = ext.supportLinearFiltering ? gl.LINEAR : gl.NEAREST;

    destroyFBO(bloom);
    destroyFBO(glowFBO);
    destroyFBO(glowTemp);
    bloomFramebuffers.forEach(destroyFBO);
    bloom = createFBO(res.width, res.height, rgba.internalFormat, rgba.format, texType, filtering);

    let glowRes = getResolution(currentGlowResolution());
    glowFBO = createFBO(glowRes.width, glowRes.height, rgba.internalFormat, rgba.format, texType, filtering);
    glowTemp = createFBO(glowRes.width, glowRes.height, rgba.internalFormat, rgba.format, texType, filtering);

    bloomFramebuffers.length = 0;
    for (let i = 0; i < config.BLOOM_ITERATIONS; i++)
    {
        let width = res.width >> (i + 1);
        let height = res.height >> (i + 1);

        if (width < 2 || height < 2) break;

        let fbo = createFBO(width, height, rgba.internalFormat, rgba.format, texType, filtering);
        bloomFramebuffers.push(fbo);
    }
}

function initSunraysFramebuffers () {
    let res = getResolution(config.SUNRAYS_RESOLUTION);

    const texType = ext.halfFloatTexType;
    const r = ext.formatR;
    const filtering = ext.supportLinearFiltering ? gl.LINEAR : gl.NEAREST;

    destroyFBO(sunrays);
    destroyFBO(sunraysTemp);
    sunrays     = createFBO(res.width, res.height, r.internalFormat, r.format, texType, filtering);
    sunraysTemp = createFBO(res.width, res.height, r.internalFormat, r.format, texType, filtering);
}

function createFBO (w, h, internalFormat, format, type, param) {
    gl.activeTexture(gl.TEXTURE0);
    let texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, param);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, param);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, internalFormat, w, h, 0, format, type, null);

    let fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    gl.viewport(0, 0, w, h);
    gl.clear(gl.COLOR_BUFFER_BIT);

    let texelSizeX = 1.0 / w;
    let texelSizeY = 1.0 / h;

    return {
        texture,
        fbo,
        width: w,
        height: h,
        texelSizeX,
        texelSizeY,
        attach (id) {
            gl.activeTexture(gl.TEXTURE0 + id);
            gl.bindTexture(gl.TEXTURE_2D, texture);
            return id;
        }
    };
}

// Frees a render target's GPU memory (safe to call with null)
function destroyFBO (f) {
    if (!f) return;
    gl.deleteFramebuffer(f.fbo);
    gl.deleteTexture(f.texture);
}

function destroyDoubleFBO (d) {
    if (!d) return;
    destroyFBO(d.read);
    destroyFBO(d.write);
}

function createDoubleFBO (w, h, internalFormat, format, type, param) {
    let fbo1 = createFBO(w, h, internalFormat, format, type, param);
    let fbo2 = createFBO(w, h, internalFormat, format, type, param);

    return {
        width: w,
        height: h,
        texelSizeX: fbo1.texelSizeX,
        texelSizeY: fbo1.texelSizeY,
        get read () {
            return fbo1;
        },
        set read (value) {
            fbo1 = value;
        },
        get write () {
            return fbo2;
        },
        set write (value) {
            fbo2 = value;
        },
        swap () {
            let temp = fbo1;
            fbo1 = fbo2;
            fbo2 = temp;
        }
    }
}

function resizeFBO (target, w, h, internalFormat, format, type, param) {
    let newFBO = createFBO(w, h, internalFormat, format, type, param);
    copyProgram.bind();
    gl.uniform1i(copyProgram.uniforms.uTexture, target.attach(0));
    blit(newFBO);
    destroyFBO(target);
    return newFBO;
}

function resizeDoubleFBO (target, w, h, internalFormat, format, type, param) {
    if (target.width == w && target.height == h)
        return target;
    target.read = resizeFBO(target.read, w, h, internalFormat, format, type, param);
    destroyFBO(target.write);
    target.write = createFBO(w, h, internalFormat, format, type, param);
    target.width = w;
    target.height = h;
    target.texelSizeX = 1.0 / w;
    target.texelSizeY = 1.0 / h;
    return target;
}

function createTextureAsync (url) {
    let texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array([255, 255, 255]));

    let obj = {
        texture,
        width: 1,
        height: 1,
        attach (id) {
            gl.activeTexture(gl.TEXTURE0 + id);
            gl.bindTexture(gl.TEXTURE_2D, texture);
            return id;
        }
    };

    let image = new Image();
    image.onload = () => {
        obj.width = image.width;
        obj.height = image.height;
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
    };
    image.src = url;

    return obj;
}

function updateKeywords () {
    let displayKeywords = [];
    if (config.SHADING) displayKeywords.push("SHADING");
    if (config.BLOOM) displayKeywords.push("BLOOM");
    if (config.SUNRAYS) displayKeywords.push("SUNRAYS");
    if (config.BLACKLIGHT) displayKeywords.push("BLACKLIGHT");
    if (config.SPECULAR) displayKeywords.push("SPECULAR");
    if (config.REFRACTION > 0) displayKeywords.push("REFRACTION");
    if (config.REFLECTION > 0) displayKeywords.push("REFLECTION");
    if (config.DEPTH > 0) displayKeywords.push("DEPTH");
    if (config.GLOW_INTENSITY > 0) displayKeywords.push("GLOW");
    if (config.FLARE) displayKeywords.push("FLARE");
    if (config.SOFT_HIGHLIGHTS) displayKeywords.push("SOFT_HIGHLIGHTS");
    if (premiumOn() && ext.supportLinearFiltering) displayKeywords.push("PREMIUM");
    displayMaterial.setKeywords(displayKeywords);
}

updateKeywords();
initFramebuffers();
multipleSplats(parseInt(Math.random() * 20) + 5);

let lastUpdateTime = null;
let frameDt = 1 / 60;   // seconds covered by the current frame
let colorUpdateTimer = 0.0;
let contextLost = false;

let graphicsGaveUp = false;

// Android can drop the GPU context under memory pressure. Keep the current look and reload
// cleanly; resets that keep coming lower the quality on the next start (loadDeviceSettings),
// and after too many the app stops reloading instead of looping.
canvas.addEventListener('webglcontextlost', e => {
    e.preventDefault();
    contextLost = true;
    try { storeSet('fluidfix.recover', JSON.stringify(snapshotValues())); } catch (err) { /* nothing to keep */ }
    const resets = recentGraphicsResets().concat(Date.now());
    storeSet('rippl.gfxResets', JSON.stringify(resets));
    if (resets.length >= GFX_RESETS_STOP) {
        graphicsGaveUp = true;
        showFatal('The graphics keep resetting, so RIPPL Studio has stopped restarting. ' +
                  'Close other apps, then close and reopen RIPPL Studio.');
        return;
    }
    showToast('Graphics were reset · restoring…');
    setTimeout(() => reloadApp(), 5000);   // in case the browser never restores it
});
canvas.addEventListener('webglcontextrestored', () => { if (!graphicsGaveUp) reloadApp(); });

initPresets();
if (WALLPAPER_MODE) applyWallpaperLook();
update();

function update (timestamp) {
    if (contextLost) return;   // resumes through a reload once the context is restored
    if (wallpaperPage.hidden) {
        wallpaperPage.stopped = true;   // nothing is drawn while the wallpaper is out of sight
        return;
    }
    // One clock for everything: the browser's frame timestamp
    const now = typeof timestamp === 'number' ? timestamp : performance.now();
    if (!frameAllowed(now)) {
        requestAnimationFrame(update);
        return;
    }
    const frameSeconds = perf.prevDrawn != null ? Math.min(Math.max((now - perf.prevDrawn) / 1000, 0), 0.25) : 1 / 60;
    if (perf.prevDrawn != null) measureFrame(now - perf.prevDrawn);
    perf.prevDrawn = now;

    const dt = calcDeltaTime(now);
    frameDt = dt;
    updatePerformance(frameSeconds);
    if (resizeCanvas())
        initFramebuffers();
    updateTextTexture();
    updateWallpaper(dt);
    updateMotion(dt);
    updateSound(dt);
    updateDaylight(dt);
    updateTheme(dt);
    updateBattery(dt);
    recordHistory(frameSeconds);
    updateColors(dt);
    updatePalette(dt);
    updateBackground(dt);
    applyInputs(dt);
    flushTyping();
    updateRecording(now);
    // Emitters keep their 60-per-second rhythm even when fewer frames are drawn
    const emitSteps = Math.min(4, Math.max(1, Math.round(dt * 60)));
    for (let i = 0; i < emitSteps; i++) {
        updateAutoplay(dt / emitSteps);
        updateVortex(dt / emitSteps);
        updateSimMode(dt / emitSteps);
    }
    applyRandomness(dt);
    if (!config.PAUSED && config.SPEED > 0) {
        const simDt = dt * config.SPEED;
        const substeps = simSubsteps(simDt);
        for (let i = 0; i < substeps; i++)
            step(simDt / substeps);
    }
    updateParticles(dt);
    render(null, dt);
    persistDeviceSettings(frameSeconds);
    refreshOpenPanel(frameSeconds);
    requestAnimationFrame(update);
}

// Long steps are split so the solver stays accurate at low frame rate limits. A device that is
// already behind gets at most two passes: more would slow it further, which lengthens the next
// step and asks for more passes again.
function simSubsteps (simDt) {
    const wanted = Math.max(1, Math.ceil(simDt / 0.0334 - 1e-6));
    return framesAreSlow() ? Math.min(wanted, 2) : wanted;
}

function calcDeltaTime (now) {
    let dt = lastUpdateTime == null ? 1 / 60 : (now - lastUpdateTime) / 1000;
    // Allow longer frames so low frame-rate limits keep real-time speed (the solver sub-steps them)
    dt = Math.min(Math.max(dt, 0), 1 / 15);
    lastUpdateTime = now;
    return dt;
}

function resizeCanvas () {
    let width = scaleByPixelRatio(canvas.clientWidth);
    let height = scaleByPixelRatio(canvas.clientHeight);
    if (canvas.width != width || canvas.height != height) {
        canvas.width = width;
        canvas.height = height;
        return true;
    }
    return false;
}

function updateColors (dt) {
    rainbowHue = frac(rainbowHue + dt * config.RAINBOW_SPEED);
    if (config.RAINBOW) {
        pointers.forEach((p, i) => {
            p.color = colorAt(i * 0.13);
        });
        return;
    }

    if (!config.COLORFUL) return;

    colorUpdateTimer += dt * config.COLOR_UPDATE_SPEED;
    if (colorUpdateTimer >= 1) {
        colorUpdateTimer = wrap(colorUpdateTimer, 0, 1);
        pointers.forEach(p => {
            p.color = generateColor();
        });
    }
}

function applyInputs (dt) {
    if (splatStack.length > 0)
        multipleSplats(splatStack.pop());
    applyInjections();
    updateTouches(dt);
}

function step (dt) {
    flushSplats();
    gl.disable(gl.BLEND);

    curlProgram.bind();
    gl.uniform2f(curlProgram.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
    gl.uniform1i(curlProgram.uniforms.uVelocity, velocity.read.attach(0));
    blit(curl);

    vorticityProgram.bind();
    gl.uniform2f(vorticityProgram.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
    gl.uniform1i(vorticityProgram.uniforms.uVelocity, velocity.read.attach(0));
    gl.uniform1i(vorticityProgram.uniforms.uCurl, curl.attach(1));
    gl.uniform1f(vorticityProgram.uniforms.curl, config.CURL);
    gl.uniform1f(vorticityProgram.uniforms.dt, dt);
    blit(velocity.write);
    velocity.swap();

    applyForces(dt);
    textVelocityPass();

    divergenceProgram.bind();
    gl.uniform2f(divergenceProgram.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
    gl.uniform1i(divergenceProgram.uniforms.uVelocity, velocity.read.attach(0));
    gl.uniform1f(divergenceProgram.uniforms.edgeMode, effectiveEdgeMode());
    blit(divergence);

    clearProgram.bind();
    gl.uniform1i(clearProgram.uniforms.uTexture, pressure.read.attach(0));
    gl.uniform1f(clearProgram.uniforms.value, config.PRESSURE);
    blit(pressure.write);
    pressure.swap();

    pressureProgram.bind();
    gl.uniform2f(pressureProgram.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
    gl.uniform1i(pressureProgram.uniforms.uDivergence, divergence.attach(0));
    const pressureIterations = effPressureIterations();
    for (let i = 0; i < pressureIterations; i++) {
        gl.uniform1i(pressureProgram.uniforms.uPressure, pressure.read.attach(1));
        blit(pressure.write);
        pressure.swap();
    }

    gradienSubtractProgram.bind();
    gl.uniform2f(gradienSubtractProgram.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
    gl.uniform1i(gradienSubtractProgram.uniforms.uPressure, pressure.read.attach(0));
    gl.uniform1i(gradienSubtractProgram.uniforms.uVelocity, velocity.read.attach(1));
    blit(velocity.write);
    velocity.swap();

    advectionProgram.bind();
    gl.uniform2f(advectionProgram.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
    if (!ext.supportLinearFiltering)
        gl.uniform2f(advectionProgram.uniforms.dyeTexelSize, velocity.texelSizeX, velocity.texelSizeY);
    let velocityId = velocity.read.attach(0);
    gl.uniform1i(advectionProgram.uniforms.uVelocity, velocityId);
    gl.uniform1i(advectionProgram.uniforms.uSource, velocityId);
    const flowScale = pctSpeedTo(config.FLOW_STRENGTH);
    gl.uniform1f(advectionProgram.uniforms.dt, dt * flowScale);
    gl.uniform1f(advectionProgram.uniforms.dissipation, config.VELOCITY_DISSIPATION / Math.max(flowScale, 0.05));
    gl.uniform1f(advectionProgram.uniforms.dyeCap, 0);   // velocity is never limited
    gl.uniform1f(advectionProgram.uniforms.ageStep, 0);
    gl.uniform1f(advectionProgram.uniforms.ageColors, 0);
    blit(velocity.write);
    velocity.swap();

    const dyeProgram = premiumOn() && advectionCubicProgram ? advectionCubicProgram : advectionProgram;
    const du = dyeProgram.uniforms;
    if (dyeProgram !== advectionProgram) {
        dyeProgram.bind();
        gl.uniform2f(du.texelSize, velocity.texelSizeX, velocity.texelSizeY);
        gl.uniform1f(du.dt, dt * flowScale);
    }
    if (!ext.supportLinearFiltering || dyeProgram !== advectionProgram)
        gl.uniform2f(du.dyeTexelSize, dye.texelSizeX, dye.texelSizeY);
    gl.uniform1i(du.uVelocity, velocity.read.attach(0));
    gl.uniform1i(du.uSource, dye.read.attach(1));
    const dyeDissipation = (config.TRAILS ? config.DENSITY_DISSIPATION * 0.12 : config.DENSITY_DISSIPATION) / Math.max(flowScale, 0.05);
    gl.uniform1f(du.dissipation, dyeDissipation);
    gl.uniform1f(du.dyeCap, dyeCapFor(dyeDissipation));
    // The dye ages as it flows, and can be recolored by that age
    gl.uniform1f(du.ageStep, dt);
    gl.uniform1f(du.ageColors, config.AGE_COLORS ? 1 : 0);
    gl.uniform1f(du.ageSpan, ageColorSeconds());
    gl.uniform1f(du.ageCount, ageColorCount());
    gl.uniform1f(du.ageSoft, ageColorSoftness());
    gl.uniform3fv(du['ageTints[0]'], ageColorTints());
    blit(dye.write);
    dye.swap();

    applyDyeEdges(dt);
    textDyePass(dt);
}

function applyForces (dt) {
    forceTime += dt;

    if (config.ELASTICITY > 0) {
        displacementProgram.bind();
        gl.uniform1i(displacementProgram.uniforms.uDisp, displacement.read.attach(0));
        gl.uniform1i(displacementProgram.uniforms.uVelocity, velocity.read.attach(1));
        gl.uniform1f(displacementProgram.uniforms.dt, dt);
        blit(displacement.write);
        displacement.swap();
    }

    if (forcesActive()) {
        const flow = flowUniforms();
        const edgeMode = effectiveEdgeMode();
        const u = forcesProgram.uniforms;
        forcesProgram.bind();
        gl.uniform1i(u.uVelocity, velocity.read.attach(0));
        gl.uniform1i(u.uDye, dye.read.attach(1));
        gl.uniform1i(u.uDisp, displacement.read.attach(2));
        gl.uniform1f(u.dt, dt);
        gl.uniform1f(u.time, forceTime);
        gl.uniform1f(u.aspectRatio, canvas.width / canvas.height);
        gl.uniform1f(u.flowMode, config.FLOW_SPEED > 0 ? flow.mode : -1);
        gl.uniform2f(u.flowDir, flow.x, flow.y);
        gl.uniform1f(u.flowSpeed, config.FLOW_SPEED / 100 * 450);
        const sr = soundReaction();
        gl.uniform1f(u.swirl, config.SWIRL / 100 * 900 + sr.pulse * 500);
        gl.uniform1f(u.turbulence, config.TURBULENCE / 100 * 160 + sr.stir * 120);
        const g = gravityVector();
        gl.uniform2f(u.gravity, g.x, g.y);
        gl.uniform1f(u.elasticity, config.ELASTICITY / 100 * 80);
        gl.uniform1f(u.edgeMode, edgeMode);
        gl.uniform1f(u.cornerMode, CORNER_MODES.indexOf(config.CORNER));
        gl.uniform1f(u.repelStrength, config.REPEL_STRENGTH / 100 * 1500);
        gl.uniform1f(u.repelDistance, 0.01 + config.REPEL_DISTANCE / 100 * 0.34);
        gl.uniform1f(u.edgeFriction, config.EDGE_FRICTION / 100);
        gl.uniform1f(u.edgeBounce, config.EDGE_BOUNCE / 100);
        gl.uniform1f(u.edgeSoftness, config.EDGE_SOFTNESS / 100);
        gl.uniform1f(u.fieldMode, FORCE_FIELDS.indexOf(config.FORCE_FIELD));
        gl.uniform1f(u.fieldStrength, config.FIELD_STRENGTH / 100 * 600);
        blit(velocity.write);
        velocity.swap();
    }

    if (config.VISCOSITY > 0) {
        const total = config.VISCOSITY / 100;
        const iterations = Math.ceil(total / 0.24);
        viscosityProgram.bind();
        gl.uniform2f(viscosityProgram.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
        gl.uniform1f(viscosityProgram.uniforms.alpha, total / iterations);
        for (let i = 0; i < iterations; i++) {
            gl.uniform1i(viscosityProgram.uniforms.uVelocity, velocity.read.attach(0));
            blit(velocity.write);
            velocity.swap();
        }
    }
}

function applyDyeEdges (dt) {
    const edgeMode = effectiveEdgeMode();
    const corner = CORNER_MODES.indexOf(config.CORNER);
    if (edgeMode !== 2 && !(edgeMode !== 1 && corner >= 4)) return;
    const u = edgeDyeProgram.uniforms;
    edgeDyeProgram.bind();
    gl.uniform1i(u.uTarget, dye.read.attach(0));
    gl.uniform1f(u.dt, dt);
    gl.uniform1f(u.aspectRatio, canvas.width / canvas.height);
    gl.uniform1f(u.edgeMode, edgeMode);
    gl.uniform1f(u.cornerMode, edgeMode === 1 ? 0 : corner);
    gl.uniform1f(u.repelDistance, 0.01 + config.REPEL_DISTANCE / 100 * 0.34);
    gl.uniform1f(u.edgeSoftness, config.EDGE_SOFTNESS / 100);
    blit(dye.write);
    dye.swap();
}

function render (target, dt) {
    flushSplats();
    if (config.BLOOM || config.FLARE)
        applyBloom(dye.read, bloom);
    if (config.SUNRAYS) {
        applySunrays(dye.read, dye.write, sunrays);
        blurTarget(sunrays, sunraysTemp, 1);
    }
    if (config.GLOW_INTENSITY > 0)
        applyGlow();
    applyBackgroundBlur();
    const transparent = config.TRANSPARENT || config.BACKGROUND === 'Transparent';

    // Screen filters render the frame offscreen first, then post-process it. A capture gets its
    // own offscreen frame at the image's size, so saved images show the filters too.
    const usePost = postKeywords().length > 0;
    let captureFrame = null;
    if (target == null) {
        if (usePost) ensurePostFramebuffers();
        else releasePostFramebuffers();
    } else if (usePost) {
        captureFrame = createFBO(target.width, target.height, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, gl.LINEAR);
    }
    const dest = target == null ? (usePost ? frameFBO : null) : (captureFrame || target);

    if (target == null || !transparent) {
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.enable(gl.BLEND);
    }
    else {
        gl.disable(gl.BLEND);
    }

    if (dest === frameFBO && dest) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, dest.fbo);
        gl.viewport(0, 0, dest.width, dest.height);
        gl.clearColor(0, 0, 0, 1);
        gl.clear(gl.COLOR_BUFFER_BIT);
    }
    if (!transparent)
        drawBackground(dest);
    if (target == null && transparent)
        drawCheckerboard(dest);
    drawDisplay(dest);
    renderParticles(dest);
    drawTextOverlay(dest);

    if (target == null && usePost) {
        runPost(dt || 0.016, frameFBO, null);
    } else if (captureFrame) {
        runPost(frameDt, captureFrame, target);
        destroyFBO(captureFrame);
    }
}

function drawBackground (target) {
    let width = target == null ? gl.drawingBufferWidth : target.width;
    let height = target == null ? gl.drawingBufferHeight : target.height;
    backgroundProgram.bind();
    gl.uniform3f(backgroundProgram.uniforms.top, bgCurrent.top.r, bgCurrent.top.g, bgCurrent.top.b);
    gl.uniform3f(backgroundProgram.uniforms.bottom, bgCurrent.bottom.r, bgCurrent.bottom.g, bgCurrent.bottom.b);
    gl.uniform3f(backgroundProgram.uniforms.glow, bgCurrent.glow.r, bgCurrent.glow.g, bgCurrent.glow.b);
    gl.uniform1f(backgroundProgram.uniforms.aspectRatio, width / height);
    gl.uniform1f(backgroundProgram.uniforms.brightness, config.BG_BRIGHTNESS / 50);
    gl.uniform1f(backgroundProgram.uniforms.opacity, config.BG_OPACITY / 100);
    gl.uniform1i(backgroundProgram.uniforms.uBlur, (config.BG_BLUR > 0 && bgBlurFBO ? bgBlurFBO : dye.read).attach(5));
    gl.uniform1f(backgroundProgram.uniforms.blurAmount, config.BG_BLUR > 0 && bgBlurFBO ? 0.45 * Math.min(1, config.BG_BLUR / 30) : 0);
    blit(target);
}

function drawCheckerboard (target) {
    checkerboardProgram.bind();
    gl.uniform1f(checkerboardProgram.uniforms.aspectRatio, canvas.width / canvas.height);
    blit(target);
}

function drawDisplay (target) {
    let width = target == null ? gl.drawingBufferWidth : target.width;
    let height = target == null ? gl.drawingBufferHeight : target.height;

    updateKeywords();
    displayMaterial.bind();
    const u = displayMaterial.uniforms;
    gl.uniform2f(u.texelSize, 1.0 / width, 1.0 / height);
    gl.uniform1i(u.uTexture, dye.read.attach(0));
    if (config.BLOOM || config.FLARE)
        gl.uniform1i(u.uBloom, bloom.attach(1));
    if (config.BLOOM) {
        gl.uniform1i(u.uDithering, ditheringTexture.attach(2));
        let scale = getTextureScale(ditheringTexture, width, height);
        gl.uniform2f(u.ditherScale, scale.x, scale.y);
    }
    if (config.SUNRAYS)
        gl.uniform1i(u.uSunrays, sunrays.attach(3));
    if (config.GLOW_INTENSITY > 0 && glowFBO) {
        gl.uniform1i(u.uGlow, glowFBO.attach(4));
        gl.uniform1f(u.glowIntensity, config.GLOW_INTENSITY / 100 * 1.5);
    }
    const spec = SPECULAR_STYLES[config.SPECULAR_STYLE] || SPECULAR_STYLES['Glossy'];
    gl.uniform1f(u.specularPower, spec[0]);
    gl.uniform1f(u.specularStrength, spec[1]);
    gl.uniform1f(u.refraction, config.REFRACTION / 100 * 0.02);
    gl.uniform1f(u.reflection, config.REFLECTION / 100 * 0.8);
    gl.uniform1f(u.transparency, config.TRANSPARENCY / 100 * 0.9);
    gl.uniform1f(u.exposure, exposureScale(config.EXPOSURE));
    gl.uniform1f(u.depth, config.DEPTH / 100);
    gl.uniform1f(u.flareStyle, FLARE_STYLES.indexOf(config.FLARE_STYLE));
    gl.uniform1f(u.blIntensity, config.BLACKLIGHT_INTENSITY / 100);
    gl.uniform1f(u.fluorescence, config.FLUORESCENCE / 100);
    const uv = uvColor();
    gl.uniform1f(u.uvTint, uv ? 1 : 0);
    gl.uniform3f(u.uvColor, uv ? uv[0] : 0, uv ? uv[1] : 0, uv ? uv[2] : 0);
    gl.uniform3f(u.envTop, 0.55, 0.65, 0.85);
    gl.uniform3f(u.envBottom, 0.06, 0.05, 0.08);
    gl.uniform1f(u.fluidAmount, fluidAmount());
    gl.uniform2f(u.dyeTexel, dye.texelSizeX, dye.texelSizeY);
    blit(target);
}

function applyBloom (source, destination) {
    if (bloomFramebuffers.length < 2)
        return;

    let last = destination;

    gl.disable(gl.BLEND);
    bloomPrefilterProgram.bind();
    let knee = config.BLOOM_THRESHOLD * config.BLOOM_SOFT_KNEE + 0.0001;
    let curve0 = config.BLOOM_THRESHOLD - knee;
    let curve1 = knee * 2;
    let curve2 = 0.25 / knee;
    gl.uniform3f(bloomPrefilterProgram.uniforms.curve, curve0, curve1, curve2);
    gl.uniform1f(bloomPrefilterProgram.uniforms.threshold, config.BLOOM_THRESHOLD);
    gl.uniform1i(bloomPrefilterProgram.uniforms.uTexture, source.attach(0));
    blit(last);

    bloomBlurProgram.bind();
    for (let i = 0; i < bloomFramebuffers.length; i++) {
        let dest = bloomFramebuffers[i];
        gl.uniform2f(bloomBlurProgram.uniforms.texelSize, last.texelSizeX, last.texelSizeY);
        gl.uniform1i(bloomBlurProgram.uniforms.uTexture, last.attach(0));
        blit(dest);
        last = dest;
    }

    gl.blendFunc(gl.ONE, gl.ONE);
    gl.enable(gl.BLEND);

    for (let i = bloomFramebuffers.length - 2; i >= 0; i--) {
        let baseTex = bloomFramebuffers[i];
        gl.uniform2f(bloomBlurProgram.uniforms.texelSize, last.texelSizeX, last.texelSizeY);
        gl.uniform1i(bloomBlurProgram.uniforms.uTexture, last.attach(0));
        gl.viewport(0, 0, baseTex.width, baseTex.height);
        blit(baseTex);
        last = baseTex;
    }

    gl.disable(gl.BLEND);
    bloomFinalProgram.bind();
    gl.uniform2f(bloomFinalProgram.uniforms.texelSize, last.texelSizeX, last.texelSizeY);
    gl.uniform1i(bloomFinalProgram.uniforms.uTexture, last.attach(0));
    gl.uniform1f(bloomFinalProgram.uniforms.intensity, config.BLOOM_INTENSITY + soundReaction().glow * 1.2);
    blit(destination);
}

function applySunrays (source, mask, destination) {
    gl.disable(gl.BLEND);
    sunraysMaskProgram.bind();
    gl.uniform1i(sunraysMaskProgram.uniforms.uTexture, source.attach(0));
    blit(mask);

    sunraysProgram.bind();
    gl.uniform1f(sunraysProgram.uniforms.weight, config.SUNRAYS_WEIGHT);
    gl.uniform1i(sunraysProgram.uniforms.uTexture, mask.attach(0));
    blit(destination);
}

function blurTarget (target, temp, iterations) {
    blurProgram.bind();
    for (let i = 0; i < iterations; i++) {
        gl.uniform2f(blurProgram.uniforms.texelSize, target.texelSizeX, 0.0);
        gl.uniform1i(blurProgram.uniforms.uTexture, target.attach(0));
        blit(temp);

        gl.uniform2f(blurProgram.uniforms.texelSize, 0.0, target.texelSizeY);
        gl.uniform1i(blurProgram.uniforms.uTexture, temp.attach(0));
        blit(target);
    }
}

function multipleSplats (amount) {
    for (let i = 0; i < amount; i++) {
        const color = generateColor();
        color.r *= 10.0;
        color.g *= 10.0;
        color.b *= 10.0;
        const x = Math.random();
        const y = Math.random();
        const dx = 1000 * config.INTENSITY * (Math.random() - 0.5);
        const dy = 1000 * config.INTENSITY * (Math.random() - 0.5);
        emitSplat(x, y, dx, dy, color);
    }
}

function splat (x, y, dx, dy, color) {
    const radius = correctRadius(config.SPLAT_RADIUS * splatRadiusScale / 100.0);
    splatQueue.velocity.push(x, y, radius, dx, dy, 0);
    splatQueue.dye.push(x, y, radius, color.r, color.g, color.b);
}

function splatVelocity (x, y, dx, dy, radiusScale) {
    const radius = correctRadius(config.SPLAT_RADIUS * (radiusScale || 1) / 100.0);
    splatQueue.velocity.push(x, y, radius, dx, dy, 0);
}

function applyEffectQueue (queue, target, mode) {
    const n = queue.length / 6;
    if (!n) return;
    const u = pointForceProgram.uniforms;
    const points = new Float32Array(SPLAT_BATCH * 3);
    const params = new Float32Array(SPLAT_BATCH * 3);
    pointForceProgram.bind();
    gl.uniform1f(u.aspectRatio, canvas.width / canvas.height);
    gl.uniform1f(u.wrap, effectiveEdgeMode() === 1 ? 1 : 0);
    gl.uniform1f(u.mode, mode);
    for (let start = 0; start < n; start += SPLAT_BATCH) {
        const count = Math.min(SPLAT_BATCH, n - start);
        for (let i = 0; i < count; i++) {
            const o = (start + i) * 6;
            for (let j = 0; j < 3; j++) {
                points[i * 3 + j] = queue[o + j];
                params[i * 3 + j] = queue[o + 3 + j];
            }
        }
        gl.uniform1i(u.count, count);
        gl.uniform3fv(u['points[0]'], points);
        gl.uniform3fv(u['params[0]'], params);
        gl.uniform1i(u.uTarget, target.read.attach(0));
        blit(target.write);
        target.swap();
    }
    queue.length = 0;
}

function applySplatQueue (queue, target) {
    const n = queue.length / 6;
    if (!n) return;
    const u = splatProgram.uniforms;
    const points = new Float32Array(SPLAT_BATCH * 3);
    const colors = new Float32Array(SPLAT_BATCH * 3);
    splatProgram.bind();
    gl.uniform1f(u.aspectRatio, canvas.width / canvas.height);
    gl.uniform1f(u.wrap, effectiveEdgeMode() === 1 ? 1 : 0);
    for (let start = 0; start < n; start += SPLAT_BATCH) {
        const count = Math.min(SPLAT_BATCH, n - start);
        for (let i = 0; i < count; i++) {
            const o = (start + i) * 6;
            points[i * 3] = queue[o];
            points[i * 3 + 1] = queue[o + 1];
            points[i * 3 + 2] = queue[o + 2];
            colors[i * 3] = queue[o + 3];
            colors[i * 3 + 1] = queue[o + 4];
            colors[i * 3 + 2] = queue[o + 5];
        }
        gl.uniform1i(u.count, count);
        gl.uniform3fv(u['points[0]'], points);
        gl.uniform3fv(u['colors[0]'], colors);
        gl.uniform1i(u.uTarget, target.read.attach(0));
        blit(target.write);
        target.swap();
    }
    queue.length = 0;
}

function flushSplats () {
    if (!splatQueue.velocity.length && !splatQueue.dye.length && !effectQueue.velocity.length && !effectQueue.dye.length) return;
    gl.disable(gl.BLEND);
    // Touch effects first, then splats: the same order as when each ran on its own
    applyEffectQueue(effectQueue.velocity, velocity, 0);
    applyEffectQueue(effectQueue.dye, dye, 1);
    applySplatQueue(splatQueue.velocity, velocity);
    applySplatQueue(splatQueue.dye, dye);
}

function correctRadius (radius) {
    let aspectRatio = canvas.width / canvas.height;
    if (aspectRatio > 1)
        radius *= aspectRatio;
    return radius;
}

// Finishes any edit in a panel field (and closes the phone keyboard) when the fluid is touched
function releaseFocus () {
    const a = document.activeElement;
    if (a && a !== document.body && a.blur) a.blur();
}

canvas.addEventListener('mousedown', e => {
    releaseFocus();
    let posX = scaleByPixelRatio(e.offsetX);
    let posY = scaleByPixelRatio(e.offsetY);
    updatePointerDownData(pointers[0], -1, posX, posY);
});

canvas.addEventListener('mousemove', e => {
    let pointer = pointers[0];
    if (!pointer.down) return;
    let posX = scaleByPixelRatio(e.offsetX);
    let posY = scaleByPixelRatio(e.offsetY);
    updatePointerMoveData(pointer, posX, posY);
});

window.addEventListener('mouseup', () => {
    updatePointerUpData(pointers[0]);
});

// Each finger is tracked by its identifier, so lifting one finger never disturbs the others
function touchPointer (identifier) {
    return pointers.find((p, i) => i > 0 && p.down && p.id === identifier);
}

canvas.addEventListener('touchstart', e => {
    e.preventDefault();
    releaseFocus();
    const touches = e.changedTouches;
    for (let i = 0; i < touches.length; i++) {
        let pointer = touchPointer(touches[i].identifier)
                   || pointers.find((p, j) => j > 0 && !p.down);
        if (pointer == null) {
            pointer = new pointerPrototype();
            pointers.push(pointer);
        }
        let posX = scaleByPixelRatio(touches[i].pageX);
        let posY = scaleByPixelRatio(touches[i].pageY);
        updatePointerDownData(pointer, touches[i].identifier, posX, posY);
    }
});

canvas.addEventListener('touchmove', e => {
    e.preventDefault();
    const touches = e.changedTouches;
    for (let i = 0; i < touches.length; i++) {
        let pointer = touchPointer(touches[i].identifier);
        if (pointer == null) continue;
        let posX = scaleByPixelRatio(touches[i].pageX);
        let posY = scaleByPixelRatio(touches[i].pageY);
        updatePointerMoveData(pointer, posX, posY);
    }
}, false);

function releaseTouches (e) {
    const touches = e.changedTouches;
    for (let i = 0; i < touches.length; i++) {
        let pointer = touchPointer(touches[i].identifier);
        if (pointer == null) continue;
        updatePointerUpData(pointer);
    }
}

window.addEventListener('touchend', releaseTouches);
window.addEventListener('touchcancel', releaseTouches);

// If the page loses focus mid-gesture, let go of everything so nothing stays stuck on
window.addEventListener('blur', () => pointers.forEach(updatePointerUpData));

window.addEventListener('keydown', e => {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'BUTTON')) return;
    if (e.target && e.target.closest && e.target.closest('.rs-ui')) return;
    if (modalOpen()) return;
    if (typing.on && !e.ctrlKey && !e.metaKey && !e.altKey) {
        // Typing mode: keys write into the fluid instead of acting as shortcuts
        if (e.key === 'Escape') stopTyping();
        else if (e.key === 'Enter') typeChar('\n');
        else if (e.key === 'Backspace') typeBackspace();
        else if (e.key && e.key.length === 1) typeChar(e.key);
        else return;
        e.preventDefault();
        return;
    }
    if ((e.ctrlKey || e.metaKey) && e.code === 'KeyZ') {
        e.preventDefault();
        if (e.shiftKey) redo(); else undo();
        return;
    }
    if ((e.ctrlKey || e.metaKey) && e.code === 'KeyY') {
        e.preventDefault();
        redo();
        return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === ' ') {
        e.preventDefault();
        splatStack.push(parseInt(Math.random() * 20) + 5);
    }
    switch (e.code) {
        case 'KeyP':
        case 'KeyF': toggleFreeze(); break;
        case 'KeyR': randomizeConfig(); break;
        case 'KeyC': cyclePalette(); break;
        case 'KeyA': toggleMode('AUTOPLAY', 'Auto-play'); break;
        case 'KeyV': toggleMode('VORTEX', 'Vortex'); break;
        case 'KeyM': cycleMirror(); break;
        case 'KeyK': toggleMode('KALEIDOSCOPE', 'Kaleidoscope'); break;
        case 'KeyB': toggleMode('BLACKLIGHT', 'Blacklight'); break;
        case 'KeyT': toggleMode('TRAILS', 'Color trails'); break;
        case 'KeyN': toggleMode('RAINBOW', 'Rainbow'); break;
        case 'KeyI': toggleMode('RANDOM_INJECTION', 'Random color on touch'); break;
        case 'KeyH': window.RipplUI.toggleHidden(); break;
        case 'KeyG': cycleSetting('GESTURE', GESTURE_MODES, 'Gesture'); break;
        case 'KeyJ': cycleSetting('INJECTION', INJECTION_MODES, 'Injection'); break;
        case 'KeyX': cycleSetting('FORCE_FIELD', FORCE_FIELDS, 'Force field'); break;
        case 'KeyO': toggleMode('PARTICLES', 'Particles'); break;
        case 'KeyQ': cycleSimMode(); break;
        case 'KeyL': cycleSetting('PARTICLE_STYLE', PARTICLE_STYLES, 'Particle style'); break;
        default: return;
    }
    refreshGUI();
});

function updatePointerDownData (pointer, id, posX, posY) {
    pointer.id = id;
    pointer.down = true;
    pointer.moved = false;
    pointer.texcoordX = posX / canvas.width;
    pointer.texcoordY = 1.0 - posY / canvas.height;
    pointer.prevTexcoordX = pointer.texcoordX;
    pointer.prevTexcoordY = pointer.texcoordY;
    pointer.deltaX = 0;
    pointer.deltaY = 0;
    pointer.color = generateColor();
    pointer.justDown = true;
    pointer.heldTime = 0;
    queueInjection(pointer.texcoordX, pointer.texcoordY);
}

function updatePointerMoveData (pointer, posX, posY) {
    pointer.prevTexcoordX = pointer.texcoordX;
    pointer.prevTexcoordY = pointer.texcoordY;
    pointer.texcoordX = posX / canvas.width;
    pointer.texcoordY = 1.0 - posY / canvas.height;
    let dx = correctDeltaX(pointer.texcoordX - pointer.prevTexcoordX);
    let dy = correctDeltaY(pointer.texcoordY - pointer.prevTexcoordY);

    // Sensitivity: low values ignore tiny jitters and soften response, high values amplify
    const sens = config.TOUCH_SENSITIVITY / 100;
    const deadZone = Math.max(0, 0.5 - sens) * 0.003;
    const mag = Math.hypot(dx, dy);
    if (mag <= deadZone) {
        dx = 0;
        dy = 0;
    } else {
        const k = pctScaleTo(config.TOUCH_SENSITIVITY) * (mag - deadZone) / mag;
        dx *= k;
        dy *= k;
        pointer.dirX = dx / Math.hypot(dx, dy);
        pointer.dirY = dy / Math.hypot(dx, dy);
    }

    pointer.deltaX = dx;
    pointer.deltaY = dy;
    pointer.moved = Math.abs(pointer.deltaX) > 0 || Math.abs(pointer.deltaY) > 0;
}

function updatePointerUpData (pointer) {
    pointer.down = false;
}

function correctDeltaX (delta) {
    let aspectRatio = canvas.width / canvas.height;
    if (aspectRatio < 1) delta *= aspectRatio;
    return delta;
}

function correctDeltaY (delta) {
    let aspectRatio = canvas.width / canvas.height;
    if (aspectRatio > 1) delta /= aspectRatio;
    return delta;
}

function generateColor () {
    if (config.RAINBOW)
        return colorAt(Math.random() * 0.08);
    return finishColor(samplePalette(Math.random()));
}

function HSVtoRGB (h, s, v) {
    let r, g, b, i, f, p, q, t;
    i = Math.floor(h * 6);
    f = h * 6 - i;
    p = v * (1 - s);
    q = v * (1 - f * s);
    t = v * (1 - (1 - f) * s);

    switch (i % 6) {
        case 0: r = v, g = t, b = p; break;
        case 1: r = q, g = v, b = p; break;
        case 2: r = p, g = v, b = t; break;
        case 3: r = p, g = q, b = v; break;
        case 4: r = t, g = p, b = v; break;
        case 5: r = v, g = p, b = q; break;
    }

    return {
        r,
        g,
        b
    };
}

function normalizeColor (input) {
    let output = {
        r: input.r / 255,
        g: input.g / 255,
        b: input.b / 255
    };
    return output;
}

function wrap (value, min, max) {
    let range = max - min;
    if (range == 0) return min;
    return (value - min) % range + min;
}

function getResolution (resolution) {
    let aspectRatio = gl.drawingBufferWidth / gl.drawingBufferHeight;
    if (aspectRatio < 1)
        aspectRatio = 1.0 / aspectRatio;

    let min = Math.round(resolution);
    let max = Math.round(resolution * aspectRatio);
    const limit = gl.getParameter(gl.MAX_TEXTURE_SIZE) || 4096;
    if (max > limit) {
        min = Math.round(min * limit / max);
        max = limit;
    }

    if (gl.drawingBufferWidth > gl.drawingBufferHeight)
        return { width: max, height: min };
    else
        return { width: min, height: max };
}

function getTextureScale (texture, width, height) {
    return {
        x: width / texture.width,
        y: height / texture.height
    };
}

function scaleByPixelRatio (input) {
    let pixelRatio = (window.devicePixelRatio || 1) * (renderScaleFactor || 1);
    return Math.floor(input * pixelRatio);
}
;