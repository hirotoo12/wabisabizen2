"use client";
// Blender Cyclesで焼いた回転連番(透過WebP)を、スクロールに合わせてコマ送りする。ドリンク・フード共用。
// 画像は public/drinks/<slug>/0000.webp ... と0埋め連番で置く。
//
// 単独で置く場合(縦長セクション + sticky):
//   <DrinkTurntable name="メロンソーダ" en="Melon Soda" note="…" base="/drinks/melon-soda" count={36} />
// フライスルーの卓上に重ねる場合は、進行を配る drive と、何品目かの index、1品が何画面ぶんかの span を足す(Flythrough.jsx)。
//
// 読み込み: 上下どちらからでも LOAD 画面手前で読み、KEEP 画面より離れたら手放す。
// 手放すのは細かいコマだけで、粗い一周(STEP コマおき)は残す。戻ったときに必ず何かが描け、回転も止まらない。

import { useEffect, useRef } from "react";
import css from "./DrinkTurntable.module.css";

const ease = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

const LOAD = 1;
const KEEP = 1.5;
const STEP = 4;

// 全品共通の順番待ち。どの品でも粗い一周が先、同じ段階なら近い品が先。一度に流すのは LANES 本まで
const LANES = 10;
const queue = [];
let busy = 0;
function pump() {
  while (busy < LANES && queue.length) {
    let best = 0;
    for (let i = 1; i < queue.length; i++) if (queue[i].rank() < queue[best].rank()) best = i;
    const [job] = queue.splice(best, 1);
    if (!job.alive()) continue;
    busy++;
    job.run().finally(() => { busy--; pump(); });
  }
}

export default function DrinkTurntable({ name, lines, en, note, base, count = 36, ext = "webp", height = "200vh", drive, index = 0, span = 1, small = false }) {
  const root = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const el = root.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const frames = Array(count).fill(null);
    const coarse = (i) => i % STEP === 0;
    // 最初の1コマ(ポスター) → 粗い一周 → 間を埋める
    const order = [0, 2, 1, 3].map((k) => frames.map((_, i) => i).filter((i) => i % STEP === k));
    let dir = null;
    let away = 0; // 見える区間から何画面離れているか
    let loaded = false;
    let run = 0;
    let progress = 0;
    let drawn = null;

    const draw = () => {
      // 目的のコマが未着なら、いちばん近い読み込み済みのコマで埋める(空白を出さない)
      const want = Math.floor(progress * count) % count;
      let img = null;
      for (let d = 0; d <= count / 2 && !img; d++) {
        img = [frames[(want + d) % count], frames[(want - d + count) % count]].find((f) => f?.ok) ?? null;
      }
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.round(canvas.clientWidth * dpr);
      const h = Math.round(canvas.clientHeight * dpr);
      if (!img || !w || !h) return false;
      if (drawn === img && canvas.width === w && canvas.height === h) return true;
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      ctx.clearRect(0, 0, w, h);
      const s = Math.min(w / img.naturalWidth, h / img.naturalHeight);
      const dw = img.naturalWidth * s;
      const dh = img.naturalHeight * s;
      ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
      drawn = img;
      el.dataset.ready = "true";
      return true;
    };
    const fetchFrame = (i) => new Promise((done) => {
      const f = (frames[i] = new Image());
      f.decoding = "async";
      // 展開まで済んだコマから順に使う。全部そろうのは待たない
      f.onload = () => f.decode().catch(() => {}).then(() => { if (frames[i] === f) { f.ok = true; draw(); } done(); });
      f.onerror = () => { if (frames[i] === f) { frames[i] = null; loaded = false; } done(); }; // 次に近づいたとき読み直す
      f.cancel = done;
      f.src = `${dir}/${String(i).padStart(4, "0")}.${ext}`;
    });
    const load = () => {
      if (loaded) return;
      loaded = true;
      // 半分以下の重さの版(public/drinks/<slug>/s/)で足りる画面では、そちらを使う
      dir ??= small && (matchMedia("(max-width: 700px)").matches || canvas.clientHeight * Math.min(2, devicePixelRatio) <= 840) ? `${base}/s` : base;
      const turn = ++run;
      order.forEach((step, k) => step.forEach((i) => {
        if (!frames[i]) queue.push({ rank: () => Math.min(k, 1) * 100 + away * 10 + k, alive: () => turn === run && loaded && !frames[i], run: () => fetchFrame(i) });
      }));
      pump();
    };
    const drop = (all) => {
      loaded = false;
      run++;
      frames.forEach((f, i) => {
        if (!f || (!all && coarse(i))) return;
        f.onload = f.onerror = null;
        if (!f.ok) { f.src = ""; f.cancel(); }
        frames[i] = null;
      });
    };

    let raf = 0;
    let stop;
    if (drive) {
      // t は「何品目のどこか」。この品の持ち分は index 〜 index+1
      stop = drive.on((t) => {
        const p = t - index;
        away = Math.max(-p, p - 1, 0) * span;
        // 1品目だけは、店内が映ったあと入口にいるうちに読んでおく
        if (away < LOAD || (index === 0 && p < 0)) load(); else if (away > KEEP && loaded) drop();
        const on = ease(0, 0.14, p) * (1 - ease(0.86, 1, p));
        el.style.visibility = on > 0 ? "visible" : "hidden";
        el.style.setProperty("--on", on.toFixed(3));
        if (on > 0) { progress = Math.min(0.9999, Math.max(0, p)); draw(); }
      });
    } else {
      const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) load(); }, { rootMargin: `${LOAD * 100}% 0px` });
      const far = new IntersectionObserver(([e]) => { if (!e.isIntersecting && loaded) drop(); }, { rootMargin: `${KEEP * 100}% 0px` });
      near.observe(el);
      far.observe(el);
      const onScroll = () => {
        const r = el.getBoundingClientRect();
        progress = Math.min(0.9999, Math.max(0, -r.top / Math.max(1, r.height - window.innerHeight)));
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(draw);
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      onScroll();
      stop = () => { near.disconnect(); far.disconnect(); window.removeEventListener("scroll", onScroll); cancelAnimationFrame(raf); };
    }
    const size = new ResizeObserver(draw);
    size.observe(canvas);
    return () => { stop(); size.disconnect(); drop(true); };
  }, [base, count, ext, drive, index, span, small]);

  const body = (
    <>
      <canvas ref={canvasRef} className={css.canvas} role="img" aria-label={name} />
      <div className={css.copy}>
        <h2>{(lines ?? [name]).map((x) => <span key={x}>{x}</span>)}</h2>
        {en && <p className={css.en} lang="en">{en}</p>}
        {note && <p className={css.note}>{note}</p>}
      </div>
    </>
  );
  if (drive) return <article ref={root} className={css.placed}>{body}</article>;
  return <section ref={root} className={css.section} style={{ height }}><div className={css.sticky}>{body}</div></section>;
}
