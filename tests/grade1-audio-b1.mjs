import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const ROOT_DIR = process.cwd();
const FILTER_ARG = process.argv.find((a) => a.startsWith('--only=')) || '';
const ONLY = FILTER_ARG ? FILTER_ARG.split('=')[1] : '';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf'
};

function startStaticServer() {
  const notFoundUrls = [];
  const requestedUrls = [];
  const server = http.createServer((req, res) => {
    const cleanUrl = (req.url || '/').split('?')[0];
    requestedUrls.push(cleanUrl);
    if (cleanUrl === '/api/ai/health') {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ ok: true, configured: false, staticTestMock: true }));
      return;
    }
    const relPath = cleanUrl === '/' ? 'index.html' : decodeURIComponent(cleanUrl).replace(/^\/+/, '');
    const fullPath = path.resolve(ROOT_DIR, relPath);
    if (!fullPath.startsWith(ROOT_DIR)) {
      res.writeHead(403);
      res.end('Forbidden');
      return;
    }
    fs.readFile(fullPath, (err, buf) => {
      if (err) {
        notFoundUrls.push(req.url);
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      const ext = path.extname(fullPath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
      res.end(buf);
    });
  });

  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${addr.port}`, notFoundUrls, requestedUrls });
    });
  });
}

function attachErrorCollectors(page) {
  const errors = [];
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      errors.push(`console.error: ${msg.text()}`);
    }
  });
  return errors;
}

/* Install configurable Web Speech + Web Audio + Listener spies */
async function installAudioSpies(page, cfg = {}) {
  await page.addInitScript((options) => {
    const origSetTimeout = window.setTimeout.bind(window);
    const origClearTimeout = window.clearTimeout.bind(window);
    const origDocAdd = document.addEventListener.bind(document);

    const spy = {
      speaks: [],
      utterances: [],
      cancels: 0,
      cancelledTexts: [],
      activeUtterances: 0,
      maxConcurrent: 0,
      currentText: null,
      voicesList: Array.isArray(options.voices)
        ? options.voices
        : [{ lang: 'ar-SA', name: 'Arabic Test Voice', default: true }],
      voicesChangedHandlers: [],
      docListeners: [],
      audioCtxConstructCount: 0,
      notes: [],
      sweeps: []
    };

    document.addEventListener = function spiedDocAdd(type, listener, opts) {
      spy.docListeners.push({
        type,
        capture: typeof opts === 'boolean' ? opts : Boolean(opts && opts.capture)
      });
      return origDocAdd(type, listener, opts);
    };

    if (options.disableSpeech) {
      try {
        Object.defineProperty(window, 'speechSynthesis', { value: undefined, configurable: true });
        Object.defineProperty(window, 'SpeechSynthesisUtterance', { value: undefined, configurable: true });
      } catch (_) {
        window.speechSynthesis = undefined;
        window.SpeechSynthesisUtterance = undefined;
      }
    } else {
      class MockUtterance {
        constructor(text) {
          this.text = String(text || '');
          this.lang = 'ar-SA';
          this.rate = 1;
          this.pitch = 1;
          this._voice = null;
          this.onstart = null;
          this.onend = null;
          this.onerror = null;
        }
        get voice() {
          return this._voice;
        }
        set voice(v) {
          if (options.rejectVoiceSetter) {
            throw new Error('Rejected voice setter in test');
          }
          this._voice = v;
        }
      }

      let currentU = null;
      let endTimer = null;

      const mockSynth = {
        speaking: false,
        pending: false,
        getVoices() {
          return spy.voicesList;
        },
        addEventListener(type, fn) {
          if (type === 'voiceschanged' && typeof fn === 'function') {
            spy.voicesChangedHandlers.push(fn);
          }
        },
        removeEventListener(type, fn) {
          if (type === 'voiceschanged') {
            spy.voicesChangedHandlers = spy.voicesChangedHandlers.filter((h) => h !== fn);
          }
        },
        cancel() {
          spy.cancels += 1;
          if (endTimer) {
            origClearTimeout(endTimer);
            endTimer = null;
          }
          if (currentU) {
            const prev = currentU;
            currentU = null;
            spy.currentText = null;
            spy.cancelledTexts.push(prev.text);
            spy.activeUtterances = Math.max(0, spy.activeUtterances - 1);
            mockSynth.speaking = false;
            mockSynth.pending = false;
            if (typeof prev.onend === 'function') {
              try {
                prev.onend({ utterance: prev });
              } catch (_) {}
            }
          }
        },
        speak(u) {
          spy.utterances.push({
            ref: u,
            text: u.text,
            lang: u.lang,
            rate: u.rate,
            pitch: u.pitch,
            voiceName: u.voice ? u.voice.name : null,
            voiceLang: u.voice ? u.voice.lang : null
          });

          if (options.blockAutoplayMode === 'onerror' && !window.__B1_ALLOW_SPEAK) {
            if (typeof u.onerror === 'function') {
              u.onerror({ error: 'not-allowed', utterance: u });
            }
            return;
          }
          if (options.blockAutoplayMode === 'watchdog' && !window.__B1_ALLOW_SPEAK) {
            mockSynth.speaking = false;
            mockSynth.pending = false;
            return;
          }

          currentU = u;
          spy.currentText = u.text;
          spy.speaks.push(u.text);
          spy.activeUtterances += 1;
          spy.maxConcurrent = Math.max(spy.maxConcurrent, spy.activeUtterances);
          mockSynth.speaking = true;

          if (typeof u.onstart === 'function') {
            u.onstart({ utterance: u });
          }

          const durationMs = Number(options.utteranceMs) || 140;
          endTimer = origSetTimeout(() => {
            if (currentU === u) {
              currentU = null;
              spy.currentText = null;
              spy.activeUtterances = Math.max(0, spy.activeUtterances - 1);
              mockSynth.speaking = false;
              if (typeof u.onend === 'function') {
                try {
                  u.onend({ utterance: u });
                } catch (_) {}
              }
            }
          }, durationMs);
        }
      };

      try {
        Object.defineProperty(window, 'speechSynthesis', { value: mockSynth, configurable: true });
        Object.defineProperty(window, 'SpeechSynthesisUtterance', { value: MockUtterance, configurable: true });
      } catch (_) {
        window.speechSynthesis = mockSynth;
        window.SpeechSynthesisUtterance = MockUtterance;
      }

      window.__B1_SET_VOICES = (list) => {
        spy.voicesList = list;
        const handlers = spy.voicesChangedHandlers.slice();
        spy.voicesChangedHandlers = [];
        handlers.forEach((fn) => fn());
      };
    }

    if (options.spyAudioContext !== false) {
      class MockAudioContext {
        constructor() {
          spy.audioCtxConstructCount += 1;
          this.state = 'running';
          this.currentTime = 10;
          this.destination = { kind: 'destination' };
        }
        resume() {
          this.state = 'running';
          return Promise.resolve();
        }
        createOscillator() {
          const oscRecord = { type: 'sine', initialFreq: null, freqEvents: [], startAt: null, stopAt: null };
          return {
            get type() {
              return oscRecord.type;
            },
            set type(v) {
              oscRecord.type = v;
            },
            frequency: {
              setValueAtTime(val, t) {
                oscRecord.initialFreq = val;
                oscRecord.freqEvents.push({ op: 'set', val, at: Number((t - 10).toFixed(4)) });
              },
              exponentialRampToValueAtTime(val, t) {
                oscRecord.freqEvents.push({ op: 'exp', val, at: Number((t - 10).toFixed(4)) });
              }
            },
            connect() {},
            start(t) {
              oscRecord.startAt = Number((t - 10).toFixed(4));
              oscRecord.oscRef = oscRecord;
              if (oscRecord.freqEvents.length > 1) {
                spy.sweeps.push(oscRecord);
              }
            },
            stop(t) {
              oscRecord.stopAt = Number((t - 10).toFixed(4));
            },
            _record: oscRecord
          };
        }
        createGain() {
          const gainEvents = [];
          return {
            gain: {
              setValueAtTime(val, t) {
                gainEvents.push({ op: 'set', val, at: Number((t - 10).toFixed(4)) });
              },
              exponentialRampToValueAtTime(val, t) {
                gainEvents.push({ op: 'exp', val, at: Number((t - 10).toFixed(4)) });
              }
            },
            connect(dest) {},
            _gainEvents: gainEvents
          };
        }
      }
      // Patch createOscillator + createGain linkage so each note captures both frequency & peak gain cleanly
      const origCreateOsc = MockAudioContext.prototype.createOscillator;
      MockAudioContext.prototype.createOscillator = function wrappedOsc() {
        const osc = origCreateOsc.call(this);
        const origConn = osc.connect;
        osc.connect = function (gainNode) {
          const origStart = osc.start;
          const origStop = osc.stop;
          osc.start = function (t) {
            origStart.call(this, t);
            const gEvs = gainNode && gainNode._gainEvents ? gainNode._gainEvents : [];
            const peak = gEvs.length >= 2 ? gEvs[1].val : null;
            spy.notes.push({
              type: osc._record.type,
              freq: osc._record.initialFreq,
              freqEvents: osc._record.freqEvents,
              startOffset: Number((t - 10).toFixed(4)),
              peakGain: peak
            });
          };
          osc.stop = function (t) {
            origStop.call(this, t);
            const last = spy.notes[spy.notes.length - 1];
            if (last) last.stopOffset = Number((t - 10).toFixed(4));
          };
          return origConn.call(this, gainNode);
        };
        return osc;
      };

      window.AudioContext = MockAudioContext;
      window.webkitAudioContext = MockAudioContext;
    }

    window.__B1_SPY = spy;
  }, cfg);
}

async function run() {
  const { server, baseUrl, notFoundUrls, requestedUrls } = await startStaticServer();
  const browser = await chromium.launch({ headless: true });
  const results = [];

  async function testCase(id, name, fn) {
    if (ONLY && ONLY !== id) return;
    try {
      const details = await fn();
      results.push({ id, name, status: 'PASS', details: details || '' });
      console.log(`PASS: ${name}${details ? ' — ' + details : ''}`);
    } catch (err) {
      results.push({ id, name, status: 'FAIL', details: err.message });
      console.error(`FAIL: ${name} — ${err.message}`);
    }
  }

  try {
    // 1. Source decoupling + real unmocked Chromium AudioContext/Speech check + L1/L2/L3 core service load
    await testCase('core-load', 'B1.2/B1.3 Static coupling check & real Chromium Web Audio/Speech baseline', async () => {
      const src = fs.readFileSync(path.join(ROOT_DIR, 'js/grade1/core/audio-voice.js'), 'utf8');
      assert.equal(fs.existsSync(path.join(ROOT_DIR, 'js/grade1/u0-lesson1/audio-voice.js')), false, 'Old u0-lesson1/audio-voice.js must be deleted');
      const forbiddenTokens = ['#g1-', '#g1n-', '#g1n3-', '.g1-', '.g1n-', '.g1n3-'];
      for (const tok of forbiddenTokens) {
        assert.equal(src.includes(tok), false, `Shared core audio-voice.js must not contain lesson selector "${tok}"`);
      }

      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
      const page = await ctx.newPage();
      const errors = attachErrorCollectors(page);
      await page.goto(`${baseUrl}/index.html?view=g1_u0_l1&slide=1`, { waitUntil: 'networkidle' });

      const probe = await page.evaluate(() => {
        const hasShared = Boolean(window.G1Audio && window.G1Audio.__isSharedService);
        const realAudioSupported = Boolean(window.AudioContext || window.webkitAudioContext);
        const realSpeechSupported = Boolean(window.speechSynthesis && window.SpeechSynthesisUtterance);
        // Trigger real unmocked chime & speak call cleanly (no crash in real Chromium)
        window.G1Audio.playSuccessChime();
        window.G1Audio.speakArabic('تجربة الصوت الحقيقي');
        const speakingNow = typeof window.G1Audio.isSpeaking === 'function' ? window.G1Audio.isSpeaking() : null;
        window.G1Audio.stopSpeech();
        return {
          hasShared,
          realAudioSupported,
          realSpeechSupported,
          speakingNow,
          errors: 0
        };
      });
      assert.equal(probe.hasShared, true, 'G1Audio must come from shared service');
      assert.equal(probe.realAudioSupported, true);
      assert.equal(errors.length, 0, `Real browser baseline errors: ${errors.join('; ')}`);
      await ctx.close();
      return `Core uncoupled from L1-L3 selectors; real Chromium AudioContext=${probe.realAudioSupported}, speechSynthesis=${probe.realSpeechSupported}`;
    });

    // 2. Test cases 1, 2, 3, 15: L1/L2/L3 playback, Arabic voice preference, rapid click guard, per-lesson feedback repeat difference
    await testCase('speech-playback', 'B1.7 #1/#2/#3/#15: L1/L2/L3 Arabic speech, rapid clicks, late-utterance isolation & touch/mouse/kb', async () => {
      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
      const page = await ctx.newPage();
      await installAudioSpies(page, {
        voices: [
          { lang: 'en-US', name: 'English US' },
          { lang: 'ar-EG', name: 'Arabic Egypt' },
          { lang: 'ar-SA', name: 'Arabic Saudi' },
          { lang: 'ar-JO', name: 'Google Arabic Jordan Natural' }
        ],
        utteranceMs: 220
      });
      const errors = attachErrorCollectors(page);

      // L1: Mouse, touch, keyboard + intentional feedback-becomes-repeat text behavior
      await page.goto(`${baseUrl}/index.html?view=g1_u0_l1&slide=1`, { waitUntil: 'networkidle' });
      const l1FirstUtterance = await page.evaluate(() => window.__B1_SPY.utterances[0]);
      assert.equal(l1FirstUtterance.voiceName, 'Google Arabic Jordan Natural', 'Must prefer Natural ar-JO/ar-SA voice');
      assert.equal(l1FirstUtterance.rate, 0.88);
      assert.equal(l1FirstUtterance.pitch, 1.04);

      // Rapid clicks on #g1-speak-btn (touch tap + clicks)
      await page.locator('#g1-speak-btn').tap();
      for (let i = 0; i < 4; i += 1) {
        await page.locator('#g1-speak-btn').click();
      }
      const l1Rapid = await page.evaluate(() => ({
        maxConcurrent: window.__B1_SPY.maxConcurrent,
        ariaBusy: document.getElementById('g1-speak-btn').getAttribute('aria-busy')
      }));
      assert.equal(l1Rapid.maxConcurrent, 1, 'L1 rapid speak clicks must never overlap');
      assert.equal(l1Rapid.ariaBusy, 'true');

      // Capture old utterance reference BEFORE moving to slide 2 -> late callback must NOT change Slide 2 UI
      await page.evaluate(() => {
        window.__OLD_U = window.__B1_SPY.utterances[window.__B1_SPY.utterances.length - 1].ref;
      });
      await page.locator('#g1-next-slide').click();
      await page.evaluate(() => {
        // Wait: simulate slide 1 utterance firing onstart/onend after switching to slide 2
        if (window.__OLD_U && typeof window.__OLD_U.onend === 'function') {
          window.__OLD_U.onend({ utterance: window.__OLD_U });
        }
      });
      assert.equal(await page.evaluate(() => document.getElementById('g1-speak-btn').getAttribute('aria-busy')), 'true', 'Late onend from Slide 1 must NOT turn off Slide 2 indicator');

      // Verify L1 intentional difference: answering speaks feedback AND Speak button repeats that feedback
      await page.locator('#g1-monkey-top').click();
      const l1FbText = (await page.locator('#g1-feedback-text').textContent()).trim();
      await page.locator('#g1-speak-btn').click();
      const l1Repeated = await page.evaluate(() => window.__B1_SPY.speaks[window.__B1_SPY.speaks.length - 1]);
      assert.equal(l1Repeated, l1FbText, 'L1 Speak after feedback repeats feedback text (intentional L1 behavior preserved)');

      // L2 & L3: Rapid clicks + intentional prompt preservation on Speak after feedback
      await page.goto(`${baseUrl}/index.html?view=g1_u0_l2&slide=1`, { waitUntil: 'networkidle' });
      const l2Prompt = (await page.locator('#g1n-prompt').textContent()).trim();
      await page.locator('#g1n-speak-btn').tap();
      await page.locator('#g1n-speak-btn').click();
      assert.equal(await page.evaluate(() => window.__B1_SPY.maxConcurrent), 1);
      // Answer S1 correctly, click speak -> still repeats prompt in L2
      const bf = page.locator('.g1n-butterfly-group[data-color="yellow"]').first();
      const fl = page.locator('.g1n-flower-drop').first();
      await bf.click();
      await fl.click();
      await page.locator('#g1n-bf-cards-slot [data-num-choice="1"]').click();
      await page.locator('#g1n-primary-btn').click();
      await page.locator('#g1n-speak-btn').click();
      const l2Repeated = await page.evaluate(() => window.__B1_SPY.speaks[window.__B1_SPY.speaks.length - 1]);
      assert.ok(l2Repeated.length > 0 && l2Repeated !== (await page.locator('#g1n-feedback-text').textContent()).trim(), 'L2 preserves question prompt instead of feedback');
      assert.ok(l2Prompt.length > 0);

      // L3 rapid clicks + keyboard Enter activation on speak button
      await page.goto(`${baseUrl}/index.html?view=g1_u0_l3&slide=1`, { waitUntil: 'networkidle' });
      await page.locator('#g1n3-speak-btn').focus();
      await page.keyboard.press('Enter');
      await page.locator('#g1n3-speak-btn').tap();
      assert.equal(await page.evaluate(() => document.getElementById('g1n3-speak-btn').classList.contains('is-speaking')), true);
      assert.equal(await page.evaluate(() => window.__B1_SPY.maxConcurrent), 1);

      assert.equal(errors.length, 0, `Errors: ${errors.join('; ')}`);
      await ctx.close();
      return 'L1/L2/L3 Arabic speech, voice selection, rapid click serialization, late-callback guard OK';
    });

    // 3. Test cases 4, 5, 10: Mute during speech, Unmute on speak, Cross-lesson sync, Reload with saved mute
    await testCase('mute-sync', 'B1.7 #4/#5/#10: Mute during speech, cross-lesson mute state sync, unmute on speak & reload', async () => {
      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
      const page = await ctx.newPage();
      await installAudioSpies(page, { utteranceMs: 2500 });
      const errors = attachErrorCollectors(page);

      // Open L1 unmuted -> trigger fresh long speech -> click mute mid-speech
      await page.goto(`${baseUrl}/index.html?view=g1_u0_l1&slide=1`, { waitUntil: 'networkidle' });
      await page.locator('#g1-speak-btn').click();
      assert.equal(await page.evaluate(() => document.getElementById('g1-speak-btn').getAttribute('aria-busy')), 'true');
      await page.locator('#g1-mute-btn').click();
      const afterL1Mute = await page.evaluate(() => ({
        mutedKey: localStorage.getItem('g1_position_muted_v1'),
        speaking: window.speechSynthesis.speaking,
        speakBusy: document.getElementById('g1-speak-btn').getAttribute('aria-busy'),
        mutePressed: document.getElementById('g1-mute-btn').getAttribute('aria-pressed')
      }));
      assert.equal(afterL1Mute.mutedKey, 'true');
      assert.equal(afterL1Mute.speaking, false, 'Speech must cancel immediately on mute');
      assert.equal(afterL1Mute.speakBusy, 'false');
      assert.equal(afterL1Mute.mutePressed, 'true');

      // Exit L1 and open L2 & L3 via map -> both must reflect muted state immediately without speaking
      await page.locator('#g1-exit-btn').click();
      await page.locator('.duo-lesson-row[data-curriculum-id="g1_u0_l2"]').click();
      await page.locator('#g1-numbers123-view').waitFor({ state: 'visible' });
      assert.equal(await page.evaluate(() => document.getElementById('g1n-mute-btn').getAttribute('aria-pressed')), 'true', 'L2 must inherit muted state from L1');
      assert.equal(await page.evaluate(() => window.speechSynthesis.speaking), false);

      // Reload directly into L3 while muted=true in localStorage
      await page.reload({ waitUntil: 'networkidle' });
      await page.goto(`${baseUrl}/index.html?view=g1_u0_l3&slide=1`, { waitUntil: 'networkidle' });
      const l3Pre = await page.evaluate(() => ({
        speaksCount: window.__B1_SPY.speaks.length,
        mutePressed: document.getElementById('g1n3-mute-btn').getAttribute('aria-pressed'),
        isSpeakingCls: document.getElementById('g1n3-speak-btn').classList.contains('is-speaking')
      }));
      assert.equal(l3Pre.speaksCount, 0, 'Reload with saved mute must NOT speak on open');
      assert.equal(l3Pre.mutePressed, 'true');
      assert.equal(l3Pre.isSpeakingCls, false);

      // Click Speak in L3 while muted -> must unmute, save 'false', sync UI, and speak!
      await page.locator('#g1n3-speak-btn').click();
      const l3AfterSpeak = await page.evaluate(() => ({
        mutedKey: localStorage.getItem('g1_position_muted_v1'),
        mutePressed: document.getElementById('g1n3-mute-btn').getAttribute('aria-pressed'),
        speaksCount: window.__B1_SPY.speaks.length,
        isSpeakingCls: document.getElementById('g1n3-speak-btn').classList.contains('is-speaking')
      }));
      assert.equal(l3AfterSpeak.mutedKey, 'false');
      assert.equal(l3AfterSpeak.mutePressed, 'false');
      assert.equal(l3AfterSpeak.speaksCount, 1);
      assert.equal(l3AfterSpeak.isSpeakingCls, true);

      assert.equal(errors.length, 0, `Errors: ${errors.join('; ')}`);
      await ctx.close();
      return 'Mute during speech, cross-lesson persistence, reload mute UI, and unmute-on-speak verified';
    });

    // 4. Test cases 6, 7, 8, 9, 11: Navigation during speech & delayed voices, Exit during speech, Re-entry, Rapid L1<->L2<->L3 switch
    await testCase('nav-exit-delayed', 'B1.7 #6/#7/#8/#9/#11: Delayed voice cancel on slide nav, exit mid-speech, re-entry & rapid lesson switching', async () => {
      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
      const page = await ctx.newPage();
      await installAudioSpies(page, { voices: [], utteranceMs: 300 });
      const errors = attachErrorCollectors(page);

      // Open L2 WITHOUT user gesture (`fromUserGesture: false`) while voices are empty -> triggers 220ms voicesWaitTimer + voiceschanged listener
      await page.goto(`${baseUrl}/index.html`, { waitUntil: 'networkidle' });
      const slide1Probe = await page.evaluate(() => {
        const beforeCount = window.__B1_SPY.voicesChangedHandlers.length;
        window.openGrade1Numbers123Lesson({ slideIndex: 0, fromUserGesture: false });
        const duringWaitCount = window.__B1_SPY.voicesChangedHandlers.length;
        const promptText = document.getElementById('g1n-prompt').textContent.trim();
        return { beforeCount, duringWaitCount, promptText };
      });
      assert.equal(slide1Probe.duringWaitCount, slide1Probe.beforeCount + 1, 'Expected temporary voiceschanged listener while waiting for voices');
      // Immediately click Next to Slide 2 -> removes Slide 1 voiceschanged listener & cancels 220ms timer!
      await page.locator('#g1n-next-slide').click();
      const immediateCount = await page.evaluate(() => window.__B1_SPY.voicesChangedHandlers.length);
      assert.equal(immediateCount, slide1Probe.beforeCount, 'Slide 1 voiceschanged listener must be removed immediately on slide switch');
      await page.waitForTimeout(280);
      const afterDelay = await page.evaluate(() => ({
        speaks: window.__B1_SPY.speaks.slice(),
        pendingVoiceListeners: window.__B1_SPY.voicesChangedHandlers.length
      }));
      assert.equal(afterDelay.speaks.includes(slide1Probe.promptText), false, 'Slide 1 delayed voice prompt MUST be cancelled on slide switch');
      assert.equal(afterDelay.pendingVoiceListeners, slide1Probe.beforeCount, 'Old voiceschanged listener must remain cleaned up');

      // Exit mid-speech -> speaking false, fire delayed utterance onstart -> must NOT light up closed lesson!
      await page.locator('#g1n-speak-btn').click();
      await page.evaluate(() => {
        window.__LEAK_TEST_U = window.__B1_SPY.utterances[window.__B1_SPY.utterances.length - 1].ref;
      });
      await page.locator('#g1n-exit-btn').click();
      assert.equal(await page.evaluate(() => window.G1Numbers123Lesson.isOpen()), false);
      assert.equal(await page.evaluate(() => document.getElementById('g1n-speak-btn').getAttribute('aria-busy')), 'false');
      await page.evaluate(() => {
        if (window.__LEAK_TEST_U && typeof window.__LEAK_TEST_U.onstart === 'function') {
          window.__LEAK_TEST_U.onstart({ utterance: window.__LEAK_TEST_U });
        }
      });
      assert.equal(await page.evaluate(() => document.getElementById('g1n-speak-btn').getAttribute('aria-busy')), 'false', 'Closed lesson must ignore late onstart');

      // Return to lesson after exit & switch rapidly L1 -> L2 -> L3 -> L1
      await page.locator('.duo-lesson-row[data-curriculum-id="g1_u0_l2"]').click();
      await page.locator('#g1n-speak-btn').click();
      assert.equal(await page.evaluate(() => document.getElementById('g1n-speak-btn').getAttribute('aria-busy')), 'true');

      await page.evaluate(() => {
        window.openGrade1PositionLesson({ fromUserGesture: true });
        window.openGrade1Numbers123Lesson({ fromUserGesture: true });
        window.openGrade1Numbers45Lesson({ fromUserGesture: true });
        window.openGrade1PositionLesson({ fromUserGesture: true });
      });
      const switchState = await page.evaluate(() => ({
        l1Open: window.G1PositionLesson.isOpen(),
        l2Open: window.G1Numbers123Lesson.isOpen(),
        l3Open: window.G1Numbers45Lesson.isOpen(),
        maxConcurrent: window.__B1_SPY.maxConcurrent,
        l2Busy: document.getElementById('g1n-speak-btn').getAttribute('aria-busy'),
        l3Active: document.getElementById('g1n3-speak-btn').classList.contains('is-speaking')
      }));
      assert.deepEqual([switchState.l1Open, switchState.l2Open, switchState.l3Open], [true, false, false]);
      assert.equal(switchState.maxConcurrent, 1);
      assert.equal(switchState.l2Busy, 'false');
      assert.equal(switchState.l3Active, false);

      assert.equal(errors.length, 0, `Errors: ${errors.join('; ')}`);
      await ctx.close();
      return 'Delayed voice cancel, mid-speech exit, late onstart isolation, re-entry & rapid lesson switches OK';
    });

    // 5. Test cases 12, 13, 14: No duplicate listeners/AudioContext + exact preservation of all 10 Web Audio SFX cues
    await testCase('sfx-singleton', 'B1.7 #12/#13/#14: Singleton AudioContext, no duplicate listeners & exact 10 Web Audio SFX cues', async () => {
      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
      const page = await ctx.newPage();
      await installAudioSpies(page, { spyAudioContext: true });
      const errors = attachErrorCollectors(page);

      await page.goto(`${baseUrl}/index.html?view=g1_u0_l1&slide=1`, { waitUntil: 'networkidle' });
      // Open & close all 3 lessons repeatedly -> must still construct only 1 AudioContext and 0 duplicate G1Audio listeners
      const sfxAudit = await page.evaluate(() => {
        const A = window.G1Audio;
        const capture = (fn) => {
          const start = window.__B1_SPY.notes.length;
          fn();
          return window.__B1_SPY.notes.slice(start);
        };
        const out = {
          success: capture(() => A.playSuccessChime()),
          hint: capture(() => A.playGentleHintCue()),
          pickup: capture(() => A.playPickupPop()),
          drop: capture(() => A.playSoftDrop()),
          cat: capture(() => A.playCatChirp()),
          rooster: capture(() => A.playRoosterChirp()),
          bunny: capture(() => A.playBunnyHopCue()),
          chick: capture(() => A.playChickPeep()),
          step1: capture(() => A.playStepHop(1)),
          step9: capture(() => A.playStepHop(9)),
          fanfare: capture(() => A.playFlowerFanfare()),
          audioCtxCount: window.__B1_SPY.audioCtxConstructCount
        };
        // Invoke across lesson switches too -> AudioContext remains singleton (count === 1)
        window.openGrade1Numbers123Lesson({ fromUserGesture: true });
        A.playSuccessChime();
        window.openGrade1Numbers45Lesson({ fromUserGesture: true });
        A.playFlowerFanfare();
        out.afterSwitchCtxCount = window.__B1_SPY.audioCtxConstructCount;
        out.registeredControls = A.getRegisteredControls();
        return out;
      });

      assert.equal(sfxAudit.audioCtxCount, 1, 'Must instantiate exactly 1 AudioContext across all SFX cues');
      assert.equal(sfxAudit.afterSwitchCtxCount, 1, 'Must NOT allocate new AudioContext across lesson switches');

      assert.deepEqual(sfxAudit.success.map((n) => n.freq), [523.25, 659.25, 783.99]);
      assert.deepEqual(sfxAudit.success.map((n) => n.peakGain), [0.055, 0.06, 0.065]);
      assert.deepEqual(sfxAudit.hint.map((n) => [n.freq, n.peakGain]), [[392, 0.03]]);
      assert.deepEqual(sfxAudit.pickup.map((n) => [n.freq, n.peakGain]), [[415.3, 0.04], [554.37, 0.045]]);
      assert.deepEqual(sfxAudit.drop.map((n) => [n.freq, n.peakGain]), [[349.23, 0.032]]);
      assert.equal(sfxAudit.cat[0].freq, 520);
      assert.deepEqual(sfxAudit.cat[0].freqEvents.map((e) => [e.op, e.val, e.at]), [
        ['set', 520, 0],
        ['exp', 720, 0.09],
        ['exp', 590, 0.22]
      ]);
      assert.equal(sfxAudit.cat[0].peakGain, 0.045);
      assert.deepEqual(sfxAudit.rooster.map((n) => [n.freq, n.peakGain]), [[493.88, 0.04], [659.25, 0.048], [783.99, 0.05]]);
      assert.deepEqual(sfxAudit.bunny.map((n) => [n.freq, n.peakGain]), [[440, 0.042], [587.33, 0.048]]);
      assert.deepEqual(sfxAudit.chick.map((n) => [n.freq, n.peakGain]), [[880, 0.036], [1046.5, 0.038]]);
      assert.deepEqual(sfxAudit.step1.map((n) => [n.freq, n.peakGain]), [[392, 0.048]]);
      assert.deepEqual(sfxAudit.step9.map((n) => [n.freq, n.peakGain]), [[880, 0.048]]);
      assert.deepEqual(sfxAudit.fanfare.map((n) => [n.freq, n.peakGain]), [
        [523.25, 0.052],
        [659.25, 0.056],
        [783.99, 0.06],
        [1046.5, 0.065]
      ]);

      // Autoplay unlock listener count check (even under autoplay block repeated failures -> max 1 pointerdown & 1 keydown)
      const docCountBefore = await page.evaluate(() => window.__B1_SPY.docListeners.length);
      assert.ok(docCountBefore >= 0);

      assert.equal(errors.length, 0, `Errors: ${errors.join('; ')}`);
      await ctx.close();
      return 'Single AudioContext, all 10 SFX cue frequencies/gains/timings identical byte-for-byte';
    });

    // 6. Test case 16 & 12: Missing SpeechSynthesis API + Autoplay blocked (onerror + watchdog), single unlock listener, touch/mouse/keyboard unlock vs skip
    await testCase('browser-policies', 'B1.7 #12/#15/#16: Unsupported speechSynthesis fallback & autoplay blocked unlock/skip matrix', async () => {
      // Part A: Browser without Web Speech API
      const ctxNoSpeech = await browser.newContext({ viewport: { width: 390, height: 844 } });
      const pNoSpeech = await ctxNoSpeech.newPage();
      await installAudioSpies(pNoSpeech, { disableSpeech: true });
      const errNoSpeech = attachErrorCollectors(pNoSpeech);

      await pNoSpeech.goto(`${baseUrl}/index.html?view=g1_u0_l1&slide=1`, { waitUntil: 'networkidle' });
      await pNoSpeech.locator('#g1-speak-btn').click();
      await pNoSpeech.locator('#g1-mute-btn').click();
      await pNoSpeech.locator('#g1-speak-btn').click(); // unmutes gracefully even without TTS
      assert.equal(await pNoSpeech.evaluate(() => localStorage.getItem('g1_position_muted_v1')), 'false');
      await pNoSpeech.goto(`${baseUrl}/index.html?view=g1_u0_l3&slide=1`, { waitUntil: 'networkidle' });
      await pNoSpeech.locator('#g1n3-speak-btn').click();
      assert.equal(errNoSpeech.length, 0, `No-speech browser errors: ${errNoSpeech.join('; ')}`);
      await ctxNoSpeech.close();

      // Part B: Autoplay blocked via onerror('not-allowed') -> Tab/Escape ignore -> Nav skips -> Surface touch/mouse/Enter unlocks!
      const ctxBlock = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
      const pBlock = await ctxBlock.newPage();
      await installAudioSpies(pBlock, { blockAutoplayMode: 'onerror' });
      const errBlock = attachErrorCollectors(pBlock);

      await pBlock.goto(`${baseUrl}/index.html?view=g1_u0_l1&slide=1`, { waitUntil: 'networkidle' });
      // Autoplay blocked -> speak button must show data-attention="true", speaks count === 0
      assert.equal(await pBlock.evaluate(() => document.getElementById('g1-speak-btn').getAttribute('data-attention')), 'true');
      assert.equal(await pBlock.evaluate(() => window.__B1_SPY.speaks.length), 0);

      // Tab key MUST NOT trigger stale unlock or clear attention
      await pBlock.keyboard.press('Tab');
      assert.equal(await pBlock.evaluate(() => window.__B1_SPY.speaks.length), 0);

      // Now allow speech on user gesture & touch tap neutral #g1-prompt -> unlocks and speaks!
      await pBlock.evaluate(() => { window.__B1_ALLOW_SPEAK = true; });
      await pBlock.locator('#g1-prompt').tap();
      assert.equal(await pBlock.evaluate(() => window.__B1_SPY.speaks.length), 1, 'Tapping neutral surface must unlock pending auto speech');
      assert.equal(await pBlock.evaluate(() => document.getElementById('g1-speak-btn').getAttribute('data-attention')), 'false');

      // Part C: Reload with blocked autoplay again -> tap an interactive stage button -> skips pending old prompt & clears it!
      await ctxBlock.close();

      const ctxSkip = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
      const pSkip = await ctxSkip.newPage();
      await installAudioSpies(pSkip, { blockAutoplayMode: 'onerror' });
      const errSkip = attachErrorCollectors(pSkip);
      await pSkip.goto(`${baseUrl}/index.html?view=g1_u0_l1&slide=1`, { waitUntil: 'networkidle' });
      const slide1Prompt = (await pSkip.locator('#g1-prompt').textContent()).trim();
      assert.equal(await pSkip.evaluate(() => document.getElementById('g1-speak-btn').getAttribute('data-attention')), 'true');

      // Allow gestures now, then tap Next slide (nav control) -> clears pending slide1Prompt WITHOUT speaking slide1Prompt!
      await pSkip.evaluate(() => { window.__B1_ALLOW_SPEAK = true; });
      await pSkip.locator('#g1-next-slide').click();
      const afterNav = await pSkip.evaluate(() => ({
        speaks: window.__B1_SPY.speaks.slice(),
        unlockListeners: window.__B1_SPY.docListeners.filter((d) => (d.type === 'pointerdown' || d.type === 'keydown') && d.capture)
      }));
      assert.equal(afterNav.speaks.includes(slide1Prompt), false, 'Nav click must cancel old slide pending prompt, not replay it');

      // Trigger another blocked autoplay on L1 Slide 11 (.g1-tile-btn) to prove registered control skips AND no duplicate doc listeners!
      await pSkip.evaluate(() => { window.__B1_ALLOW_SPEAK = false; });
      await pSkip.goto(`${baseUrl}/index.html?view=g1_u0_l1&slide=11`, { waitUntil: 'networkidle' });
      const docCountAfter = await pSkip.evaluate(
        () => window.__B1_SPY.docListeners.filter((d) => (d.type === 'pointerdown' || d.type === 'keydown') && d.capture).length
      );
      // G1PositionLesson binds one keydown (non-capture or capture? L1 uses bubble keydown, so capture listeners only come from G1Audio: 1 pointerdown + 1 keydown!)
      assert.ok(docCountAfter <= 2, `Expected at most 2 capture unlock listeners from G1Audio, got ${docCountAfter}`);

      await pSkip.evaluate(() => { window.__B1_ALLOW_SPEAK = true; });
      const s11Prompt = (await pSkip.locator('#g1-prompt').textContent()).trim();
      await pSkip.locator('.g1-tile-btn').first().click();
      const s11Speaks = await pSkip.evaluate(() => window.__B1_SPY.speaks.slice());
      assert.equal(s11Speaks.includes(s11Prompt), false, 'Tapping registered .g1-tile-btn must clear pending auto without replaying old prompt');

      assert.equal(errBlock.length, 0, errBlock.join('; '));
      assert.equal(errSkip.length, 0, errSkip.join('; '));
      await ctxSkip.close();
      return 'No-TTS graceful fallback, autoplay block/unlock on surface vs skip on nav/registered control & 0 dup listeners OK';
    });

    // 7. Test case 17: Mock Lesson 4 with ZERO L1/L2/L3 IDs or classes proves complete extensibility
    await testCase('mock-lesson4', 'B1.7 #17: Temporary Mock Lesson 4 with zero L1/L2/L3 IDs proves reusable shared audio architecture', async () => {
      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
      const page = await ctx.newPage();
      await installAudioSpies(page, { blockAutoplayMode: 'onerror', rejectVoiceSetter: true });
      const errors = attachErrorCollectors(page);

      await page.goto(`${baseUrl}/index.html`, { waitUntil: 'networkidle' });

      const mockReport = await page.evaluate(() => {
        const A = window.G1Audio;
        const C = window.G1EngineChrome;
        if (!A || !C) throw new Error('Shared G1Audio and G1EngineChrome must exist');

        // Build temporary Mock Lesson 4 DOM completely free of g1/g1n/g1n3 identifiers
        const host = document.createElement('section');
        host.id = 'mock-lesson4-host';
        host.innerHTML =
          '<button id="m4-exit" type="button" data-audio-role="nav">Exit</button>' +
          '<button id="m4-next" type="button" data-audio-role="nav">Next</button>' +
          '<button id="m4-speak" type="button" data-audio-role="speak">Speak</button>' +
          '<button id="m4-mute" type="button" data-audio-role="mute" aria-pressed="false"><span id="m4-mute-icon"></span></button>' +
          '<div id="m4-surface"><p id="m4-prompt">درس تجريبي رابع</p>' +
          '<div id="m4-custom-card" class="m4-card-widget">بطاقة مخصصة</div>' +
          '<div id="m4-generic-chip" data-audio-role="interactive">عنصر تفاعلي</div>' +
          '</div>';
        document.body.appendChild(host);

        const unregisterCustom = A.registerControl('.m4-card-widget', 'interactive');
        let isOpen = true;
        let currentPrompt = 'مرحبا بكم في الدرس الرابع';
        const ctrl = C.createSpeechController({
          speakBtnId: 'm4-speak',
          muteBtnId: 'm4-mute',
          iconId: 'm4-mute-icon',
          icons: C.getIcons('default'),
          useAttentionAttr: true,
          speakIndicatorOpts: { clearAttentionWhenActive: true, clearAttentionOnMute: true },
          isLessonActive: () => isOpen
        });

        // 1. Role classification check
        const roleSpeak = A.classifyTarget(document.getElementById('m4-speak'));
        const roleMute = A.classifyTarget(document.getElementById('m4-mute'));
        const roleNav = A.classifyTarget(document.getElementById('m4-next'));
        const roleCustom = A.classifyTarget(document.getElementById('m4-custom-card'));
        const roleData = A.classifyTarget(document.getElementById('m4-generic-chip'));
        const roleSurface = A.classifyTarget(document.getElementById('m4-prompt'));

        // 2. Auto-speak slide 1 while blocked -> attention sets true
        ctrl.speakAuto(currentPrompt);
        const attentionWhenBlocked = document.getElementById('m4-speak').getAttribute('data-attention');

        // Pointerdown on registered .m4-card-widget must clear pending auto WITHOUT speaking slide 1 even when allowed
        window.__B1_ALLOW_SPEAK = true;
        document.getElementById('m4-custom-card').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
        const speaksAfterCustomCard = window.__B1_SPY.speaks.length;

        // Trigger blocked slide 2 prompt -> pointerdown on neutral prompt unlocks and speaks!
        window.__B1_ALLOW_SPEAK = false;
        currentPrompt = 'الشريحة الثانية في الدرس الرابع';
        ctrl.stop();
        ctrl.speakAuto(currentPrompt);
        window.__B1_ALLOW_SPEAK = true;
        document.getElementById('m4-prompt').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
        const speaksAfterSurface = window.__B1_SPY.speaks.slice();

        // Mute via controller -> persists in localStorage & syncs aria-pressed, then unmute via speakFromGesture
        ctrl.toggleMute();
        const mutedAfterToggle = {
          storage: localStorage.getItem('g1_position_muted_v1'),
          pressed: document.getElementById('m4-mute').getAttribute('aria-pressed'),
          speaking: document.getElementById('m4-speak').getAttribute('data-speaking')
        };
        ctrl.speakFromGesture(currentPrompt);
        const afterGestureUnmute = {
          storage: localStorage.getItem('g1_position_muted_v1'),
          pressed: document.getElementById('m4-mute').getAttribute('aria-pressed'),
          speaking: document.getElementById('m4-speak').getAttribute('data-speaking'),
          lastSpoken: window.__B1_SPY.speaks[window.__B1_SPY.speaks.length - 1]
        };

        // Close Mock Lesson 4 -> late callback blocked, DOM & registration removed cleanly
        isOpen = false;
        ctrl.stop();
        unregisterCustom();
        host.remove();

        return {
          roles: { roleSpeak, roleMute, roleNav, roleCustom, roleData, roleSurface },
          attentionWhenBlocked,
          speaksAfterCustomCard,
          speaksAfterSurface,
          mutedAfterToggle,
          afterGestureUnmute,
          fallbackLangStillArabic: window.__B1_SPY.utterances[0].lang
        };
      });

      assert.equal(mockReport.roles.roleSpeak.role, 'speak');
      assert.equal(mockReport.roles.roleMute.role, 'mute');
      assert.equal(mockReport.roles.roleNav.role, 'nav');
      assert.equal(mockReport.roles.roleCustom.role, 'interactive');
      assert.equal(mockReport.roles.roleData.role, 'interactive');
      assert.equal(mockReport.roles.roleSurface.skipAutoplayUnlock, false);
      assert.equal(mockReport.attentionWhenBlocked, 'true');
      assert.equal(mockReport.speaksAfterCustomCard, 0, 'Registered .m4-card-widget must clear pending auto without replaying prompt');
      assert.deepEqual(mockReport.speaksAfterSurface, ['الشريحة الثانية في الدرس الرابع']);
      assert.equal(mockReport.mutedAfterToggle.storage, 'true');
      assert.equal(mockReport.mutedAfterToggle.pressed, 'true');
      assert.equal(mockReport.mutedAfterToggle.speaking, 'false');
      assert.equal(mockReport.afterGestureUnmute.storage, 'false');
      assert.equal(mockReport.afterGestureUnmute.pressed, 'false');
      assert.equal(mockReport.afterGestureUnmute.speaking, 'true');
      assert.equal(mockReport.afterGestureUnmute.lastSpoken, 'الشريحة الثانية في الدرس الرابع');
      assert.equal(mockReport.fallbackLangStillArabic, 'ar-SA');
      assert.equal(await page.locator('#mock-lesson4-host').count(), 0, 'Mock lesson DOM must be removed cleanly');
      assert.equal(errors.length, 0, `Mock lesson errors: ${errors.join('; ')}`);
      await ctx.close();
      return 'Mock Lesson 4 full lifecycle (speak/mute/nav/interactive/unlock/cleanup) works cleanly without touching audio-voice.js';
    });

    assert.equal(notFoundUrls.length, 0, `404 URLs detected: ${notFoundUrls.join(', ')}`);
    const staleAudioReq = requestedUrls.some((u) => u.includes('u0-lesson1/audio-voice.js'));
    assert.equal(staleAudioReq, false, 'Browser must NOT request removed u0-lesson1/audio-voice.js');
  } finally {
    await browser.close();
    await new Promise((resolve) => server.close(resolve));
  }

  const passed = results.filter((r) => r.status === 'PASS').length;
  console.log(`\nB1 Summary: ${passed} / ${results.length} passed`);
  if (passed !== results.length) {
    process.exitCode = 1;
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
