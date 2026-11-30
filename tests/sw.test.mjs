// Runs the offline service worker (sw.js) against a stand-in for the browser's cache and network,
// to check that an update to the site reaches people on their next visit.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { read } from './harness.mjs';

const ORIGIN = 'https://example.github.io/RIPPL-Studio/';

function worker (files) {
    const listeners = {};
    const stores = new Map();
    // Each entry is one exact address, like the browser's Cache without ignoreSearch
    const cacheFor = name => {
        if (!stores.has(name)) stores.set(name, new Map());
        const entries = stores.get(name);
        const key = r => (typeof r === 'string' ? new URL(r, ORIGIN).href : r.url);
        return {
            match: async r => entries.get(key(r)),
            put: async (r, response) => { entries.set(key(r), response); },
        };
    };
    const response = body => ({ ok: true, type: 'basic', body, clone () { return response(body); } });
    const fetch = async r => {
        const url = new URL(typeof r === 'string' ? r : r.url, ORIGIN);
        const body = files[url.pathname.replace('/RIPPL-Studio/', '') || './'];
        if (body == null) return { ok: false, type: 'basic' };
        return response(body);
    };
    const self = {
        location: new URL(ORIGIN + 'sw.js'),
        addEventListener: (name, fn) => { listeners[name] = fn; },
        skipWaiting: async () => {},
        clients: { claim: async () => {} },
    };
    const context = vm.createContext({
        self, URL, Promise, fetch,
        Request: function (url) { this.url = new URL(url, ORIGIN).href; },
        caches: { open: async name => cacheFor(name), keys: async () => [...stores.keys()], delete: async name => stores.delete(name) },
    });
    new vm.Script(read('sw.js')).runInContext(context);
    const pending = [];
    return {
        stores,
        async install () {
            let done;
            listeners.install({ waitUntil: p => { done = p; } });
            await done;
        },
        async get (path) {
            let answer;
            listeners.fetch({
                request: { method: 'GET', url: new URL(path, ORIGIN).href },
                respondWith: p => { answer = p; },
                waitUntil: p => pending.push(p),
            });
            const r = await answer;
            await Promise.all(pending.splice(0));
            return r.body;
        },
    };
}

const shell = version => ({
    './': 'page ' + version, 'index.html': 'page ' + version, 'ui.css': 'css ' + version, 'native.js': 'native ' + version,
    'ui.js': 'ui ' + version, 'script.js': 'engine ' + version, 'LDR_LLL1_0.png': 'png', 'manifest.webmanifest': '{}',
    'icons/icon-192.png': 'i', 'icons/icon-512.png': 'i', 'icons/apple-touch-icon.png': 'i',
});

test('works offline from what it stored at install', async () => {
    const files = shell('1.0.8');
    const sw = worker(files);
    await sw.install();
    Object.keys(files).forEach(k => delete files[k]);   // the network is gone
    assert.equal(await sw.get('script.js?v=1.0.8'), 'engine 1.0.8');
});

test('after an update the next visit runs the new code, with no stale copy left behind', async () => {
    const files = shell('1.0.8');
    const sw = worker(files);
    await sw.install();
    assert.equal(await sw.get('script.js?v=1.0.8'), 'engine 1.0.8');

    Object.assign(files, shell('1.0.9'));
    // First visit after the release: the cached copy answers at once, and the new one is stored
    assert.equal(await sw.get('script.js?v=1.0.9'), 'engine 1.0.8');
    // Next visit: the new code
    assert.equal(await sw.get('script.js?v=1.0.9'), 'engine 1.0.9');
    const entries = [...[...sw.stores.values()][0].keys()].filter(k => k.includes('script.js'));
    assert.deepEqual(entries, [ORIGIN + 'script.js'], 'one entry per file, whatever its version stamp');
});
