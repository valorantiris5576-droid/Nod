
import { FaceLandmarker, FilesetResolver } from 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs';

const WASM = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm';
const MODEL = 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';
const ARROW = { ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓' };
let landmarker = null;

async function makeLandmarker() {
  const fs = await FilesetResolver.forVisionTasks(WASM);
  const opts = d => ({
    baseOptions: { modelAssetPath: MODEL, delegate: d },
    runningMode: 'VIDEO',
    numFaces: 1,
    minFaceDetectionConfidence: 0.3,
    minFacePresenceConfidence: 0.3,
    minTrackingConfidence: 0.3,
    outputFaceBlendshapes: true
  });
  try { return await FaceLandmarker.createFromOptions(fs, opts('GPU')); }
  catch { return await FaceLandmarker.createFromOptions(fs, opts('CPU')); }
}

export class FaceControl {
  constructor(send, status) {
    this.send = send;
    this.status = status;
    this.on = false;
  }

  async start(video, profile) {
    this.p = profile;
    this.video = video;
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 30 } }, audio: false });
    } catch (e) {
      if (e.name === 'NotAllowedError') throw e;
      this.stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
    }
    video.srcObject = this.stream;
    await video.play();
    this.status({ text: 'AI 모델 불러오는 중…' });
    if (!landmarker) landmarker = await makeLandmarker();
    this.on = true;
    this.lastT = -1;
    this.recalibrate();
    this.loop();
  }

  recalibrate() {
    this.base = null;
    this.samples = [];
    this.sy = null;
    this.sp = null;
    this.h = null;
    this.v = null;
    this.mouthOpen = false;
    this.eyesClosed = false;
    this.blinks = [];
    this.lastAct = 0;
    this.lostAt = 0;
    this.still = 0;
    this.status({ text: '정면을 보고 잠깐 기다려요' });
  }

  stop() {
    this.on = false;
    cancelAnimationFrame(this.raf);
    this.release();
    if (this.stream) this.stream.getTracks().forEach(t => t.stop());
    this.stream = null;
  }

  release() {
    if (this.h) { this.send('up', this.h); this.h = null; }
    if (this.v) { this.send('up', this.v); this.v = null; }
  }

  loop() {
    if (!this.on) return;
    this.raf = requestAnimationFrame(() => this.loop());
    const v = this.video;
    if (v.readyState < 2 || v.currentTime === this.lastT) return;
    this.lastT = v.currentTime;
    let r;
    try { r = landmarker.detectForVideo(v, performance.now()); } catch { return; }
    const lm = r.faceLandmarks && r.faceLandmarks[0];
    const now = performance.now();
    if (!lm) {
      if (!this.lostAt) this.lostAt = now;
      if (now - this.lostAt > 400) { this.release(); this.status({ text: '얼굴이 안 보여요' }); }
      if (now - this.lostAt > 4000 && this.base) this.base = null, this.samples = [];
      return;
    }
    this.lostAt = 0;

    const nose = lm[1], L = lm[234], R = lm[454], T = lm[10], B = lm[152];
    const eyeL = lm[33], eyeR = lm[263];
    const fw = Math.max(0.0001, Math.hypot(R.x - L.x, R.y - L.y));
    const fh = Math.max(0.0001, Math.hypot(B.x - T.x, B.y - T.y));
    const yawRaw = (nose.x - (L.x + R.x) / 2) / fw;
    const eyeY = (eyeL.y + eyeR.y) / 2;
    const pitchRaw = ((nose.y - eyeY) / fh) * 0.6 + ((nose.y - (T.y + B.y) / 2) / fh) * 0.4;
    const bs = {};
    ((r.faceBlendshapes && r.faceBlendshapes[0] && r.faceBlendshapes[0].categories) || []).forEach(c => { bs[c.categoryName] = c.score; });

    const k = 0.45;
    this.sy = this.sy === null ? yawRaw : this.sy + (yawRaw - this.sy) * k;
    this.sp = this.sp === null ? pitchRaw : this.sp + (pitchRaw - this.sp) * k;

    if (!this.base) {
      this.samples.push([this.sy, this.sp]);
      if (this.samples.length >= 18) {
        const s = this.samples.slice(-12).reduce((a, x) => [a[0] + x[0], a[1] + x[1]], [0, 0]);
        this.base = { yaw: s[0] / 12, pitch: s[1] / 12 };
        this.status({ text: '준비 완료' });
      }
      return;
    }

    const sens = this.p.sens || 1;
    const dy = (this.sy - this.base.yaw) * (this.p.mirror ? -1 : 1);
    const dp = (this.sp - this.base.pitch) * (this.p.flipV ? -1 : 1);
    const th = 0.075 / sens, tv = 0.04 / sens;
    const thOut = th * 0.55, tvOut = tv * 0.55;
    let h = this.h, vv = this.v;
    if (this.p.head) {
      if (h === 'ArrowLeft' && dy < thOut) h = null;
      else if (h === 'ArrowRight' && dy > -thOut) h = null;
      if (!h) { if (dy > th) h = 'ArrowLeft'; else if (dy < -th) h = 'ArrowRight'; }
      if (vv === 'ArrowUp' && dp > -tvOut) vv = null;
      else if (vv === 'ArrowDown' && dp < tvOut) vv = null;
      if (!vv) { if (dp < -tv) vv = 'ArrowUp'; else if (dp > tv) vv = 'ArrowDown'; }
      if (h && vv) { if (Math.abs(dy) / th > Math.abs(dp) / tv) vv = this.v === vv ? vv : null; else h = this.h === h ? h : null; }
    } else { h = null; vv = null; }
    if (h !== this.h) { if (this.h) this.send('up', this.h); if (h) this.send('down', h); this.h = h; }
    if (vv !== this.v) { if (this.v) this.send('up', this.v); if (vv) this.send('down', vv); this.v = vv; }

    if (!h && !vv && Math.abs(dy) < thOut && Math.abs(dp) < tvOut) {
      this.base.yaw += (this.sy - this.base.yaw) * 0.01;
      this.base.pitch += (this.sp - this.base.pitch) * 0.01;
    }

    let act = '';
    let hold = 0;
    const lipGap = Math.hypot(lm[13].x - lm[14].x, lm[13].y - lm[14].y) / fh;
    const mouthW = Math.max(0.0001, Math.hypot(lm[61].x - lm[291].x, lm[61].y - lm[291].y));
    const ratio = Math.hypot(lm[13].x - lm[14].x, lm[13].y - lm[14].y) / mouthW;
    const jaw = Math.max(bs.jawOpen || 0, Math.min(1, lipGap * 6), Math.min(1, ratio * 1.1));
    if (this.p.mouth) {
      if (!this.mouthOpen && jaw > 0.38 && now - this.lastAct > 350) {
        this.mouthOpen = true;
        this.mouthAt = now;
        this.held = false;
        this.lastAct = now;
        this.send('tap', ' ');
        act = '입';
      } else if (this.mouthOpen && jaw < 0.14) {
        this.mouthOpen = false;
      } else if (this.mouthOpen && !this.held) {
        hold = Math.min(1, (now - this.mouthAt) / 1000);
        if (hold >= 1) { this.held = true; hold = 0; this.send('menu'); act = 'MENU'; }
      }
    }
    const blink = Math.min(bs.eyeBlinkLeft || 0, bs.eyeBlinkRight || 0);
    if (this.p.blink) {
      if (!this.eyesClosed && blink > 0.5) {
        this.eyesClosed = true;
        this.eyesAt = now;
        this.eyeHeld = false;
        this.blinks = this.blinks.filter(t => now - t < 800);
        this.blinks.push(now);
        if (this.blinks.length >= 2 && now - this.lastAct > 350) {
          this.blinks = [];
          this.lastAct = now;
          this.send('tap', ' ');
          act = '깜빡';
        }
      } else if (this.eyesClosed && blink < 0.3) {
        this.eyesClosed = false;
      } else if (this.eyesClosed && !this.eyeHeld) {
        const e = Math.min(1, (now - this.eyesAt) / 1300);
        if (e > 0.25) hold = Math.max(hold, e);
        if (e >= 1) { this.eyeHeld = true; hold = 0; this.send('menu'); act = 'MENU'; }
      }
    }
    this.status({ text: [h && ARROW[h], vv && ARROW[vv], act].filter(Boolean).join(' ') || '·', hold });
  }
}