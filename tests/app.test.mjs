import { test, describe, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { boot, read } from './harness.mjs';

let app = null;
const start = options => (app = boot(options));
afterEach(() => { if (app) app.close(); app = null; });

// A device that has been used before: welcomed, and the app has already recorded a preset choice
// Random look at start is switched off so each test begins on a known preset
const WELCOMED = { 'rippl.welcomed': '1', 'fluidfix.currentPreset': 'Default', 'rippl.device': JSON.stringify({ RANDOM_START: false }) };

function openTab (label, section) {
    app.run('RipplUI.open()');
    app.click(app.$$('.rs-tab').find(t => t.textContent === label));
    if (section) app.click(app.$$('.rs-subtabs .rs-chip').find(c => c.textContent === section));
}

const visibleRows = () => app.$$('.rs-body .rs-row').filter(r => !r.hidden).map(r => r.querySelector('.rs-label') && r.querySelector('.rs-label').textContent);

function row (label) {
    const el = app.$$('.rs-body .rs-row').find(r => r.querySelector('.rs-label') && r.querySelector('.rs-label').textContent === label);
    assert.ok(el, 'control "' + label + '" exists');
    return el;
}

function slide (label, v) {
    const input = row(label).querySelector('input[type=range]');
    input.value = String(v);
    input.dispatchEvent(new app.window.Event('input', { bubbles: true }));
}

describe('startup', () => {
    test('boots and draws frames without errors', () => {
        start();
        app.frames(8);
        assert.deepEqual(app.errors, []);
        assert.match(app.userAgent(), /Pixel 8/, 'the harness pretends to be a phone on every machine');
        assert.deepEqual(app.$$('.rs-dock-btn').map(b => b.textContent), ['Presets', 'Random', 'Controls', 'Freeze', 'Capture']);
        assert.deepEqual(app.$$('.rs-tab').map(t => t.textContent), ['Presets', 'Scene', 'Color', 'Effects', 'Physics', 'Layers', 'System']);
    });

    test('welcome appears once', () => {
        start();
        assert.ok(app.$('.rs-welcome'));
        app.click(app.$('.rs-welcome .rs-btn'));
        assert.equal(app.$('.rs-welcome'), null);
        const stored = app.window.localStorage.getItem('rippl.welcomed');
        app.close();
        start({ storage: { 'rippl.welcomed': stored } });
        assert.equal(app.$('.rs-welcome'), null);
    });

    test('one version number everywhere', () => {
        start({ storage: WELCOMED });
        const version = JSON.parse(read('package.json')).version;
        assert.equal(app.run('APP_VERSION'), version);
        const stamps = read('index.html').match(/\?v=[\w.-]+/g);
        assert.ok(stamps.length >= 4);
        stamps.forEach(s => assert.equal(s, '?v=' + version));
    });
});

describe('controls', () => {
    test('every control in every tab can be used', async () => {
        start({ storage: WELCOMED });
        app.run('RipplUI.open()');
        const Event = app.window.Event;
        let used = 0;
        for (const tab of app.$$('.rs-tab')) {
            app.click(tab);
            const sections = app.$$('.rs-subtabs .rs-chip');
            for (let s = 0; s < Math.max(1, sections.length); s++) {
                if (sections.length) app.click(app.$$('.rs-subtabs .rs-chip')[s]);
                const panel = app.$('.rs-body .rs-panel');
                if (tab.textContent === 'Presets') continue;
                for (const sw of panel.querySelectorAll('.rs-switch')) { app.click(sw); used++; }
                for (const input of panel.querySelectorAll('input[type=range]')) {
                    for (const v of [input.min, input.max, '37']) {
                        input.value = v;
                        input.dispatchEvent(new Event('input', { bubbles: true }));
                    }
                    used++;
                }
                for (const b of panel.querySelectorAll('.rs-chips .rs-chip, .rs-swatch, .rs-quick-btn')) { app.click(b); used++; }
                for (const select of panel.querySelectorAll('select')) {
                    for (let i = 0; i < select.options.length; i++) {
                        select.value = String(i);
                        select.dispatchEvent(new Event('change', { bubbles: true }));
                    }
                    used++;
                }
                for (const input of panel.querySelectorAll('input[type=color]')) {
                    input.value = '#336699';
                    input.dispatchEvent(new Event('input', { bubbles: true }));
                    used++;
                }
                await app.settle();
                app.frames(3);
            }
        }
        assert.ok(used > 150, 'expected well over 150 controls, used ' + used);
        assert.deepEqual(app.errors, []);
    });

    test('a slider writes its tuned engine value and shows a readable figure', () => {
        start({ storage: WELCOMED });
        openTab('Scene');
        slide('Speed', 100);
        assert.equal(app.run('config.SPEED'), 3);
        assert.equal(row('Speed').querySelector('.rs-value').textContent, '3.0×');
        slide('Speed', 50);
        assert.equal(app.run('config.SPEED'), 1);
    });

    test('fade time reaches never, like the original simulation', () => {
        start({ storage: WELCOMED });
        openTab('Physics', 'Fluid');
        const shown = () => row('Fade time').querySelector('.rs-value').textContent;
        const input = row('Fade time').querySelector('input[type=range]');
        assert.equal(input.value, '80', 'the default fade (rate 1) sits at 80%');
        assert.equal(shown(), '3.0 s');
        slide('Fade time', 100);
        assert.equal(app.run('config.DENSITY_DISSIPATION'), 0);
        assert.equal(shown(), 'Never');
        slide('Fade time', 99);
        assert.equal(shown(), '60 s');
        assert.ok(Math.abs(app.run('config.DENSITY_DISSIPATION') - Math.log(20) / 60) < 1e-9);
        slide('Fade time', 0);
        assert.equal(shown(), '0.2 s');
        assert.equal(app.run('pctFadeFrom(0)'), 100);
        assert.equal(app.run('Math.round(pctFadeFrom(pctFadeTo(90)))'), 90);
    });

    test('dependent controls appear only when they apply', async () => {
        start({ storage: WELCOMED });
        openTab('Scene');
        app.run("config.MIRROR_MODE = 'Horizontal'");
        assert.equal(row('Segments').hidden, true);
        app.click(row('Kaleidoscope'));
        await app.settle();
        assert.equal(row('Segments').hidden, false);
        assert.equal(app.run('config.MIRROR_MODE'), 'None', 'kaleidoscope replaces mirror');
    });

    test('controls follow changes the app makes itself', () => {
        start({ storage: WELCOMED });
        openTab('Effects', 'Light');
        assert.equal(row('Bloom').querySelector('.rs-switch').getAttribute('aria-checked'), 'true');
        app.run('config.BLOOM = false');
        app.frames(2);
        assert.equal(row('Bloom').querySelector('.rs-switch').getAttribute('aria-checked'), 'false');
    });

    test('every control has an accessible name', () => {
        start({ storage: WELCOMED });
        app.run('RipplUI.open()');
        for (const tab of app.$$('.rs-tab')) {
            app.click(tab);
            const sections = app.$$('.rs-subtabs .rs-chip');
            for (let s = 0; s < Math.max(1, sections.length); s++) {
                if (sections.length) app.click(app.$$('.rs-subtabs .rs-chip')[s]);
                for (const el of app.$$('.rs-ui button, .rs-ui input, .rs-ui select')) {
                    const labelled = el.getAttribute('aria-labelledby');
                    const name = el.getAttribute('aria-label') || (labelled && app.document.getElementById(labelled).textContent) || el.textContent;
                    assert.ok(name && name.trim(), 'unnamed ' + el.outerHTML.slice(0, 120));
                }
            }
        }
    });
});

describe('finding your way', () => {

    test('every setting, section and button has a short description', () => {
        start({ storage: WELCOMED });
        const missing = [];
        const check = (where, item) => {
            const text = item.help;
            if (!text || text.length < 12 || text.length > 140 || !/[.]$/.test(text)) missing.push(where + ' › ' + (typeof item.label === 'function' ? item.label() : item.label));
        };
        const tabs = app.run('buildTabs()');
        let count = 0;
        tabs.forEach(tab => {
            if (tab.custom) { check('tab', tab); return; }
            tab.sections.forEach(section => {
                check(tab.label, section);
                section.controls.forEach(c => {
                    if (c.type === 'heading') return;
                    if (c.type === 'quick') { c.items.forEach(i => { check(section.label, i); count++; }); return; }
                    check(tab.label + ' › ' + section.label, c);
                    count++;
                });
            });
        });
        assert.deepEqual(missing, []);
        assert.ok(count > 150, 'described ' + count + ' settings');
    });

    test('every choice of the big pickers has its own note', () => {
        start({ storage: WELCOMED });
        const gaps = app.run(`(() => {
            const lists = { SIM_MODE: SIM_MODE_NAMES, GESTURE: GESTURE_MODES, INJECTION: INJECTION_MODES, FORCE_FIELD: FORCE_FIELDS,
                            EDGE: EDGE_MODES, TEXT_MODE: TEXT_MODES, PERFORMANCE_MODE: Object.keys(PERFORMANCE_MODES) };
            const out = [];
            Object.keys(lists).forEach(k => lists[k].forEach(name => { if (!OPTION_HELP[k][name]) out.push(k + ':' + name); }));
            Object.keys(HELP).forEach(k => { if (!(k in config) && !(k in PCT)) out.push('unknown key ' + k); });
            return out.join(', ');
        })()`);
        assert.equal(gaps, '');
    });

    test('the ? button shows and hides descriptions, and remembers the choice', async () => {
        start({ storage: WELCOMED });
        openTab('Scene');
        const button = app.$('.rs-icon-btn[aria-label^="Show a short description"]');
        const sheet = app.$('.rs-sheet');
        assert.equal(sheet.classList.contains('help-on'), false);
        app.click(button);
        assert.equal(sheet.classList.contains('help-on'), true);
        assert.equal(button.getAttribute('aria-pressed'), 'true');

        const mode = row('Mode');
        assert.match(mode.querySelector('.rs-help').textContent, /ready-made scene.*Standard Fluid: plain fluid/);
        app.click(Array.from(mode.querySelectorAll('.rs-chip')).find(c => c.textContent === 'Whirlpool'));
        await app.settle();
        assert.match(mode.querySelector('.rs-help').textContent, /Whirlpool: color pours in at the rim/, 'follows the current choice');

        const speed = row('Speed').querySelector('input');
        assert.equal(app.document.getElementById(speed.getAttribute('aria-describedby')).textContent, app.run('HELP.SPEED'));
        assert.match(app.$('.rs-intro').textContent, /What is happening on screen/);
        const firstQuick = app.$('.rs-help-list div');   // the colon between the two is drawn by the stylesheet
        assert.equal(firstQuick.querySelector('dt').textContent, 'Splash');
        assert.match(firstQuick.querySelector('dd').textContent, /^Adds a handful/);

        const stored = app.window.localStorage.getItem('rippl.help');
        app.close();
        start({ storage: { ...WELCOMED, 'rippl.help': stored } });
        assert.equal(app.$('.rs-sheet').classList.contains('help-on'), true);
    });

    test('search finds settings by name, description or place, and they work in place', async () => {
        start({ storage: WELCOMED });
        app.click(app.$('.rs-icon-btn[aria-label="Search the settings"]'));
        assert.equal(app.run('RipplUI.isOpen()'), true, 'search opens the sheet');
        assert.equal(app.$('.rs-search').hidden, false);
        assert.match(app.$('.rs-empty').textContent, /Type to find/);

        const type = text => {
            const input = app.$('.rs-search-input');
            input.value = text;
            input.dispatchEvent(new app.window.Event('input', { bubbles: true }));
        };

        type('bloom');
        assert.deepEqual(visibleRows(), ['Bloom', 'Bloom intensity', 'Bloom threshold', 'Effect quality'],
            'name matches come first, then settings whose description mentions the word');
        assert.equal(app.$('.rs-crumb').textContent, 'Effects › Light');
        app.click(row('Bloom'));
        await app.settle();
        assert.equal(app.run('config.BLOOM'), false, 'a result is the real control');
        assert.ok(visibleRows().includes('Bloom intensity'), 'results stay visible even when their feature is off');

        type('honey');
        assert.deepEqual(visibleRows(), ['Thickness'], 'matches words in the description');
        type('edges bounce');
        assert.deepEqual(visibleRows(), ['Bounce', 'Corners'],
            'every word must match somewhere, and a match in the name comes first');
        type('zzzz');
        assert.match(app.$('.rs-empty').textContent, /No setting matches “zzzz”/);

        type('gravity');
        app.click(app.$('.rs-crumb'));
        assert.equal(app.$('.rs-search').hidden, true, 'going to a place closes search');
        assert.equal(app.$('.rs-tab[aria-selected="true"]').textContent, 'Physics');
        assert.equal(app.$('.rs-subtabs .rs-chip[aria-selected="true"]').textContent, 'Forces');
        assert.ok(visibleRows().includes('Gravity'));

        app.run('RipplUI.search()');
        assert.equal(app.run('RipplUI.handleBack()'), true);
        assert.equal(app.$('.rs-search').hidden, true, 'Back leaves search first');
        assert.equal(app.run('RipplUI.isOpen()'), true);
        assert.deepEqual(app.errors, []);
    });

    test('a feature’s options appear only while the feature is on', async () => {
        start({ storage: WELCOMED });
        openTab('Layers', 'Particles');
        assert.deepEqual(visibleRows(), ['Particles']);
        app.click(row('Particles'));
        await app.settle();
        assert.ok(visibleRows().length > 12);
        assert.ok(!visibleRows().includes('Single color'));
        app.run("config.PARTICLE_COLOR_MODE = 'Single Color'");
        app.frames(2);
        assert.ok(visibleRows().includes('Single color'));
    });
});

describe('scrolling the controls', () => {
    // jsdom has no layout, so give the controls body the sizes a phone would report
    function fakeSizes (body, view, full) {
        Object.defineProperty(body, 'clientHeight', { configurable: true, get: () => view });
        Object.defineProperty(body, 'scrollHeight', { configurable: true, get: () => full });
        const bar = app.$('.rs-scrollbar');
        Object.defineProperty(bar, 'clientHeight', { configurable: true, get: () => view });
    }

    test('a page taller than the sheet gets a scrollbar that follows it', () => {
        start({ storage: WELCOMED });
        openTab('Color');
        const body = app.$('.rs-body');
        const frame = app.$('.rs-scroll');
        assert.equal(app.$('.rs-scrollbar').getAttribute('aria-hidden'), 'true', 'screen readers use the real scrolling');
        fakeSizes(body, 400, 1600);
        body.scrollTop = 600;
        body.dispatchEvent(new app.window.Event('scroll'));
        assert.ok(frame.classList.contains('overflows'));
        const thumb = app.$('.rs-thumb');
        assert.equal(thumb.style.height, '100px', 'the thumb is the share of the page you can see');
        assert.equal(thumb.style.transform, 'translateY(150px)', 'and sits where you are on the page');
    });

    test('a page that fits has no scrollbar', () => {
        start({ storage: WELCOMED });
        openTab('Color');
        const body = app.$('.rs-body');
        fakeSizes(body, 400, 1600);
        body.dispatchEvent(new app.window.Event('scroll'));
        fakeSizes(body, 400, 380);
        app.click(app.$$('.rs-tab').find(t => t.textContent === 'Presets'));
        assert.ok(!app.$('.rs-scroll').classList.contains('overflows'));
    });

    test('expanding or shrinking the sheet redraws the bar, even without ResizeObserver', () => {
        start({ storage: WELCOMED });
        openTab('Color');
        const body = app.$('.rs-body');
        fakeSizes(body, 400, 700);
        body.dispatchEvent(new app.window.Event('scroll'));
        assert.ok(app.$('.rs-scroll').classList.contains('overflows'));
        const grab = app.$('.rs-grab');
        const tap = type => grab.dispatchEvent(new app.window.PointerEvent(type, { bubbles: true, pointerId: 2, clientY: 50 }));
        fakeSizes(body, 800, 700);   // a tap on the handle expands the sheet, and now everything fits
        tap('pointerdown');
        tap('pointerup');
        assert.ok(!app.$('.rs-scroll').classList.contains('overflows'), 'redrawn as soon as the height is set');
        fakeSizes(body, 400, 700);
        const end = new app.window.Event('transitionend');
        end.propertyName = 'height';
        app.$('.rs-sheet').dispatchEvent(end);
        assert.ok(app.$('.rs-scroll').classList.contains('overflows'), 'and again when the height animation ends');
    });

    // Open a long page and press the thumb: 1200px of scrolling over 300px of track, so 1px moved is 4px scrolled
    function grabThumb (pointerType) {
        start({ storage: WELCOMED });
        openTab('Color');
        const body = app.$('.rs-body');
        const thumb = app.$('.rs-thumb');
        fakeSizes(body, 400, 1600);
        Object.defineProperty(thumb, 'offsetHeight', { configurable: true, get: () => 100 });
        body.dispatchEvent(new app.window.Event('scroll'));
        const pointer = (el, type, clientY, buttons) => el.dispatchEvent(new app.window.PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 1, pointerType, clientY, buttons }));
        pointer(thumb, 'pointerdown', 100, 1);
        pointer(thumb, 'pointermove', 125, 1);
        assert.equal(body.scrollTop, 100, 'dragging the thumb scrolls the page');
        assert.ok(app.$('.rs-scroll').classList.contains('scrubbing'));
        return { body, thumb, pointer };
    }

    test('letting go off the thumb ends the drag', () => {
        const { body, thumb, pointer } = grabThumb('touch');
        pointer(app.$('.rs-body'), 'pointerup', 300, 0);
        assert.ok(!app.$('.rs-scroll').classList.contains('scrubbing'));
        pointer(thumb, 'pointermove', 200, 1);
        assert.equal(body.scrollTop, 100, 'a later move over the thumb does not scroll');
    });

    test('losing the pointer ends the drag', () => {
        const { body, thumb, pointer } = grabThumb('touch');
        pointer(thumb, 'lostpointercapture', 125, 0);
        pointer(thumb, 'pointermove', 200, 1);
        assert.equal(body.scrollTop, 100);
    });

    test('a mouse back over the thumb with no button pressed is not still dragging', () => {
        // The button came up outside the window, so no pointerup ever arrived
        const { body, thumb, pointer } = grabThumb('mouse');
        pointer(thumb, 'pointermove', 200, 0);
        assert.equal(body.scrollTop, 100);
        assert.ok(!app.$('.rs-scroll').classList.contains('scrubbing'));
    });
});

describe('scenes', () => {
    test('every moving scene keeps adding color, with sensible numbers, for as long as it runs', () => {
        start({ storage: WELCOMED });
        const report = JSON.parse(app.run(`(() => {
            const still = ['Standard Fluid', 'Reverse Flow', 'Vortex'];   // the fluid alone, or a driver of their own
            const out = {};
            SIM_MODE_NAMES.filter(n => !still.includes(n)).forEach(name => {
                applySimMode(name);
                let dye = 0, bad = 0;
                for (let i = 0; i < 600; i++) {   // ten seconds at the emitters' 60 steps a second
                    updateSimMode(1 / 60);
                    dye += splatQueue.dye.length / 6;
                    [splatQueue.velocity, splatQueue.dye, effectQueue.velocity, effectQueue.dye]
                        .forEach(q => { bad += q.filter(v => !Number.isFinite(v)).length; q.length = 0; });
                }
                out[name] = { dye, bad };
            });
            return JSON.stringify(out);
        })()`));
        const names = Object.keys(report);
        assert.ok(names.length >= 23, names.length + ' moving scenes');
        names.forEach(name => {
            assert.ok(report[name].dye > 5, name + ' adds color');
            assert.equal(report[name].bad, 0, name + ' only produces finite numbers');
        });
    });

    test('each scene runs in the real loop without errors, and switching scenes forgets the last one', () => {
        start({ storage: WELCOMED });
        app.run('SIM_MODE_NAMES').forEach(name => {
            app.run('applySimMode(' + JSON.stringify(name) + ')');
            assert.equal(app.run('modeState.extra'), null, name + ' starts fresh');
            app.frames(6);
        });
        assert.deepEqual(app.errors, []);
    });

    test('undo, redo and presets that change the scene also forget the last one', () => {
        start({ storage: WELCOMED });
        // Scenes that keep their own state, each in a different shape
        const stateful = ['Pulsar', 'Harmonograph', 'Rain on a Pond', 'Solar Flare'];
        const report = JSON.parse(app.run(`(() => {
            const out = [];
            const names = ${JSON.stringify(stateful)};
            names.forEach(a => names.forEach(b => {
                if (a === b) return;
                applySimMode(a);
                for (let i = 0; i < 120; i++) updateSimMode(1 / 60);
                applyValues(Object.assign(snapshotValues(), { SIM_MODE: b }), false);   // the path undo, redo and presets take
                let error = null, bad = 0;
                try {
                    for (let i = 0; i < 120; i++) {
                        updateSimMode(1 / 60);
                        [splatQueue.velocity, splatQueue.dye, effectQueue.velocity, effectQueue.dye]
                            .forEach(q => { bad += q.filter(v => !Number.isFinite(v)).length; q.length = 0; });
                    }
                } catch (e) { error = String(e); }
                out.push({ from: a, to: b, error, bad });
            }));
            return JSON.stringify(out);
        })()`));
        report.forEach(r => {
            const label = r.from + ' to ' + r.to;
            assert.equal(r.error, null, label + ' runs without errors');
            assert.equal(r.bad, 0, label + ' only produces finite numbers');
        });

        // And in the real loop, which stops for good if a scene throws
        app.run(`applySimMode('Pulsar')`);
        app.frames(5);
        app.run(`applyValues(Object.assign(snapshotValues(), { SIM_MODE: 'Rain on a Pond' }), false)`);
        app.frames(5);
        assert.deepEqual(app.errors, []);
    });

    test('Harmonograph stays on screen after an undo late in its curve', () => {
        start({ storage: WELCOMED });
        const offset = app.run(`(() => {
            applySimMode('Harmonograph');
            for (let i = 0; i < 60 * 40; i++) updateSimMode(1 / 60);   // past its reseed at 26 seconds
            applyValues(snapshotValues(), false);
            let max = 0;
            for (let i = 0; i < 60 * 5; i++) {
                updateSimMode(1 / 60);
                modeState.prev.forEach(p => { max = Math.max(max, Math.abs(p.x - 0.5), Math.abs(p.y - 0.5)); });
            }
            return max;
        })()`);
        assert.ok(offset > 0, 'the pen moves');
        assert.ok(offset <= 0.5, 'the pen stays on screen, ' + offset.toFixed(2) + ' from the centre');
    });
});

describe('presets', () => {
    const cards = () => app.$$('.rs-preset .rs-preset-name').map(n => n.textContent);
    const action = label => app.$$('.rs-actions .rs-btn').find(b => b.textContent === label);

    test('built-in presets are grouped, and the chips jump to each group', () => {
        start({ storage: WELCOMED });
        const groups = JSON.parse(app.run('JSON.stringify(PRESET_GROUPS)'));
        const builtin = JSON.parse(app.run('JSON.stringify(Object.keys(BUILTIN_PRESETS))'));
        const placed = [].concat(...groups.map(g => g.names));
        assert.deepEqual([...placed].sort(), [...builtin].sort(), 'every built-in preset is in exactly one group');
        assert.equal(new Set(placed).size, placed.length);

        openTab('Presets');
        const headings = app.$$('.rs-group-heading').map(h => h.textContent);
        assert.deepEqual(headings, ['Originals', 'Classic', 'Water', 'Fire', 'Air and sky', 'Earth', 'Space']);
        const chips = app.$$('.rs-group-jump .rs-chip');
        assert.deepEqual(chips.map(c => c.textContent), headings);
        // Each heading is followed by its own cards
        app.$$('.rs-group-heading').forEach((h, i) => {
            assert.deepEqual(Array.from(h.nextElementSibling.querySelectorAll('.rs-preset-name')).map(n => n.textContent), groups[i].names);
        });
        let scrolledTo = null;
        app.window.HTMLElement.prototype.scrollIntoView = function () { scrolledTo = this.textContent; };
        app.click(chips[3]);
        assert.equal(scrolledTo, 'Fire');
        assert.deepEqual(app.errors, []);
    });

    test('a built-in preset left out of the groups still shows, under More', () => {
        start({ storage: WELCOMED });
        app.run("BUILTIN_PRESETS['Extra Look'] = { CURL: 7 }");
        openTab('Presets');
        const more = app.$$('.rs-group-heading').find(h => h.textContent === 'More');
        assert.ok(more);
        assert.deepEqual(Array.from(more.nextElementSibling.querySelectorAll('.rs-preset-name')).map(n => n.textContent), ['Extra Look']);
    });

    test('save, rename and delete a look', async () => {
        start({ storage: WELCOMED });
        openTab('Presets');
        assert.ok(app.$('.rs-empty'), 'explains the empty state');
        assert.equal(action('Delete').getAttribute('aria-disabled'), 'true');

        app.run('config.CURL = 12');
        app.click(action('Save this look'));
        assert.ok(cards().includes('My preset'));
        assert.equal(app.$('.rs-empty'), null);

        app.click(action('Rename'));
        const input = app.$('#modal-input');
        assert.equal(app.$('#modal').hidden, false);
        assert.equal(input.value, 'My preset');
        input.value = 'Calm <b>sea</b>';
        app.click(app.$('.modal-btn.primary'));
        assert.ok(cards().includes('Calm bsea/b'), 'markup characters are stripped from names');

        app.click(action('Delete'));
        app.click(app.$('.modal-btn.danger'));
        assert.ok(!cards().includes('Calm bsea/b'));
        assert.equal(app.run('presetState.current'), 'Default');
    });

    test('saving always makes a new preset and leaves the others alone', () => {
        start({ storage: WELCOMED });
        app.run('config.CURL = 5; presetSave()');
        app.run('config.CURL = 9; presetSave()');
        assert.deepEqual(JSON.parse(app.run('JSON.stringify(presetState.user.map(p => [p.name, p.values.CURL]))')),
            [['My preset', 5], ['My preset 2', 9]]);
        assert.equal(app.run('presetState.current'), 'My preset 2');
        assert.equal(app.$('#modal').hidden, true);
    });

    test('with all 10 spaces full, saving asks which preset to overwrite', () => {
        start({ storage: WELCOMED });
        for (let i = 0; i < 10; i++) app.run('config.CURL = ' + i + '; presetSave()');
        assert.equal(app.run('presetState.user.length'), 10);

        app.run('config.CURL = 25; presetSave()');
        assert.equal(app.run('presetState.user.length'), 10, 'nothing is added or changed before choosing');
        assert.equal(app.$('#modal').hidden, false);
        assert.match(app.$('#modal-text').textContent, /overwrite/);
        const choices = app.$$('.modal-btn').map(b => b.textContent);
        assert.deepEqual(choices, ['My preset', ...[2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => 'My preset ' + n), 'Cancel']);

        app.click(app.$$('.modal-btn').find(b => b.textContent === 'My preset 4'));
        assert.equal(app.$('#modal').hidden, true);
        const saved = JSON.parse(app.run('JSON.stringify(presetState.user.map(p => [p.name, p.values.CURL]))'));
        assert.equal(saved.length, 10);
        assert.deepEqual(saved[3], ['My preset 4', 25], 'the chosen one is overwritten and keeps its name');
        assert.deepEqual(saved.filter((p, i) => i !== 3).map(p => p[1]), [0, 1, 2, 4, 5, 6, 7, 8, 9], 'the rest are untouched');
        assert.equal(app.run('presetState.current'), 'My preset 4');
        assert.deepEqual(app.errors, []);
    });

    test('cancelling the overwrite question changes nothing', () => {
        start({ storage: WELCOMED });
        for (let i = 0; i < 10; i++) app.run('config.CURL = ' + i + '; presetSave()');
        app.run('config.CURL = 25; presetSave()');
        app.click(app.$$('.modal-btn').find(b => b.textContent === 'Cancel'));
        assert.deepEqual(JSON.parse(app.run('JSON.stringify(presetState.user.map(p => p.values.CURL))')), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
    });

    test('duplicating into full spaces also asks which preset to replace', () => {
        start({ storage: WELCOMED });
        for (let i = 0; i < 10; i++) app.run('presetSave()');
        app.run('presetClone()');
        assert.equal(app.run('presetState.user.length'), 10);
        assert.equal(app.$('#modal').hidden, false);
        app.click(app.$$('.modal-btn').find(b => b.textContent === 'My preset 2'));
        const names = JSON.parse(app.run('JSON.stringify(presetState.user.map(p => p.name))'));
        assert.equal(names.length, 10);
        assert.equal(names[1], 'My preset 10 copy');
    });

    test('saved looks come back after a restart', () => {
        start({ storage: WELCOMED });
        app.run("config.PALETTE = 'Fire'; config.CURL = 7; presetSave()");
        const storage = { ...WELCOMED };
        ['fluidfix.presets', 'fluidfix.currentPreset'].forEach(k => { storage[k] = app.window.localStorage.getItem(k); });
        app.close();
        start({ storage });
        assert.equal(app.run('presetState.current'), 'My preset');
        assert.equal(app.run('config.CURL'), 7);
        assert.equal(app.run('config.PALETTE'), 'Fire');
    });

    test('imported presets are cleaned before use', () => {
        start({ storage: WELCOMED });
        app.run('presetImport()');
        app.$('#modal-input').value = 'not json';
        app.click(app.$('.modal-btn.primary'));
        assert.match(app.$('#modal-error').textContent, /valid preset/);

        app.$('#modal-input').value = JSON.stringify({
            name: '<img src=x onerror=alert(1)>',
            values: { CURL: 99999, PALETTE: 'Nope', BLOOM: 'yes', SPEED: 2, PAUSED: true, __proto__x: 1 },
        });
        app.click(app.$('.modal-btn.primary'));
        assert.equal(app.$('#modal').hidden, true);
        assert.equal(app.run('config.CURL'), 50, 'numbers are clamped to their range');
        assert.equal(app.run('config.SPEED'), 2);
        assert.equal(app.run('config.PALETTE'), 'Classic', 'unknown choices are dropped');
        assert.equal(app.run('config.BLOOM'), true, 'wrong types are dropped');
        assert.equal(app.run('config.PAUSED'), false, 'runtime state is never imported');
        assert.ok(!/[<>]/.test(app.run('presetState.current')));
        assert.deepEqual(app.errors, []);
    });

    test('undo and redo step through settings', () => {
        start({ storage: WELCOMED });
        app.frames(2);
        app.run('config.CURL = 3');
        app.frames(3);
        app.run('undo()');
        assert.equal(app.run('config.CURL'), 30);
        app.run('redo()');
        assert.equal(app.run('config.CURL'), 3);
    });

    test('every start opens a different built-in preset, applied in full', () => {
        const seen = new Set();
        let last = null;
        for (let i = 0; i < 12; i++) {
            start(last ? { storage: { 'rippl.welcomed': '1', 'fluidfix.currentPreset': last } } : undefined);
            const name = app.run('presetState.current');
            assert.equal(app.run('isBuiltin(presetState.current)'), true);
            assert.notEqual(name, last, 'never the same look twice in a row');
            assert.equal(app.window.localStorage.getItem('fluidfix.currentPreset'), name);
            const values = JSON.parse(app.run('JSON.stringify(BUILTIN_PRESETS[presetState.current])'));
            Object.keys(values).filter(k => typeof values[k] !== 'object').forEach(k =>
                assert.equal(app.run('config.' + k), values[k], name + ': ' + k + ' is applied, not just selected'));
            seen.add(name);
            last = name;
            app.close();
        }
        assert.ok(seen.size >= 6, 'twelve starts gave ' + seen.size + ' different looks');
    });

    test('the welcomed start names the look it picked; the wallpaper keeps its own look', async () => {
        start({ storage: { 'rippl.welcomed': '1' } });
        await new Promise(r => setTimeout(r, 700));
        assert.equal(app.$('#toast').textContent, app.run('presetState.current'));
        app.close();

        start({ url: 'https://localhost/?wallpaper=1', storage: { 'fluidfix.currentPreset': 'Lava Lamp' } });
        assert.equal(app.run('presetState.current'), 'Lava Lamp', 'no random look behind the home screen');
    });

    test('with Random look at start off, a fresh install opens on RGB Swirls and a chosen preset stays', () => {
        const OFF = JSON.stringify({ RANDOM_START: false });
        start({ storage: { 'rippl.device': OFF } });
        assert.equal(app.run('presetState.current'), 'RGB Swirls');
        assert.equal(app.run('config.SWIRL'), 75, 'the look is applied, not just selected');
        assert.equal(app.window.localStorage.getItem('fluidfix.currentPreset'), 'RGB Swirls');
        app.close();

        start({ storage: { 'rippl.welcomed': '1', 'fluidfix.currentPreset': 'Default', 'rippl.device': OFF } });
        assert.equal(app.run('presetState.current'), 'Default', 'Default was a choice, so it stays');
        assert.equal(app.run('config.SWIRL'), 0);
        app.close();

        start({ storage: { 'rippl.welcomed': '1', 'fluidfix.currentPreset': 'Lava Lamp', 'rippl.device': OFF } });
        assert.equal(app.run('presetState.current'), 'Lava Lamp');
        assert.equal(app.run('config.PALETTE'), 'Fire');
    });

    test('Random look at start is a switch in System › App, remembered on this device', () => {
        start({ storage: WELCOMED });
        openTab('System', 'App');
        const sw = row('Random look at start').querySelector('.rs-switch');
        assert.equal(sw.getAttribute('aria-checked'), 'false');
        app.click(sw);
        assert.equal(app.run('deviceSettings.RANDOM_START'), true);
        app.frames(5);
        assert.equal(JSON.parse(app.window.localStorage.getItem('rippl.device')).RANDOM_START, true);
    });

    test('ships its built-in looks, every one valid and different', () => {
        start({ storage: WELCOMED });
        app.frames(2);
        const builtin = JSON.parse(app.run('JSON.stringify(Object.keys(BUILTIN_PRESETS))'));
        assert.deepEqual(builtin, [
            'Default', 'Aurora Dream', 'Lava Lamp', 'Neon Party', 'Ink on Paper', 'Starry Galaxy',
            'Molten Gold', 'Abyss', 'Mandala', 'Storm Cell', 'Pixel Arcade', 'Watercolor', 'Supernova', 'Mercury',
            'RGB Swirls', 'Classic Silk', 'Classic Neon', 'Classic Ink', 'Classic Storm', 'Classic Haze',
            'Smoke', 'Calm Water', 'Wildfire',
            'Ocean Waves', 'Waterfall', 'Maelstrom', 'Lagoon', 'Steam', 'Morning Mist', 'Frost', 'Snowfall', 'Monsoon', 'Bioluminescent Tide', 'Lava Flow', 'Embers', 'Candlelight', 'Volcano', 'Sunspot', 'Blue Flame', 'Northern Sky', 'Twister', 'Electric Arc', 'Cumulus', 'Sandstorm', 'Crystal Cave', 'Toxic Waste', 'Oil Slick', 'Honey Drip', 'Forest Spores', 'Event Horizon', 'Star Nursery',
        ]);
        const seen = new Set();
        builtin.forEach(name => {
            const values = JSON.parse(app.run('JSON.stringify(BUILTIN_PRESETS[' + JSON.stringify(name) + '])'));
            const cleaned = JSON.parse(app.run('JSON.stringify(cleanValues(BUILTIN_PRESETS[' + JSON.stringify(name) + ']))'));
            assert.deepEqual(cleaned, values, name + ': every key exists and every value is in range');
            assert.ok(!('SOUND' in values), name + ': never asks for the microphone on its own');
            const key = JSON.stringify(values);
            assert.ok(!seen.has(key), name + ' is not a copy of another preset');
            seen.add(key);
            app.run('selectPreset(' + JSON.stringify(name) + ', true)');
            app.frames(3);
            assert.equal(app.run('presetState.current'), name);
            assert.match(app.run('presetPreview(' + JSON.stringify(name) + ')'), /gradient/);
        });
        assert.deepEqual(app.errors, []);
    });
});

describe('navigation', () => {
    test('Back closes the top-most thing first', () => {
        start({ storage: WELCOMED });
        const back = () => app.run('RipplUI.handleBack()');
        assert.equal(back(), false, 'nothing to close');

        app.click(app.$('.rs-dock-btn.main'));
        assert.equal(app.run('RipplUI.isOpen()'), true);
        app.run('showPrivacy()');
        assert.equal(back(), true);
        assert.equal(app.$('#modal').hidden, true, 'dialog first');
        assert.equal(app.run('RipplUI.isOpen()'), true);
        assert.equal(back(), true);
        assert.equal(app.run('RipplUI.isOpen()'), false, 'then the sheet');

        app.run('RipplUI.setHidden(true)');
        assert.ok(app.document.body.classList.contains('hide-ui'));
        assert.equal(back(), true);
        assert.ok(!app.document.body.classList.contains('hide-ui'));
    });

    test('the Presets dock button opens the preset gallery', () => {
        start({ storage: WELCOMED });
        app.click(app.$$('.rs-dock-btn')[0]);
        assert.equal(app.run('RipplUI.isOpen()'), true);
        assert.ok(app.$$('.rs-preset').length >= 6);
        assert.equal(app.$('.rs-tab[aria-selected="true"]').textContent, 'Presets');
    });

    test('Freeze shows its state on the dock', () => {
        start({ storage: WELCOMED });
        const freeze = app.$$('.rs-dock-btn')[3];
        app.click(freeze);
        assert.equal(app.run('config.PAUSED'), true);
        assert.equal(freeze.textContent, 'Resume');
        assert.equal(freeze.getAttribute('aria-pressed'), 'true');
    });
});

describe('device settings', () => {
    test('are remembered on the device and validated when read back', async () => {
        start({ storage: WELCOMED });
        openTab('System', 'Performance');
        app.click(row('Performance mode').querySelectorAll('.rs-chip')[0]);   // Battery Saver
        await app.settle();
        app.frames(6);
        const saved = app.window.localStorage.getItem('rippl.device');
        assert.equal(JSON.parse(saved).FPS_LIMIT, '30 FPS');
        app.close();

        start({ storage: { ...WELCOMED, 'rippl.device': saved } });
        assert.equal(app.run('config.FPS_LIMIT'), '30 FPS');
        assert.equal(app.run('config.BATTERY_SAVER'), true);
        app.close();

        const bad = JSON.stringify({ FPS_LIMIT: '9000 FPS', RENDER_SCALE: 'max', DYE_RESOLUTION: 123456, HAPTICS: 'no', RANDOM_START: false });
        start({ storage: { ...WELCOMED, 'rippl.device': bad } });
        assert.equal(app.run('config.FPS_LIMIT'), '60 FPS', 'the phone default');
        assert.equal(app.run('config.RENDER_SCALE'), 85, 'the phone default');
        assert.equal(app.run('config.DYE_RESOLUTION'), 512, 'the phone default');
        assert.equal(app.run('deviceSettings.HAPTICS'), true);
    });
});

describe('live wallpaper', () => {
    const WALL = 'https://localhost/?wallpaper=1';
    const stored = () => JSON.stringify(Object.fromEntries(Object.entries(app.window.localStorage)));

    test('the wallpaper link carries the look, and opening it shows that look with no controls', () => {
        start({ storage: WELCOMED });
        app.run("config.CURL = 7; config.PALETTE = 'Fire'; config.TEXT_CONTENT = 'héllo ✨'");
        const link = app.run('wallpaperLink()');
        assert.match(link, /^https:\/\/localhost\/\?wallpaper=1#look=[\w-]+$/);
        app.close();

        start({ url: link });
        assert.equal(app.run('config.CURL'), 7);
        assert.equal(app.run('config.PALETTE'), 'Fire');
        assert.equal(app.run('config.TEXT_CONTENT'), 'héllo ✨');
        assert.ok(app.document.body.classList.contains('wallpaper-mode'), 'the stylesheet hides the interface');
        assert.match(read('ui.css'), /body\.wallpaper-mode \.rs-ui[^{]*\{[^}]*display:\s*none/);
        app.frames(3);
        assert.deepEqual(app.errors, []);
    });

    test('a look in a link is cleaned like any shared preset', () => {
        start({ storage: WELCOMED });
        const bad = app.run("encodeLook({ CURL: 9999, PALETTE: '<img>', NOT_A_SETTING: 1, BLOOM: false })");
        app.close();
        start({ url: WALL + '#look=' + bad });
        assert.equal(app.run('config.CURL'), 50, 'clamped');
        assert.equal(app.run('config.PALETTE'), 'Classic', 'unknown choice dropped');
        assert.equal(app.run('config.BLOOM'), false);
        assert.equal(app.run("'NOT_A_SETTING' in config"), false);
        app.close();
        start({ url: WALL + '#look=%%%not-base64' });
        assert.equal(app.run('config.PALETTE'), 'Classic', 'nonsense falls back to the default look');
        assert.deepEqual(app.errors, []);
    });

    test('on the phone the wallpaper shows the look that was saved for it', () => {
        start({ url: WALL, storage: { ...WELCOMED, 'rippl.wallpaperLook': JSON.stringify({ CURL: 3, PALETTE: 'Ocean' }), 'fluidfix.currentPreset': 'Neon Party' } });
        assert.equal(app.run('config.CURL'), 3);
        assert.equal(app.run('config.PALETTE'), 'Ocean', 'not the preset the app was last on');
    });

    test('the wallpaper keeps moving by itself and runs lighter than the app', () => {
        start({ url: WALL, storage: { 'rippl.wallpaperLook': JSON.stringify({ SPLASHES: false, PAUSED: true }) } });
        assert.equal(app.run('config.SPLASHES'), true);
        assert.equal(app.run('config.PAUSED'), false);
        assert.equal(app.run('config.FPS_LIMIT'), '30 FPS');
        assert.equal(app.run('config.ADAPTIVE_QUALITY'), true);
        assert.ok(app.run('config.RENDER_SCALE') <= 70);
    });

    test('the wallpaper never changes what the app has saved', () => {
        const storage = { ...WELCOMED, 'rippl.wallpaperLook': JSON.stringify({ CURL: 3 }) };
        start({ url: WALL, storage });
        const before = stored();
        app.run("config.CURL = 20; config.RENDER_SCALE = 40; presetSave(); storeSet('rippl.device', 'x')");
        app.frames(10);
        assert.equal(stored(), before);
    });

    test('it stops drawing while hidden and picks up a newly saved look when shown again', () => {
        start({ url: WALL, storage: { 'rippl.wallpaperLook': JSON.stringify({ CURL: 3 }) } });
        app.frames(2);
        app.run('RipplWallpaper.setVisible(false)');
        app.frames(2);
        assert.equal(app.pendingFrames(), 0, 'no more frames are asked for');
        app.window.localStorage.setItem('rippl.wallpaperLook', JSON.stringify({ CURL: 11 }));
        app.run('RipplWallpaper.setVisible(true)');
        assert.equal(app.pendingFrames(), 1);
        assert.equal(app.run('config.CURL'), 11);
        app.run('RipplWallpaper.setVisible(true)');
        assert.equal(app.pendingFrames(), 1, 'showing twice does not double the frame rate');
        app.frames(3);
        assert.deepEqual(app.errors, []);
    });

    test('in the app, “Set as live wallpaper” saves the look and opens Android’s wallpaper screen', async () => {
        start({ native: true, storage: WELCOMED });
        app.run("config.CURL = 9");
        openTab('System', 'Capture');
        app.click(app.$$('.rs-body .rs-btn').find(b => b.textContent === 'Set as live wallpaper'));
        await app.settle();
        assert.equal(JSON.parse(app.window.localStorage.getItem('rippl.wallpaperLook')).CURL, 9);
        assert.ok(app.nativeCalls.some(c => c.plugin === 'RipplDevice' && c.method === 'setLiveWallpaper'));
        assert.deepEqual(app.errors, []);
    });

    test('in a browser, it offers a link for a desktop wallpaper app', () => {
        start({ storage: WELCOMED });
        openTab('System', 'Capture');
        app.click(app.$$('.rs-body .rs-btn').find(b => b.textContent === 'Use as a live desktop background'));
        assert.equal(app.$('#modal').hidden, false);
        assert.match(app.$('#modal-input').value, /\?wallpaper=1#look=/);
        assert.deepEqual(app.$$('.modal-btn').map(b => b.textContent), ['Close', 'Preview', 'Copy link']);
        assert.equal(app.nativeCalls.length, 0);
    });
});

describe('menu look', () => {
    const css = read('ui.css');

    test('the menu is see-through, with a dark plate behind its text', () => {
        const glass = css.match(/--rs-glass:\s*rgba\(([^)]+)\)/);
        assert.ok(glass, 'the menu background has its own color');
        assert.ok(parseFloat(glass[1].split(',')[3]) <= 0.2, 'and it is almost fully transparent');
        const plate = css.match(/--rs-plate:\s*rgba\(([^)]+)\)/);
        assert.ok(plate && parseFloat(plate[1].split(',')[3]) >= 0.6, 'text sits on a mostly opaque plate');
        ['.rs-label', '.rs-heading', '.rs-value', '.rs-help', '.rs-tab'].forEach(sel =>
            assert.match(css, new RegExp('\\' + sel + '[^{]*\\{[^}]*var\\(--rs-plate\\)'), sel + ' has the plate'));
    });

    test('every animation it uses is defined, and all of them stop for reduced motion', () => {
        const used = new Set([...css.matchAll(/animation:\s*([a-z-]+)\s/g)].map(m => m[1]).filter(n => n !== 'none'));
        const defined = new Set([...css.matchAll(/@keyframes\s+([a-z-]+)/g)].map(m => m[1]));
        assert.ok(used.has('rs-turn') && used.has('rs-flow'), 'the border and the controls are animated');
        used.forEach(name => assert.ok(defined.has(name), name + ' has keyframes'));
        const reduced = css.slice(css.lastIndexOf('@media (prefers-reduced-motion: reduce)'));
        assert.match(reduced, /::before/);
        assert.match(reduced, /\.rs-range/);
    });
});

describe('fluid color over its life', () => {
    const tints = () => JSON.parse(app.run('JSON.stringify(Array.from(ageColorTints()))'));

    test('eight colors and their adjustments appear only while the feature is on', async () => {
        start({ storage: WELCOMED });
        openTab('Color', 'Palette');
        assert.ok(visibleRows().includes('Change color with age'));
        assert.ok(!visibleRows().includes('Color 1'));
        app.click(row('Change color with age'));
        await app.settle();
        ['How many colors', 'Color 1', 'Color 2', 'Color 3', 'Color 4', 'Color 5', 'Color 6', 'Color 7', 'Color 8',
            'Saturation', 'Change sharpness', 'Time to change'].forEach(label =>
            assert.ok(visibleRows().includes(label), label));
        app.frames(3);
        assert.deepEqual(app.errors, []);
    });

    test('only as many colors as are in use are shown', () => {
        start({ storage: WELCOMED });
        app.run('config.AGE_COLORS = true; config.AGE_COLOR_COUNT = 3');
        openTab('Color', 'Palette');
        app.frames(2);
        assert.ok(visibleRows().includes('Color 3'));
        assert.ok(!visibleRows().includes('Color 4'));
        assert.ok(!visibleRows().includes('Color 8'));
    });

    test('a chosen color sets the hue; brightness comes from the fluid', () => {
        start({ storage: WELCOMED });
        app.run('config.AGE_COLOR_1 = { r: 255, g: 0, b: 0 }; config.AGE_COLOR_2 = { r: 100, g: 50, b: 0 }; config.AGE_COLOR_3 = { r: 0, g: 0, b: 0 }');
        const t = tints();
        assert.equal(t.length, 24, 'eight colors, three channels each');
        assert.deepEqual(t.slice(0, 3), [1, 0, 0]);
        assert.deepEqual(t.slice(3, 6), [1, 0.5, 0], 'a dark shade is as bright as a light one');
        assert.deepEqual(t.slice(6, 9), [1, 1, 1], 'black would erase the fluid, so it counts as white');
    });

    test('saturation runs from white to the full color', () => {
        start({ storage: WELCOMED });
        app.run('config.AGE_COLOR_1 = { r: 255, g: 0, b: 0 }; config.AGE_COLOR_SATURATION = 0');
        assert.deepEqual(tints().slice(0, 3), [1, 1, 1]);
        app.run('config.AGE_COLOR_SATURATION = 50');
        assert.deepEqual(tints().slice(0, 3), [1, 0.5, 0.5]);
        app.run('config.AGE_COLOR_SATURATION = 100');
        assert.deepEqual(tints().slice(0, 3), [1, 0, 0]);
    });

    test('sharpness runs from one long blend to a sudden switch', () => {
        start({ storage: WELCOMED });
        // The blend between two colors covers this much of the time between them, either side of halfway
        const soft = pct => app.run('config.AGE_COLOR_SHARPNESS = ' + pct + '; ageColorSoftness()');
        assert.equal(soft(0), 0.5, 'blending the whole way');
        assert.ok(soft(100) > 0 && soft(100) < 0.02, 'all but instant, and never zero');
        assert.ok(soft(50) < soft(0) && soft(50) > soft(100));
    });

    test('the time slider runs from 1 second to 30', () => {
        start({ storage: WELCOMED });
        const seconds = pct => app.run('config.AGE_COLOR_TIME = ' + pct + '; ageColorSeconds()');
        assert.equal(seconds(0), 1);
        assert.equal(seconds(100), 30);
        assert.ok(seconds(50) > 1 && seconds(50) < 30);
    });

    test('new fluid starts in the first color', () => {
        start({ storage: WELCOMED });
        app.run('config.AGE_COLORS = true; config.AGE_COLOR_1 = { r: 0, g: 0, b: 255 }');
        const c = JSON.parse(app.run('JSON.stringify(generateColor())'));
        assert.equal(c.r, 0);
        assert.equal(c.g, 0);
        assert.ok(c.b > 0);
    });

    test('the colors are saved with a preset, and a shared preset can’t ask for more than eight', () => {
        start({ storage: WELCOMED });
        app.run('config.AGE_COLORS = true; config.AGE_COLOR_8 = { r: 1, g: 2, b: 3 }; config.AGE_COLOR_SHARPNESS = 80; presetSave()');
        const saved = JSON.parse(app.run('JSON.stringify(presetState.user[0].values)'));
        assert.equal(saved.AGE_COLORS, true);
        assert.deepEqual(saved.AGE_COLOR_8, { r: 1, g: 2, b: 3 });
        assert.equal(saved.AGE_COLOR_SHARPNESS, 80);
        assert.equal(app.run("cleanValues({ AGE_COLOR_COUNT: 99 }).AGE_COLOR_COUNT"), 8);
        assert.equal(app.run("cleanValues({ AGE_COLOR_COUNT: 0 }).AGE_COLOR_COUNT"), 2);
    });
});

describe('particles', () => {
    test('start out waiting for fluid instead of scattered over the screen', () => {
        start({ storage: WELCOMED });
        const ages = JSON.parse(app.run('JSON.stringify(Array.from(newParticleState(4, 4)).filter((v, i) => i % 4 === 2))'));
        assert.equal(ages.length, 16);
        assert.ok(ages.every(age => age < 0), 'a negative age means "not born yet"');
        assert.deepEqual(app.errors, []);
    });

    test('each particle carries its own momentum, kept only while particles are on', () => {
        start({ storage: WELCOMED });
        app.run('config.PARTICLES = true');
        app.frames(3);
        assert.equal(app.run('!!particles.momentum'), true);
        assert.equal(app.run('particles.momentum.read.width === particles.state.read.width && particles.momentum.read.height === particles.state.read.height'), true);
        app.run('config.PARTICLES = false');
        app.frames(2);
        assert.equal(app.run('particles.momentum'), null, 'freed with the rest');
        assert.deepEqual(app.errors, []);
    });

    test('the Speed help no longer says particles follow the fluid', () => {
        start({ storage: WELCOMED });
        assert.doesNotMatch(app.run('HELP.PARTICLE_SPEED'), /follow/);
    });

    test('how fast particles slow down and how hard they are pushed outward are settings', async () => {
        start({ storage: WELCOMED });
        // The middle of each slider is the feel the app shipped with
        assert.equal(app.run('particleDrag()'), 1.3);
        assert.equal(app.run('particlePush()'), 0.45);
        app.run('config.PARTICLE_DRAG = 0; config.PARTICLE_PUSH = 0');
        assert.equal(app.run('particleDrag()'), 0, 'at 0% particles never slow down');
        assert.equal(app.run('particlePush()'), 0, 'at 0% nothing pushes them outward');
        app.run('config.PARTICLE_DRAG = 100; config.PARTICLE_PUSH = 100');
        assert.ok(app.run('particleDrag()') > 1.3);
        assert.ok(app.run('particlePush()') > 0.45);

        openTab('Layers', 'Particles');
        app.click(row('Particles'));
        await app.settle();
        assert.ok(visibleRows().includes('Slow down'));
        assert.ok(visibleRows().includes('Outward push'));
        assert.deepEqual(app.errors, []);
    });

    test('the Spread help says particles come from the fluid', () => {
        start({ storage: WELCOMED });
        assert.match(app.run('HELP.PARTICLE_SPREAD'), /fluid/);
    });
});

describe('staying up on any device', () => {
    const loseGraphics = () => app.$('canvas').dispatchEvent(new app.window.Event('webglcontextlost', { cancelable: true }));
    const restoreGraphics = () => app.$('canvas').dispatchEvent(new app.window.Event('webglcontextrestored'));
    // Reloading can't happen inside the test page, so count the requests instead
    const countReloads = () => app.run('var reloads = 0; reloadApp = () => { reloads++; };');
    const resets = (...secondsAgo) => JSON.stringify(secondsAgo.map(s => Date.now() - s * 1000));
    const HEAVY = JSON.stringify({ DYE_RESOLUTION: 2048, EFFECT_QUALITY: 'Ultra', RENDER_SCALE: 100, PARTICLE_LIMIT: 'Maximum', ADAPTIVE_QUALITY: false, RANDOM_START: false });

    test('a new phone starts in Balanced mode rather than flat out', () => {
        start({ storage: WELCOMED });
        assert.equal(app.run('config.PERFORMANCE_MODE'), 'Balanced');
        assert.equal(app.run('config.FPS_LIMIT'), '60 FPS');
        assert.equal(app.run('config.RENDER_SCALE'), 85);
        assert.equal(app.run('config.ADAPTIVE_QUALITY'), true);
    });

    test('one graphics reset keeps the look and the device settings, and reloads', () => {
        start({ storage: { ...WELCOMED, 'rippl.device': HEAVY } });
        countReloads();
        app.run('config.CURL = 42');
        loseGraphics();
        restoreGraphics();
        assert.equal(app.run('reloads'), 1);
        assert.equal(JSON.parse(app.window.localStorage.getItem('fluidfix.recover')).CURL, 42);
        const stored = { ...WELCOMED, 'rippl.device': HEAVY, 'rippl.gfxResets': app.window.localStorage.getItem('rippl.gfxResets') };
        app.close();

        start({ storage: stored });
        assert.equal(app.run('config.DYE_RESOLUTION'), 2048, 'a single reset is not blamed on the settings');
        assert.equal(app.run('config.EFFECT_QUALITY'), 'Ultra');
    });

    test('a second reset within two minutes restarts on safe settings and says so', () => {
        start({ storage: { ...WELCOMED, 'rippl.device': HEAVY, 'rippl.gfxResets': resets(40, 5) } });
        assert.equal(app.run('config.DYE_RESOLUTION'), 512);
        assert.equal(app.run('config.EFFECT_QUALITY'), 'Low');
        assert.equal(app.run('config.RENDER_SCALE'), 70);
        assert.equal(app.run('config.PARTICLE_LIMIT'), 'Medium');
        assert.equal(app.run('config.ADAPTIVE_QUALITY'), true);
        assert.match(app.$('#toast').textContent, /kept resetting.*quality lowered/i);
        assert.equal(JSON.parse(app.window.localStorage.getItem('rippl.device')).DYE_RESOLUTION, 512, 'the safe settings are saved');
        assert.deepEqual(app.errors, []);
    });

    test('resets from long ago are not counted', () => {
        start({ storage: { ...WELCOMED, 'rippl.device': HEAVY, 'rippl.gfxResets': resets(4000, 600) } });
        assert.equal(app.run('config.DYE_RESOLUTION'), 2048);
    });

    test('after four resets in two minutes the app stops reloading and explains', () => {
        start({ storage: { ...WELCOMED, 'rippl.gfxResets': resets(60, 40, 20) } });
        countReloads();
        loseGraphics();
        restoreGraphics();
        assert.equal(app.run('reloads'), 0, 'no reload loop');
        assert.match(app.$('.rs-fatal').textContent, /graphics keep resetting/i);
        assert.deepEqual(app.errors, []);
    });

    test('color sharpness is held to what the device’s memory can carry', () => {
        start({ storage: { ...WELCOMED, 'rippl.device': HEAVY }, deviceMemory: 2 });
        app.frames(2);
        assert.equal(app.run('config.DYE_RESOLUTION'), 2048, 'the choice itself is kept');
        assert.equal(app.run('perf.appliedDye'), 1024);
        assert.match(app.$('#toast').textContent, /Color sharpness limited to High on this device/);
        app.close();

        start({ storage: { ...WELCOMED, 'rippl.device': HEAVY }, deviceMemory: 8 });
        app.frames(2);
        assert.equal(app.run('perf.appliedDye'), 2048);
        app.close();

        start({ storage: { ...WELCOMED, 'rippl.device': HEAVY } });   // a phone that reports nothing
        app.frames(2);
        assert.equal(app.run('perf.appliedDye'), 1536);
    });

    test('a GPU that can’t draw into floating-point textures gets a message, not a blank screen', () => {
        start({ storage: WELCOMED, gl: { incompleteFramebuffers: true } });
        assert.match(app.$('.rs-fatal').textContent, /graphics can’t draw into the floating-point textures/);
        assert.equal(app.errors.length, 1, 'the app stops there');
    });

    test('a GPU that can’t build the simulation’s shaders gets a message, not a blank screen', () => {
        start({ storage: WELCOMED, gl: { linkFails: true } });
        assert.match(app.$('.rs-fatal').textContent, /graphics couldn’t prepare the simulation/);
        assert.equal(app.errors.length, 1, 'the app stops there');
    });

    test('slow frames don’t pile extra solver passes on a struggling device', () => {
        start({ storage: WELCOMED });
        app.run('config.FPS_LIMIT = "Unlimited"; config.BATTERY_SAVER = false;');
        const substeps = (frameMs, simDt) => app.run(`perf.emaInterval = ${frameMs}; simSubsteps(${simDt})`);
        assert.equal(substeps(16, 0.016), 1);
        assert.equal(substeps(16, 0.2), 6, 'a fast device takes as many passes as accuracy asks for');
        assert.equal(substeps(60, 0.2), 2, 'a struggling one takes at most two');
        app.run('config.FPS_LIMIT = "15 FPS"');
        assert.equal(substeps(66, 0.2), 6, 'a frame rate limit is not struggling');
    });

    test('the frame rate limit holds its average on a faster screen', () => {
        start({ storage: WELCOMED });
        app.run('config.FPS_LIMIT = "30 FPS"; config.BATTERY_SAVER = false; perf.lastFrameAt = 0;');
        // One second of a 120 Hz screen
        const drawn = app.run('(() => { let n = 0; for (let i = 1; i <= 120; i++) if (frameAllowed(i * 1000 / 120)) n++; return n; })()');
        assert.ok(drawn >= 29 && drawn <= 31, 'drew ' + drawn + ' frames');
    });

    test('screen filter buffers are freed when the last filter is switched off', () => {
        start({ storage: WELCOMED });
        app.frames(2);
        assert.equal(app.run('frameFBO'), null, 'nothing is held while no filter is on');
        app.run('config.INVERT = true');
        app.frames(2);
        assert.notEqual(app.run('frameFBO'), null);
        app.run('config.INVERT = false');
        app.frames(2);
        assert.equal(app.run('frameFBO'), null);
        assert.equal(app.run('historyFBO'), null);
        assert.deepEqual(app.errors, []);
    });

    test('adaptive quality waits longer to raise again after a raise that didn’t hold', () => {
        start({ storage: WELCOMED });
        const feed = (frameMs, seconds) => app.run(`perf.emaInterval = ${frameMs}; updateAdaptive(${seconds}); perf.adaptLevel`);
        assert.equal(feed(40, 1.6), 1, 'slow frames lower the quality');
        assert.equal(feed(16, 5.1), 0, 'five smooth seconds raise it again');
        assert.equal(feed(40, 1.6), 1, 'which did not hold');
        assert.equal(feed(16, 5.1), 1, 'so five smooth seconds are no longer enough');
        assert.equal(feed(16, 15), 0, 'twenty are');
    });
});

describe('inside the Android app', () => {
    const calls = (plugin, method) => app.nativeCalls.filter(c => c.plugin === plugin && c.method === method);
    const wait = async () => { for (let i = 0; i < 5; i++) await app.settle(); };

    test('Capture saves to the gallery', async () => {
        start({ native: true, storage: WELCOMED });
        app.click(app.$$('.rs-dock-btn')[4]);
        await wait();
        const [save] = calls('RipplDevice', 'saveImage');
        assert.ok(save, 'asked the app to save the image');
        assert.match(save.options.name, /^rippl-\d{8}-\d{6}\.png$/);
        assert.ok(save.options.data.length > 0);
        assert.equal(app.$('#toast').textContent, 'Saved to your gallery');
    });

    test('sharing a preset sends a file through the share sheet', async () => {
        start({ native: true, storage: WELCOMED });
        app.run('presetExport()');
        const labels = Array.from(app.$$('.modal-btn')).map(b => b.textContent);
        assert.deepEqual(labels, ['Close', 'Share', 'Copy'], 'no browser download inside the app');
        app.click(app.$$('.modal-btn')[1]);
        await wait();
        assert.equal(calls('Filesystem', 'writeFile')[0].options.path, 'Default.rippl.json');
        assert.equal(calls('Share', 'share')[0].options.files.join(), 'file:///cache/Default.rippl.json');
    });

    test('Back minimizes the app only when nothing is open', async () => {
        start({ native: true, storage: WELCOMED });
        app.run('RipplUI.open()');
        app.window.__fireNative('App.backButton');
        assert.equal(app.run('RipplUI.isOpen()'), false);
        assert.equal(calls('App', 'minimizeApp').length, 0);
        app.window.__fireNative('App.backButton');
        assert.equal(calls('App', 'minimizeApp').length, 1);
    });

    test('haptics follow the setting, and hiding the controls hides the system bars', async () => {
        start({ native: true, storage: WELCOMED });
        openTab('System', 'App');
        app.click(row('Haptic feedback'));
        await wait();
        const before = calls('Haptics', 'impact').length;
        app.click(row('Keep the screen on'));
        await wait();
        assert.equal(calls('Haptics', 'impact').length, before, 'no vibration once switched off');
        assert.equal(calls('RipplDevice', 'setKeepAwake')[0].options.on, true);
        app.run('RipplUI.setHidden(true)');
        assert.equal(calls('SystemBars', 'hide').length, 1);
        assert.equal(app.window.navigator.serviceWorker, undefined);
    });
});

describe('reacts to the world', () => {
    const motion = (withGravity, without) => {
        const ev = new app.window.Event('devicemotion');
        Object.defineProperty(ev, 'accelerationIncludingGravity', { value: withGravity });
        Object.defineProperty(ev, 'acceleration', { value: without || { x: 0, y: 0, z: 0 } });
        app.window.dispatchEvent(ev);
    };

    test('tilting the phone turns gravity toward the low side', () => {
        start({ storage: WELCOMED });
        app.run('config.TILT = true; config.GRAVITY = 50');
        app.frames(1);
        // Upright: gravity reads +9.8 along the device's y axis, so "down" is straight down the screen
        motion({ x: 0, y: 9.8, z: 0 });
        app.frames(5);
        let g = app.run('gravityVector()');
        assert.ok(g.y < -100 && Math.abs(g.x) < 1, 'pulls down the screen: ' + JSON.stringify(g));
        // Leaning the phone onto its right side: gravity now reads along +x
        motion({ x: 9.8, y: 0, z: 0 });
        app.frames(20);
        g = app.run('gravityVector()');
        assert.ok(g.x < -100 && Math.abs(g.y) < 20, 'pulls toward the right side, which is -x on screen: ' + JSON.stringify(g));
        // Off: back to plain downward gravity
        app.run('config.TILT = false');
        assert.equal(app.run('JSON.stringify(gravityVector())'), '{"x":0,"y":-350}');
        assert.deepEqual(app.errors, []);
    });

    // A stand-in for the browser's microphone and audio analysis
    function fakeMicrophone (spectrum, { refuse = false } = {}) {
        const w = app.window;
        const mic = { opened: 0, stopped: 0, spectrum };
        w.navigator.mediaDevices = {
            getUserMedia () {
                if (refuse) return Promise.reject(new w.Error('NotAllowedError'));
                mic.opened++;
                return Promise.resolve({ getTracks: () => [{ stop () { mic.stopped++; } }] });
            },
        };
        w.AudioContext = class {
            constructor () { this.sampleRate = 48000; }
            createAnalyser () {
                return { fftSize: 2048, frequencyBinCount: 1024, smoothingTimeConstant: 0,
                         getByteFrequencyData (out) { mic.spectrum(out); } };
            }
            createMediaStreamSource () { return { connect () {} }; }
            resume () { return Promise.resolve(); }
            close () { return Promise.resolve(); }
        };
        return mic;
    }
    const silence = out => out.fill(0);
    // Loud at the bottom of the spectrum, quiet above (bins are ~23 Hz wide at 48 kHz / 2048)
    const bassHit = out => { out.fill(0); for (let i = 2; i < 9; i++) out[i] = 240; };
    const hiss = out => { out.fill(0); for (let i = 90; i < 340; i++) out[i] = 180; };

    test('sound stirs, glows and sparks, and a bass hit bursts color', async () => {
        start({ storage: WELCOMED });
        const mic = fakeMicrophone(silence);
        openTab('Scene', 'Reacts to');
        app.click(row('Sound reactive').querySelector('.rs-switch'));
        await app.settle();
        assert.equal(mic.opened, 1, 'the microphone opens when the switch goes on');
        app.frames(10);
        let r = app.run('JSON.parse(JSON.stringify(soundReaction()))');
        assert.ok(r.stir === 0 && r.glow === 0 && r.sparks === 0, 'silence does nothing: ' + JSON.stringify(r));
        mic.spectrum = hiss;
        app.frames(4);
        r = app.run('JSON.parse(JSON.stringify(soundReaction()))');
        assert.ok(r.sparks > 0.2, 'treble sparks the particles: ' + JSON.stringify(r));
        assert.ok(r.stir > 0 && r.glow > 0, 'and any sound stirs and glows');
        assert.equal(app.run('sound.beats'), 0, 'hiss is not a beat');
        mic.spectrum = silence;
        app.frames(20);
        mic.spectrum = bassHit;
        app.frames(2);
        assert.equal(app.run('sound.beats'), 1, 'a bass hit is one beat');
        app.frames(2);
        assert.equal(app.run('sound.beats'), 1, 'holding the note is not another beat');
        app.click(row('Sound reactive').querySelector('.rs-switch'));
        app.frames(2);
        assert.equal(mic.stopped, 1, 'switching off releases the microphone');
        assert.deepEqual(app.errors, []);
    });

    test('when the microphone is refused, Sound switches itself off and says so', async () => {
        start({ storage: WELCOMED });
        fakeMicrophone(silence, { refuse: true });
        openTab('Scene', 'Reacts to');
        app.click(row('Sound reactive').querySelector('.rs-switch'));
        await app.settle();
        await app.settle();
        assert.equal(app.run('config.SOUND'), false);
        assert.match(app.$('.toast, .rs-toast, #toast') ? app.$('.toast, .rs-toast, #toast').textContent : app.document.body.textContent, /microphone/i);
    });

    test('the microphone is released while the app is hidden and opened again when shown', async () => {
        start({ storage: WELCOMED });
        const mic = fakeMicrophone(silence);
        app.run('config.SOUND = true');
        app.frames(2);
        await app.settle();
        assert.equal(mic.opened, 1);
        Object.defineProperty(app.document, 'visibilityState', { value: 'hidden', configurable: true });
        app.document.dispatchEvent(new app.window.Event('visibilitychange'));
        app.frames(2);
        assert.equal(mic.stopped, 1, 'released while hidden');
        Object.defineProperty(app.document, 'visibilityState', { value: 'visible', configurable: true });
        app.document.dispatchEvent(new app.window.Event('visibilitychange'));
        app.frames(2);
        await app.settle();
        assert.equal(mic.opened, 2, 'opened again when shown');
    });

    test('on the wallpaper the microphone stays closed unless the app allows it', async () => {
        const look = JSON.stringify({ SOUND: true });
        start({ url: 'https://localhost/?wallpaper=1', storage: { 'rippl.wallpaperLook': look } });
        let mic = fakeMicrophone(silence);
        app.frames(3);
        await app.settle();
        assert.equal(mic.opened, 0, 'off by default');
        app.close();
        start({ url: 'https://localhost/?wallpaper=1', storage: { 'rippl.wallpaperLook': look, 'rippl.device': JSON.stringify({ WALLPAPER_MIC: true }) } });
        mic = fakeMicrophone(silence);
        app.frames(3);
        await app.settle();
        assert.equal(mic.opened, 1, 'allowed in the app');
        app.run('RipplWallpaper.setVisible(false)');
        app.frames(2);
        assert.equal(mic.stopped, 1, 'released while the home screen is covered');
    });

    const lightMode = () => { app.window.matchMedia = q => ({ matches: /light/.test(q), addEventListener () {}, removeEventListener () {} }); };
    const bg = () => app.run('JSON.parse(JSON.stringify(backgroundTarget()))');
    const paletteSample = () => app.run('JSON.stringify([0, 0.3, 0.6, 0.9].map(samplePalette))');

    test('following the time of day, night and dawn shift the colors and the background; midday is the look itself', () => {
        start({ storage: WELCOMED });
        app.run("config.PALETTE = 'Ocean'; config.BACKGROUND = 'Black'; daylight.hourOverride = 12");
        app.frames(5);
        const noon = { bg: bg(), palette: paletteSample() };
        app.run('config.TIME_OF_DAY = true');
        app.frames(60);
        assert.deepEqual({ bg: bg(), palette: paletteSample() }, noon, 'midday leaves the look alone');
        app.run('daylight.hourOverride = 23');
        app.frames(200);
        const night = bg();
        assert.ok(night.top.b > noon.bg.top.b + 0.03, 'a bluer night background: ' + JSON.stringify(night.top));
        assert.notEqual(paletteSample(), noon.palette, 'night colors');
        app.run('daylight.hourOverride = 6.5');
        app.frames(400);
        const dawn = bg();
        assert.ok(dawn.top.r > night.top.r + 0.03, 'a warmer dawn: ' + JSON.stringify(dawn.top));
        app.run('config.TIME_OF_DAY = false');
        app.frames(200);
        assert.deepEqual({ bg: bg(), palette: paletteSample() }, noon, 'off restores the look');
        assert.deepEqual(app.errors, []);
    });

    test('the time of day is saved with a look and respected on the wallpaper', () => {
        start({ storage: WELCOMED });
        app.run('config.TIME_OF_DAY = true');
        const link = app.run('wallpaperLink()');
        app.close();
        start({ url: link });
        assert.equal(app.run('config.TIME_OF_DAY'), true);
        app.run('daylight.hourOverride = 2');
        app.frames(200);
        assert.ok(app.run('daylight.mix') > 0.5, 'the wallpaper drifts into its night colors');
    });

    test('following the system theme, light mode gets a light background', () => {
        start({ storage: WELCOMED });
        app.run("config.BACKGROUND = 'Black'");
        lightMode();
        app.frames(5);
        assert.ok(bg().top.r < 0.1, 'the look’s own background while the setting is off');
        app.run('config.FOLLOW_THEME = true');
        app.frames(200);
        assert.ok(bg().top.r > 0.8, 'a paper-light background in light mode: ' + JSON.stringify(bg().top));
        app.window.matchMedia = () => ({ matches: false, addEventListener () {}, removeEventListener () {} });
        app.frames(200);
        assert.ok(bg().top.r < 0.1, 'back to the look in dark mode');
    });

    test('the screen waking and the charger going in send out a ripple', async () => {
        start({ storage: WELCOMED, battery: { level: 0.8, charging: false } });
        app.frames(2);
        await app.settle();
        app.run('config.WAKE_RIPPLE = true');
        const show = () => {
            Object.defineProperty(app.document, 'visibilityState', { value: 'visible', configurable: true });
            app.document.dispatchEvent(new app.window.Event('visibilitychange'));
        };
        show();
        assert.equal(app.run('events.ripples'), 1, 'the screen waking');
        app.battery(0.8, true);
        assert.equal(app.run('events.ripples'), 2, 'the charger going in');
        app.battery(0.79, true);
        assert.equal(app.run('events.ripples'), 2, 'the level ticking down is not an event');
        app.run('config.WAKE_RIPPLE = false');
        show();
        assert.equal(app.run('events.ripples'), 2, 'off means off');
        assert.deepEqual(app.errors, []);
    });

    test('with the battery tint on, a low battery warms the colors and charging cools them', async () => {
        start({ storage: WELCOMED, battery: { level: 0.9, charging: false } });
        app.run("config.PALETTE = 'Ocean'; config.BATTERY_TINT = true");
        app.frames(2);
        await app.settle();
        app.frames(100);
        const full = app.run('JSON.parse(JSON.stringify(samplePalette(0.5)))');
        app.battery(0.1, false);
        app.frames(200);
        const low = app.run('JSON.parse(JSON.stringify(samplePalette(0.5)))');
        assert.ok(low.r > full.r + 0.1, 'warmer when nearly flat: ' + JSON.stringify([full, low]));
        app.battery(0.1, true);
        app.frames(200);
        const charging = app.run('JSON.parse(JSON.stringify(samplePalette(0.5)))');
        assert.ok(charging.r < low.r - 0.1, 'cooler while charging: ' + JSON.stringify([low, charging]));
        app.run('config.BATTERY_TINT = false');
        app.frames(200);
        assert.deepEqual(app.run('JSON.parse(JSON.stringify(samplePalette(0.5)))'), full, 'off restores the look');
    });

    test('a shake bursts color, once per shake', () => {
        start({ storage: WELCOMED });
        app.run('config.SHAKE_BURST = true');
        app.frames(1);
        motion({ x: 0, y: 9.8, z: 0 }, { x: 25, y: 0, z: 0 });
        motion({ x: 0, y: 9.8, z: 0 }, { x: -25, y: 0, z: 0 });
        motion({ x: 0, y: 9.8, z: 0 }, { x: 25, y: 0, z: 0 });
        app.frames(1);
        assert.equal(app.run('motion.bursts'), 1, 'one burst');
        motion({ x: 0, y: 9.8, z: 0 }, { x: 25, y: 0, z: 0 });
        app.frames(1);
        assert.equal(app.run('motion.bursts'), 1, 'not again until the shake has settled');
        app.frames(60);
        assert.equal(app.run('motion.shakeArmed'), true, 'ready again once still');
        app.run('config.SHAKE_BURST = false');
        app.frames(1);
        motion({ x: 0, y: 9.8, z: 0 }, { x: 25, y: 0, z: 0 });
        motion({ x: 0, y: 9.8, z: 0 }, { x: -25, y: 0, z: 0 });
        motion({ x: 0, y: 9.8, z: 0 }, { x: 25, y: 0, z: 0 });
        app.frames(1);
        assert.equal(app.run('motion.bursts'), 1, 'off means off');
        assert.deepEqual(app.errors, []);
    });
});

describe('iPhone', () => {
    const wait = async () => { for (let i = 0; i < 5; i++) await app.settle(); };
    const tilt = (x, y) => {
        const ev = new app.window.Event('devicemotion');
        Object.defineProperty(ev, 'accelerationIncludingGravity', { value: { x, y, z: 0 } });
        Object.defineProperty(ev, 'acceleration', { value: { x: 0, y: 0, z: 0 } });
        app.window.dispatchEvent(ev);
    };
    const buttons = () => app.$$('.rs-body .rs-btn').map(b => b.textContent);
    const tap = () => app.document.body.dispatchEvent(new app.window.MouseEvent('click', { bubbles: true }));

    test('only offers what Safari on an iPhone can do', () => {
        start({ ios: true, storage: WELCOMED });
        openTab('System', 'App');
        assert.ok(!visibleRows().includes('Haptic feedback'), 'an iPhone web page cannot vibrate');
        assert.ok(visibleRows().includes('Keep the screen on'));
        openTab('Scene', 'Reacts to');
        assert.ok(!visibleRows().includes('Colors follow the battery'), 'Safari cannot read the battery');
        assert.ok(visibleRows().includes('Tilt sets gravity'));
        openTab('System', 'Capture');
        assert.ok(!buttons().includes('Fullscreen'), 'Safari cannot make a page fullscreen');
        app.click(app.$$('.rs-body .rs-btn').find(b => b.textContent === 'Full screen on iPhone'));
        assert.match(app.$('#modal-text').textContent, /Add to Home Screen/);
        assert.deepEqual(app.errors, []);
    });

    test('opened from the Home Screen, it is already full screen', () => {
        start({ ios: true, standalone: true, storage: WELCOMED });
        openTab('System', 'Capture');
        assert.ok(!buttons().includes('Full screen on iPhone'));
    });

    test('Android keeps haptics, the battery and fullscreen', () => {
        start({ storage: WELCOMED });
        openTab('System', 'App');
        assert.ok(visibleRows().includes('Haptic feedback'));
        openTab('System', 'Capture');
        assert.ok(buttons().includes('Fullscreen'));
        assert.ok(!buttons().includes('Full screen on iPhone'));
    });

    test('tilting pours the same way as on Android, though the iPhone reports gravity flipped', () => {
        start({ ios: true, storage: WELCOMED });
        app.run('config.TILT = true; config.GRAVITY = 50');
        app.frames(1);
        // Upright: an iPhone reads -9.8 along its y axis
        tilt(0, -9.8);
        app.frames(5);
        let g = app.run('gravityVector()');
        assert.ok(g.y < -100 && Math.abs(g.x) < 1, 'pulls down the screen: ' + JSON.stringify(g));
        // Leaning onto its right side
        tilt(-9.8, 0);
        app.frames(20);
        g = app.run('gravityVector()');
        assert.ok(g.x < -100 && Math.abs(g.y) < 20, 'pulls toward the right side: ' + JSON.stringify(g));
        assert.deepEqual(app.errors, []);
    });

    test('a saved look that tilts asks for the motion sensor at the first tap, not before', async () => {
        start({ ios: true, storage: WELCOMED });
        app.run('config.TILT = true');
        app.frames(2);
        assert.equal(app.motionRequests.length, 0, 'Safari only asks during a tap');
        tap();
        await wait();
        assert.deepEqual(app.motionRequests, ['granted']);
        assert.equal(app.run('motion.permission'), 'granted');
        tap();
        await wait();
        assert.equal(app.motionRequests.length, 1, 'asks once');
    });

    test('switching tilt on asks straight away, and a refusal is explained', async () => {
        start({ ios: true, motionAnswer: 'denied', storage: WELCOMED });
        openTab('Scene', 'Reacts to');
        app.click(row('Tilt sets gravity'));
        await wait();
        assert.deepEqual(app.motionRequests, ['denied']);
        assert.match(app.$('#toast').textContent, /Motion not allowed/);
        app.frames(2);
        tap();
        await wait();
        assert.equal(app.motionRequests.length, 1, 'does not keep asking after a no');
    });

    test('a question Safari turned away is asked again at the next tap', async () => {
        start({ ios: true, motionAnswer: 'needs-tap', storage: WELCOMED });
        app.run('config.TILT = true; askForMotion()');
        await wait();
        assert.equal(app.run('motion.permission'), 'unknown');
        tap();
        await wait();
        assert.equal(app.motionRequests.length, 2);
    });

    test('Save image hands the picture to the share sheet, which can put it in Photos', async () => {
        start({ ios: true, share: true, storage: WELCOMED });
        app.run('captureScreenshot()');
        await wait();
        assert.equal(app.shared.length, 1);
        assert.match(app.shared[0].files[0].name, /\.png$/);
        assert.deepEqual(app.errors, []);
    });
});

// A browser that can record the canvas. types: what MediaRecorder says it can make
function fakeRecorder ({ types = ['video/mp4', 'video/webm'] } = {}) {
    const w = app.window;
    const made = [];
    w.URL.createObjectURL = blob => { made.downloads.push(blob); return 'blob:video'; };
    w.URL.revokeObjectURL = () => {};
    made.downloads = [];
    w.HTMLCanvasElement.prototype.captureStream = function (fps) { return { fps }; };
    w.MediaRecorder = class {
        constructor (stream, options) {
            this.stream = stream;
            this.options = options;
            this.state = 'inactive';
            made.push(this);
        }
        static isTypeSupported (type) { return types.some(t => type.split(';')[0] === t); }
        start (slice) { this.state = 'recording'; this.slice = slice; }
        stop () {
            this.state = 'inactive';
            this.ondataavailable({ data: new w.Blob(['frames'], { type: this.options.mimeType }) });
            this.onstop();
        }
    };
    return made;
}

const button = label => {
    const b = app.$$('.rs-body .rs-btn').find(el => el.textContent === label);
    assert.ok(b, 'button "' + label + '" exists');
    return b;
};

describe('video recording', () => {
    const calls = (plugin, method) => app.nativeCalls.filter(c => c.plugin === plugin && c.method === method);
    const wait = async () => { for (let i = 0; i < 5; i++) await app.settle(); };

    test('records the chosen length, then saves an MP4 to the gallery', async () => {
        start({ native: true, storage: WELCOMED });
        const made = fakeRecorder();
        openTab('System', 'Capture');
        app.click(row('Video length').querySelector('.rs-chip:nth-child(1)'));   // 5 s
        app.click(button('Record video'));
        assert.equal(made.length, 1);
        assert.equal(made[0].options.mimeType.split(';')[0], 'video/mp4');
        assert.equal(made[0].stream.fps, 30);
        assert.equal(made[0].state, 'recording');
        assert.equal(app.run('RipplUI.isOpen()'), false, 'the controls close so the fluid can be painted');
        assert.equal(app.$('.live-bar.rec .live-text').textContent, 'Recording · 5 s');
        app.frames(10);   // 3 s at the harness's 300 ms a frame
        assert.equal(made[0].state, 'recording');
        assert.match(app.$('.live-bar.rec .live-text').textContent, /^Recording · [23] s$/);
        app.frames(8);
        assert.equal(made[0].state, 'inactive', 'stops by itself at the chosen length');
        assert.equal(app.$('.live-bar.rec'), null);
        await wait();
        const [save] = calls('RipplDevice', 'saveVideo');
        assert.ok(save, 'asked the app to save the video');
        assert.match(save.options.name, /^rippl-\d{8}-\d{6}\.mp4$/);
        assert.equal(save.options.mime, 'video/mp4');
        assert.ok(save.options.data.length > 0);
        assert.equal(app.$('#toast').textContent, 'Video saved to your gallery');
        assert.deepEqual(app.errors, []);
    });

    test('Stop saves straight away, and WebM is used where MP4 is not offered', async () => {
        start({ native: true, storage: WELCOMED });
        const made = fakeRecorder({ types: ['video/webm'] });
        app.run('startRecording()');
        assert.equal(made[0].options.mimeType.split(';')[0], 'video/webm');
        app.frames(2);
        app.click(app.$('.live-bar.rec .live-button'));
        assert.equal(made[0].state, 'inactive');
        await wait();
        const [save] = calls('RipplDevice', 'saveVideo');
        assert.match(save.options.name, /\.webm$/);
        assert.equal(save.options.mime, 'video/webm');
    });

    test('motion blur is borrowed for the video only, and never changes the look', () => {
        start({ storage: WELCOMED });
        fakeRecorder();
        const before = app.run('JSON.stringify(snapshotValues())');
        assert.equal(app.run('config.MOTION'), false);
        assert.ok(!app.run('postKeywords()').includes('MOTION'));
        app.run('startRecording()');
        app.frames(2);
        assert.ok(app.run('postKeywords()').includes('MOTION'), 'echoes soften the recording');
        assert.equal(app.run('config.MOTION'), false, 'the setting itself is untouched');
        app.run('stopRecording()');
        assert.ok(!app.run('postKeywords()').includes('MOTION'));
        assert.equal(app.run('JSON.stringify(snapshotValues())'), before, 'nothing for undo or presets to pick up');
        app.run("config.VIDEO_BLUR = false");
        app.run('startRecording()');
        assert.ok(!app.run('postKeywords()').includes('MOTION'), 'off when switched off');
        app.run('stopRecording()');
    });

    test('leaving the app saves what was recorded', async () => {
        start({ native: true, storage: WELCOMED });
        const made = fakeRecorder();
        app.run('startRecording()');
        app.frames(2);
        Object.defineProperty(app.document, 'visibilityState', { value: 'hidden', configurable: true });
        app.document.dispatchEvent(new app.window.Event('visibilitychange'));
        assert.equal(made[0].state, 'inactive');
        await wait();
        assert.equal(calls('RipplDevice', 'saveVideo').length, 1);
    });

    test('a browser that cannot record says so', () => {
        start({ storage: WELCOMED });
        openTab('System', 'Capture');
        assert.equal(button('Record video').getAttribute('aria-disabled'), 'true');
        app.run('startRecording()');
        assert.match(app.$('#toast').textContent, /isn’t available/);
        assert.equal(app.run('isRecording()'), false);
        assert.deepEqual(app.errors, []);
    });

    test('in a browser the video downloads, and on iPhone it goes to the share sheet', async () => {
        start({ storage: WELCOMED });
        const made = fakeRecorder();
        app.run('startRecording()');
        app.run('stopRecording()');
        await wait();
        assert.equal(made.downloads.length, 1);
        assert.equal(made.downloads[0].type, 'video/mp4');
        assert.equal(app.$('#toast').textContent, 'Video saved');
        app.close();

        start({ ios: true, share: true, storage: WELCOMED });
        fakeRecorder({ types: ['video/mp4'] });
        app.run('startRecording()');
        app.run('stopRecording()');
        await wait();
        assert.equal(app.shared.length, 1);
        assert.match(app.shared[0].files[0].name, /\.mp4$/);
    });
});

describe('typing into the fluid', () => {
    const typeInto = value => {
        const input = app.$('.type-input');
        input.value = value;
        input.dispatchEvent(new app.window.Event('input', { bubbles: true }));
    };
    const key = k => app.window.dispatchEvent(new app.window.KeyboardEvent('keydown', { key: k, bubbles: true }));
    const pending = () => JSON.parse(app.run('JSON.stringify(typing.pending)'));

    test('opens the keyboard, and each letter typed splashes into the fluid', () => {
        start({ storage: WELCOMED });
        openTab('Layers', 'Text');
        app.click(button('Type into the fluid'));
        assert.equal(app.document.activeElement, app.$('.type-input'), 'the keyboard comes up');
        assert.equal(app.run('RipplUI.isOpen()'), false);
        assert.ok(app.$('.live-bar.typing'));
        typeInto('Hi');
        const letters = pending();
        assert.deepEqual(letters.map(l => l.ch), ['H', 'i']);
        assert.ok(letters[1].x > letters[0].x, 'typewriter order');
        assert.equal(letters[0].y, letters[1].y);
        letters.forEach(l => assert.ok(Math.max(l.color.r, l.color.g, l.color.b) > 0.99, 'each in a full-strength color'));
        app.frames(1);
        assert.equal(pending().length, 0, 'poured in on the next frame');
        assert.ok(app.run('typing.texture'), 'drawn into a texture the fluid reads');
        assert.deepEqual(app.errors, []);
    });

    test('works while frozen too', () => {
        start({ storage: WELCOMED });
        app.run('config.PAUSED = true');
        app.run('startTyping()');
        typeInto('a');
        app.frames(1);
        assert.equal(pending().length, 0);
        assert.deepEqual(app.errors, []);
    });

    test('spaces, backspace and Enter move the cursor like a typewriter', () => {
        start({ storage: WELCOMED });
        app.run('startTyping()');
        const x0 = app.run('typing.x');
        typeInto('ab');
        const afterTwo = app.run('typing.x');
        assert.ok(afterTwo > x0);
        typeInto('a');
        assert.ok(app.run('typing.x') < afterTwo, 'backspace steps back');
        const y0 = app.run('typing.y');
        app.$('.type-input').dispatchEvent(new app.window.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
        assert.ok(app.run('typing.y') > y0, 'Enter starts a new line');
        assert.equal(app.run('typing.x'), x0);
        typeInto('a ');
        assert.equal(pending().filter(l => l.ch === ' ').length, 0, 'a space only moves along');
    });

    test('a keyboard that composes whole words still gives one splash per letter', () => {
        start({ storage: WELCOMED });
        app.run('startTyping()');
        const input = app.$('.type-input');
        input.dispatchEvent(new app.window.Event('compositionstart'));
        ['h', 'he', 'hel', 'hell', 'hello'].forEach(typeInto);
        input.dispatchEvent(new app.window.Event('compositionend'));
        assert.deepEqual(pending().map(l => l.ch).join(''), 'hello');
    });

    test('a computer keyboard types instead of using shortcuts, and Esc stops', () => {
        start({ storage: WELCOMED });
        app.run('startTyping()');
        app.$('.type-input').blur();   // clicked on the fluid with the mouse
        const palette = app.run('config.PALETTE');
        key('r');
        key('c');
        assert.deepEqual(pending().map(l => l.ch), ['r', 'c']);
        assert.equal(app.run('config.PALETTE'), palette, 'R and C did not act as shortcuts');
        key('Escape');
        assert.equal(app.run('typing.on'), false);
        assert.equal(app.$('.live-bar.typing'), null);
        key('c');
        assert.equal(pending().length, 2, 'keys are shortcuts again');
    });

    test('Back and Done stop typing', () => {
        start({ storage: WELCOMED });
        app.run('startTyping()');
        assert.equal(app.run('RipplUI.handleBack()'), true);
        assert.equal(app.run('typing.on'), false);
        app.run('startTyping()');
        app.click(app.$('.live-bar.typing .live-button'));
        assert.equal(app.run('typing.on'), false);
        assert.notEqual(app.document.activeElement, app.$('.type-input'));
    });
});

describe('saved images', () => {
    const wait = async () => { for (let i = 0; i < 5; i++) await app.settle(); };
    // Records where the screen filters draw: null is the screen, anything else is an image
    function watchFilters () {
        app.run('window.__post = []; const __runPost = runPost; runPost = function (dt, source, out) { window.__post.push(out === null ? "screen" : "image"); return __runPost(dt, source, out); };');
        return () => app.run('window.__post.slice()');
    }

    test('a captured image goes through the same screen filters as the screen', async () => {
        start({ storage: WELCOMED });
        app.run('config.INVERT = true; config.PIXELS = true;');
        const drawn = watchFilters();
        app.frames(2);
        assert.ok(drawn().includes('screen'));
        app.run('captureScreenshot()');
        await wait();
        assert.ok(drawn().includes('image'), 'the image was filtered');
        assert.deepEqual(app.errors, []);
    });

    test('without filters a captured image is drawn directly', async () => {
        start({ storage: WELCOMED });
        const drawn = watchFilters();
        app.frames(2);
        app.run('captureScreenshot()');
        await wait();
        assert.equal(drawn().length, 0);
        assert.deepEqual(app.errors, []);
    });

    test('a capture shows motion echoes and particle trails without changing them on screen', async () => {
        start({ storage: WELCOMED });
        app.run('config.MOTION = true; config.PARTICLES = true; config.PARTICLE_TRAILS = true;');
        app.frames(3);
        const before = app.run('[historyFBO.read, particles.trail.read]');
        app.run('captureScreenshot()');
        await wait();
        const after = app.run('[historyFBO.read, particles.trail.read]');
        assert.equal(after[0], before[0], 'the echoes were not advanced');
        assert.equal(after[1], before[1], 'the trail was not advanced');
        assert.deepEqual(app.errors, []);
    });
});

describe('browser history and files', () => {
    test('browser Back while searching closes search along with the controls', async () => {
        start({ storage: WELCOMED });
        app.run('RipplUI.search()');
        assert.ok(app.$('.rs-sheet').classList.contains('searching'));
        app.window.history.back();
        await new Promise(r => setTimeout(r, 50));
        assert.equal(app.run('RipplUI.isOpen()'), false);
        assert.equal(app.$('.rs-sheet').classList.contains('searching'), false);
        app.run('RipplUI.open()');
        assert.equal(app.$('.rs-search').hidden, true, 'reopening shows the tabs, not an old search');
    });

    test('a file far too big to be a preset is refused before it is read', () => {
        start({ storage: WELCOMED });
        app.run('presetImport()');
        const input = app.$('#modal-file');
        let read = false;
        app.window.FileReader.prototype.readAsText = () => { read = true; };
        Object.defineProperty(input, 'files', { value: [{ size: 5 * 1024 * 1024, name: 'huge.json' }] });
        input.dispatchEvent(new app.window.Event('change'));
        assert.equal(read, false);
        assert.match(app.$('#modal-error').textContent, /too big/);
    });
});

describe('wrap edges', () => {
    // Runs the shaders' own wrap helpers (WRAP_GLSL in script.js) as JavaScript, since there is no GPU here
    function wrapHelpers () {
        const glsl = read('script.js').match(/const WRAP_GLSL = `([\s\S]*?)`;/)[1];
        const js = glsl
            .replace(/float (\w+) \(([^)]*)\)/g, (m, name, args) => 'function ' + name + ' (' + args.replace(/float /g, '') + ')')
            .replace(/float /g, 'let ')
            .replace(/\b(floor|exp)\(/g, 'Math.$1(');
        return new Function(js + '; return { wrapNear, wrapNext, wrapGauss };')();
    }
    const { wrapNear, wrapNext, wrapGauss } = wrapHelpers();
    // A large, soft effect on a tall phone screen: still felt half a screen away
    const s = 0.5, r = 0.05;
    const g = a => Math.exp(-(a * s) * (a * s) / r);
    // How hard a touch gesture (Repel, Attract, Pull, Vortex) pushes sideways at distance t, as the shader adds it up
    const pushNearestOnly = t => { const a = wrapNear(t); return Math.sign(a) * g(a); };
    const push = t => { const a = wrapNear(t), b = wrapNext(a); return Math.sign(a) * g(a) + Math.sign(b) * g(b); };
    // Skips the effect's own centre, where a push away from it changes direction by design
    const biggestJump = f => {
        let jump = 0;
        for (let t = -1; t < 1; t += 0.0005)
            if (Math.abs(wrapNear(t)) > 0.01) jump = Math.max(jump, Math.abs(f(t + 0.0005) - f(t)));
        return jump;
    };

    test('a touch gesture pushes smoothly across the screen, with no seam half a screen away', () => {
        // The old way, nearest copy only, flips the push where that copy switches sides
        assert.ok(biggestJump(pushNearestOnly) > 0.4, 'the check can see the old seam');
        assert.ok(biggestJump(push) < 0.01);
        assert.ok(Math.abs(push(0.5 - 1e-6) - push(0.5 + 1e-6)) < 1e-4);
    });

    test('a splat fades smoothly across the screen', () => {
        assert.ok(biggestJump(t => wrapGauss(t, s, r)) < 0.002);
    });

    test('the falloff repeats with the screen and looks the same either side of the splat', () => {
        for (const t of [0, 0.1, 0.37, 0.5, 0.82]) {
            assert.ok(Math.abs(wrapGauss(t, s, r) - wrapGauss(t + 1, s, r)) < 1e-9);
            assert.ok(Math.abs(wrapGauss(t, s, r) - wrapGauss(-t, s, r)) < 1e-9);
        }
    });

    test('small splats look as they always did', () => {
        const small = 0.001;
        for (const t of [0, 0.01, 0.03]) assert.ok(Math.abs(wrapGauss(t, s, small) - Math.exp(-(t * s) * (t * s) / small)) < 1e-9);
    });

    test('both splat shaders use the seamless wrap', () => {
        const src = read('script.js');
        assert.equal((src.match(/\$\{WRAP_GLSL\}/g) || []).length, 2);
        assert.doesNotMatch(src, /[pd] -= floor\([pd] \+ 0\.5\)/);
    });
});

describe('color that lasts', () => {
    test('color has a brightness limit that tightens as fading slows, so painting never turns the screen white', () => {
        start({ storage: WELCOMED });
        const cap = rate => app.run('dyeCapFor(' + rate + ')');
        assert.equal(cap(app.run('config.DENSITY_DISSIPATION')), 2.5, 'Default: room for white-hot splashes, not for pile-ups');
        assert.equal(cap(10), 2.5);
        assert.equal(cap(0), 1, 'Never fading: color tops out at full strength');
        assert.ok(cap(app.run('pctFadeTo(99)')) < 1.2, 'a minute-long fade is limited almost as much');
        assert.ok(cap(0.2) < cap(0.5) && cap(0.5) < cap(0.85), 'the limit eases off as fading speeds up');

        // The same rule as the shader: above the limit the color is scaled down whole
        const limit = (c, k) => { const m = Math.max(...c); return m > k ? c.map(v => v * k / m) : c; };
        let paint = [0, 0, 0];
        for (let i = 0; i < 50; i++) paint = limit(paint.map((v, j) => v + [0, 1.5, 1.5][j]), cap(0));
        assert.deepEqual(paint, [0, 1, 1], 'cyan stroke after stroke stays cyan instead of piling up');
        for (let i = 0; i < 20; i++) paint = limit(paint.map((v, j) => v + [1.5, 0, 0][j]), cap(0));
        assert.ok(paint[0] > 0.99 && paint[1] < 0.2, 'painting red over it gradually replaces the cyan: ' + paint.map(v => v.toFixed(2)));
    });

    test('soft highlights keep bright color colored, and exposure turns the picture up or down', async () => {
        start({ storage: WELCOMED });
        // The display shader's curve, run as JavaScript (SOFT_KNEE 0.7)
        const src = read('script.js');
        assert.match(src, /#define SOFT_KNEE 0\.7/);
        const knee = 0.7;
        const soft = c => {
            const peak = Math.max(...c);
            if (peak <= knee) return c;
            const x = (peak - knee) / (1 - knee);
            const mapped = knee + (1 - knee) * x / (1 + x);
            const w = Math.min(0.3, Math.max(0, (peak - 1) * 0.06));
            return c.map(v => v * (mapped / peak) * (1 - w) + mapped * w);
        };
        assert.deepEqual(soft([0.5, 0.2, 0.1]), [0.5, 0.2, 0.1], 'ordinary color is untouched');
        for (const peak of [1, 2, 5, 50]) {
            const out = soft([peak, peak * 0.3, 0]);
            assert.ok(Math.max(...out) < 1, peak + ': never clips');
            assert.ok(out[0] - out[2] > 0.3, peak + ': still clearly orange, not white: ' + out.map(v => v.toFixed(2)));
        }
        assert.ok(Math.max(...soft([2, 2, 2])) < 1);

        assert.equal(app.run('config.SOFT_HIGHLIGHTS'), true, 'on by default');
        assert.ok(app.run('displayMaterial') && src.includes('displayKeywords.push("SOFT_HIGHLIGHTS")'));
        assert.equal(app.run('exposureScale(50)'), 1, 'the middle leaves the picture as it is');
        assert.equal(app.run('exposureScale(0)'), 0.25);
        assert.equal(app.run('exposureScale(100)'), 4);
        openTab('Effects', 'Tone');
        slide('Exposure', 25);
        assert.equal(app.run('config.EXPOSURE'), 25);
        app.click(row('Soft highlights'));
        await app.settle();
        assert.equal(app.run('config.SOFT_HIGHLIGHTS'), false);
        app.frames(2);
        assert.deepEqual(app.errors, []);
    });

    test('the limit is in the shader that moves the color, and velocity is never limited', () => {
        const src = read('script.js');
        assert.match(src, /if \(peak > dyeCap\) result \*= dyeCap \/ peak;/);
        assert.match(src, /uniforms\.dyeCap, 0\);\s+\/\/ velocity is never limited/);
        assert.match(src, /du\.dyeCap, dyeCapFor\(dyeDissipation\)\)/);
    });
});

describe('premium rendering', () => {
    test('is on by default and raises resolution, color sharpness and effect quality', () => {
        start({ storage: WELCOMED });
        assert.equal(app.run('config.PREMIUM'), true);
        assert.equal(app.run('premiumOn()'), true);
        app.run('config.RENDER_SCALE = 85; config.EFFECT_QUALITY = "Medium"; config.DYE_RESOLUTION = 1024');
        assert.ok(app.run('effRenderScale()') >= 1, 'full screen resolution');
        assert.equal(app.run('effEffectLevel()'), 'High');
        assert.ok(app.run('effDyeResolution()') >= 1536, 'sharper color');
        app.frames(3);
        assert.deepEqual(app.errors, []);
    });

    test('battery saver and turning it off go back to the chosen settings', async () => {
        start({ storage: WELCOMED });
        app.run('config.RENDER_SCALE = 60; config.EFFECT_QUALITY = "Low"; config.DYE_RESOLUTION = 512');
        app.run('config.BATTERY_SAVER = true');
        assert.equal(app.run('premiumOn()'), false);
        app.run('config.BATTERY_SAVER = false');
        openTab('System', 'Performance');
        app.click(row('Premium rendering'));
        await app.settle();
        assert.equal(app.run('config.PREMIUM'), false);
        assert.equal(app.run('effRenderScale()'), 0.25 + 0.75 * 0.6);
        assert.equal(app.run('effEffectLevel()'), 'Low');
        assert.equal(app.run('effDyeResolution()'), 512);
        app.frames(3);
        assert.deepEqual(app.errors, []);
    });

    test('is a device setting: remembered, but not part of presets', () => {
        start({ storage: WELCOMED });
        app.run('config.PREMIUM = false');
        assert.equal(JSON.parse(app.run('deviceSnapshot()')).PREMIUM, false);
        assert.equal('PREMIUM' in app.run('snapshotValues()'), false);
    });

    test('the shaders sample color with clamped cubic filtering and dither away banding', () => {
        const src = read('script.js');
        assert.match(src, /return clamp\(r, min\(min\(a, b\), min\(d, e\)\), max\(max\(a, b\), max\(d, e\)\)\);/);
        assert.match(src, /vec4 result = cubic\(uSource, coord, dyeTexelSize\);/);
        assert.match(src, /vec3 c = max\(cubic\(uTexture, uv, dyeTexel\)\.rgb, 0\.0\) \* fluidAmount;/);
        assert.match(src, /displayKeywords\.push\("PREMIUM"\)/);
        assert.equal((src.match(/ditherNoise\(gl_FragCoord\.xy/g) || []).length, 2, 'both the picture and the screen filters are dithered');
        // The cubic weights add up to one, so flat color stays exactly flat
        for (const f of [0, 0.25, 0.5, 0.9]) {
            const w = [f * (-0.5 + f * (1 - 0.5 * f)), 1 + f * f * (-2.5 + 1.5 * f), f * (0.5 + f * (2 - 1.5 * f)), f * f * (-0.5 + 0.5 * f)];
            assert.ok(Math.abs(w.reduce((a, b) => a + b) - 1) < 1e-12);
        }
    });
});
