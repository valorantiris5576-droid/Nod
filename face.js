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
      const gone = now - this.lostAt;
      if (gone > 400) { this.release(); this.status({ text: '얼굴이 안 보여요', hold: this.base && !this.goneSent ? Math.min(1, (gone - 400) / 2600) : 0 }); }
      if (gone > 3000 && !this.goneSent && this.base) { this.goneSent = true; this.send('gone'); }
      if (gone > 4000 && this.base) this.base = null, this.samples = [];
      return;
    }
    this.lostAt = 0;
    this.goneSent = false;

    const nose = lm[1], T = lm[10], B = lm[152];
    const eyeL = lm[33], eyeR = lm[263], inL = lm[133], inR = lm[362], bridge = lm[168];
    const fh = Math.max(0.0001, Math.hypot(B.x - T.x, B.y - T.y));
    const ed = Math.max(0.0001, Math.hypot(eyeR.x - eyeL.x, eyeR.y - eyeL.y));
    const ang = Math.atan2(eyeR.y - eyeL.y, eyeR.x - eyeL.x);
    const ca = Math.cos(-ang), sa = Math.sin(-ang);
    const ex = (eyeL.x + eyeR.x + inL.x + inR.x) / 4, ey = (eyeL.y + eyeR.y + inL.y + inR.y) / 4;
    const rx = (p) => ((p.x - ex) * ca - (p.y - ey) * sa) / ed;
    const ry = (p) => ((p.x - ex) * sa + (p.y - ey) * ca) / ed;
    const yawRaw = rx(nose) * 0.75 + rx(bridge) * 0.25;
    const pitchRaw = ry(nose) * 1.25 - ry(bridge) * 0.5;
    const bs = {};
    ((r.faceBlendshapes && r.faceBlendshapes[0] && r.faceBlendshapes[0].categories) || []).forEach(c => { bs[c.categoryName] = c.score; });

    const k = 0.3;
    this.sy = this.sy === null ? yawRaw : this.sy + (yawRaw - this.sy) * k;
    this.sp = this.sp === null ? pitchRaw : this.sp + (pitchRaw - this.sp) * k;

    const mouthW0 = Math.max(0.0001, Math.hypot(lm[61].x - lm[291].x, lm[61].y - lm[291].y));
    const ratio = Math.hypot(lm[13].x - lm[14].x, lm[13].y - lm[14].y) / mouthW0;
    this.sr = this.sr === undefined ? ratio : this.sr + (ratio - this.sr) * 0.4;
    if (!this.base) {
      this.samples.push([this.sy, this.sp]);
      this.mrest = this.mrest === undefined ? this.sr : Math.min(this.mrest * 0.9 + this.sr * 0.1, Math.max(this.mrest, this.sr));
      if (this.samples.length > 20) this.samples.shift();
      const w = this.samples.slice(-15);
      if (w.length >= 15) {
        const ys = w.map(x => x[0]), ps = w.map(x => x[1]);
        const still = Math.max(...ys) - Math.min(...ys) < 0.05 && Math.max(...ps) - Math.min(...ps) < 0.05;
        if (still) {
          const med = a => a.slice().sort((x, y) => x - y)[a.length >> 1];
          this.base = { yaw: med(ys), pitch: med(ps) };
          this.pend = null;
          this.status({ text: '준비 완료' });
        } else this.status({ text: '정면을 보고 가만히 있어 주세요' });
      }
      return;
    }

    const sens = this.p.sens || 1;
    const dy = (this.sy - this.base.yaw) * (this.p.mirror ? -1 : 1);
    const dp = (this.sp - this.base.pitch) * (this.p.flipV ? -1 : 1);
    const th = 0.1 / sens, tv = 0.045 / sens;
    const thOut = th * 0.5, tvOut = tv * 0.5;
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
    const key = (h || '') + '|' + (vv || '');
    const cur = (this.h || '') + '|' + (this.v || '');
    if (key !== cur) {
      if (!this.pend || this.pend.key !== key) this.pend = { key, at: now };
      if (now - this.pend.at >= (h || vv ? 150 : 60)) {
        if (h !== this.h) { if (this.h) this.send('up', this.h); if (h) this.send('down', h); this.h = h; }
        if (vv !== this.v) { if (this.v) this.send('up', this.v); if (vv) this.send('down', vv); this.v = vv; }
        this.pend = null;
      }
    } else this.pend = null;

    const adapt = this.adaptFn ? this.adaptFn() : false;
    if (!this.h && !this.v) {
      this.activeAt = 0;
      if (Math.abs(dy) < th && Math.abs(dp) < tv) {
        const r = adapt ? 0.02 : 0.01;
        this.base.yaw += (this.sy - this.base.yaw) * r;
        this.base.pitch += (this.sp - this.base.pitch) * r;
      }
    } else {
      if (!this.activeAt) this.activeAt = now;
      if (adapt && now - this.activeAt > 5000) {
        this.base = { yaw: this.sy, pitch: this.sp };
        this.release();
        this.activeAt = 0;
      }
    }
    h = this.h; vv = this.v;

    let act = '';
    let hold = 0;
    const rest = this.mrest || 0;
    const openBy = Math.max((bs.jawOpen || 0) / 0.4, (this.sr - rest) / 0.35);
    if (this.p.mouth) {
      if (!this.mouthOpen && openBy >= 1) {
        if (!this.mOpenAt) this.mOpenAt = now;
        if (now - this.mOpenAt >= 130 && now - this.lastAct > 450) {
          this.mouthOpen = true;
          this.lastAct = now;
          this.send('tap', ' ');
          act = '입';
        }
      } else if (!this.mouthOpen) this.mOpenAt = 0;
      if (this.mouthOpen && openBy < 0.45) { this.mouthOpen = false; this.mOpenAt = 0; }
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
      } else if (this.eyesClosed && !this.eyeHeld && !this.p.mouth) {
        const e = Math.min(1, (now - this.eyesAt) / 1300);
        if (e > 0.25) hold = Math.max(hold, e);
        if (e >= 1) { this.eyeHeld = true; hold = 0; this.send('menu'); act = 'MENU'; }
      }
    }
    this.status({ text: [h && ARROW[h], vv && ARROW[vv], act].filter(Boolean).join(' ') || '·', hold, px: -dy / th, py: dp / tv });
  }
}