import { FaceLandmarker, FilesetResolver } from 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs';

const WASM = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm';
const MODEL = 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';
const ARROW = { ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓' };
let landmarker = null;

export class FaceControl {
  constructor(send, status) {
    this.send = send;
    this.status = status;
    this.on = false;
  }

  async start(video, profile) {
    this.p = profile;
    this.video = video;
    this.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 320 }, height: { ideal: 240 } }, audio: false });
    video.srcObject = this.stream;
    await video.play();
    this.status({ text: 'AI 모델 불러오는 중…' });
    if (!landmarker) {
      const fs = await FilesetResolver.forVisionTasks(WASM);
      landmarker = await FaceLandmarker.createFromOptions(fs, {
        baseOptions: { modelAssetPath: MODEL, delegate: 'GPU' },
        runningMode: 'VIDEO',
        numFaces: 1,
        outputFaceBlendshapes: true
      });
    }
    this.on = true;
    this.lastT = -1;
    this.recalibrate();
    this.loop();
  }

  recalibrate() {
    this.base = null;
    this.samples = [];
    this.h = null;
    this.v = null;
    this.mouthOpen = false;
    this.eyesClosed = false;
    this.blinks = [];
    this.lastAct = 0;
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
    const r = landmarker.detectForVideo(v, performance.now());
    const lm = r.faceLandmarks && r.faceLandmarks[0];
    if (!lm) {
      this.release();
      this.status({ text: '얼굴이 안 보여요' });
      return;
    }
    const nose = lm[1], L = lm[234], R = lm[454], T = lm[10], B = lm[152];
    const yaw = (nose.x - (L.x + R.x) / 2) / Math.max(0.0001, Math.abs(R.x - L.x));
    const pitch = (nose.y - (T.y + B.y) / 2) / Math.max(0.0001, Math.abs(B.y - T.y));
    const bs = {};
    ((r.faceBlendshapes && r.faceBlendshapes[0] && r.faceBlendshapes[0].categories) || []).forEach(c => { bs[c.categoryName] = c.score; });

    if (!this.base) {
      this.samples.push([yaw, pitch]);
      if (this.samples.length >= 25) {
        const s = this.samples.reduce((a, x) => [a[0] + x[0], a[1] + x[1]], [0, 0]);
        this.base = { yaw: s[0] / 25, pitch: s[1] / 25 };
        this.status({ text: '준비 완료' });
      }
      return;
    }

    const sens = this.p.sens || 1;
    const dy = (yaw - this.base.yaw) * (this.p.mirror ? -1 : 1);
    const dp = (pitch - this.base.pitch) * (this.p.flipV ? -1 : 1);
    const th = 0.09 / sens;
    const tv = 0.05 / sens;
    let h = null, vv = null;
    if (this.p.head) {
      if (dy > th) h = 'ArrowLeft'; else if (dy < -th) h = 'ArrowRight';
      if (dp < -tv) vv = 'ArrowUp'; else if (dp > tv) vv = 'ArrowDown';
    }
    if (h !== this.h) { if (this.h) this.send('up', this.h); if (h) this.send('down', h); this.h = h; }
    if (vv !== this.v) { if (this.v) this.send('up', this.v); if (vv) this.send('down', vv); this.v = vv; }

    const now = performance.now();
    let act = '';
    let hold = 0;
    const jaw = bs.jawOpen || 0;
    if (this.p.mouth) {
      if (!this.mouthOpen && jaw > 0.45 && now - this.lastAct > 350) {
        this.mouthOpen = true;
        this.mouthAt = now;
        this.held = false;
        this.lastAct = now;
        this.send('tap', ' ');
        act = '입';
      } else if (this.mouthOpen && jaw < 0.15) {
        this.mouthOpen = false;
      } else if (this.mouthOpen && !this.held) {
        hold = Math.min(1, (now - this.mouthAt) / 1000);
        if (hold >= 1) { this.held = true; hold = 0; this.send('menu'); act = 'MENU'; }
      }
    }
    const blink = Math.min(bs.eyeBlinkLeft || 0, bs.eyeBlinkRight || 0);
    if (this.p.blink) {
      if (!this.eyesClosed && blink > 0.6) {
        this.eyesClosed = true;
        this.eyesAt = now;
        this.eyeHeld = false;
        this.blinks = this.blinks.filter(t => now - t < 700);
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