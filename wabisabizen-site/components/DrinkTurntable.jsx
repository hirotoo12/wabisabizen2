"use client";
// Blender Cyclesで焼いた回転連番(透過WebP)を、スクロールに合わせてコマ送りする。ドリンク・フード共用。
// 画像は public/drinks/<slug>/0000.webp ... と0埋め連番で置く。
//
// 単独で置く場合(縦長セクション + sticky):
//   <DrinkTurntable name="メロンソーダ" en="Melon Soda" note="…" base="/drinks/melon-soda" count={36} />
// フライスルーの卓上に重ねる場合は、進行を配る drive と、何品目かの index を足す(Flythrough.jsx)。

import { useEffect, useRef } from "react";
import css from "./DrinkTurntable.module.css";

const ease = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export default function DrinkTurntable({ name, lines, en, note, base, count = 36, ext = "webp", height = "200vh", drive, index = 0 }) {
  const root = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const el = root.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    let frames = null;
    let progress = 0;
    let drawn = null;

    const draw = () => {
      if (!frames) return;
      // 目的のコマが未着なら、いちばん近い読み込み済みのコマで埋める(空白を出さない)
      const want = Math.floor(progress * count) % count;
      let img = null;
      for (let d = 0; d <= count / 2 && !img; d++) {
        img = [frames[(want + d) % count], frames[(want - d + count) % count]].find((f) => f.complete && f.naturalWidth) ?? null;
      }
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.round(canvas.clientWidth * dpr);
      const h = Math.round(canvas.clientHeight * dpr);
      if (!img || !w || !h) return;
      if (drawn === img && canvas.width === w && canvas.height === h) return;
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      ctx.clearRect(0, 0, w, h);
      const s = Math.min(w / img.naturalWidth, h / img.naturalHeight);
      const dw = img.naturalWidth * s;
      const dh = img.naturalHeight * s;
      ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
      drawn = img;
      el.dataset.ready = "true";
    };
    // 近づいたら読み始める。粗く一周ぶんを先に、残りを後から
    const load = () => {
      if (frames) return;
      frames = Array.from({ length: count }, () => new Image());
      const order = [0, 1, 2, 3].flatMap((k) => frames.map((_, i) => i).filter((i) => i % 4 === [0, 2, 1, 3][k]));
      order.forEach((i, n) => {
        const f = frames[i];
        f.decoding = "async";
        f.fetchPriority = n < count / 4 ? "high" : "low";
        f.onload = draw;
        f.src = `${base}/${String(i).padStart(4, "0")}.${ext}`;
      });
    };
    const unload = () => { if (frames) { frames.forEach((f) => { f.onload = null; f.src = ""; }); frames = null; drawn = null; } };

    let raf = 0;
    let stop;
    if (drive) {
      // t は「何品目のどこか」。この品の持ち分は index 〜 index+1
      stop = drive.on((t) => {
        const p = t - index;
        // 2品先まで用意し、通り過ぎた品は手放す(スマホのメモリを使いすぎない)
        if (p > -2.2 && p < 1.5) load(); else if (p < -3 || p > 2.2) unload();
        const on = ease(0, 0.14, p) * (1 - ease(0.86, 1, p));
        el.style.visibility = on > 0 ? "visible" : "hidden";
        el.style.setProperty("--on", on.toFixed(3));
        if (on > 0) { progress = Math.min(0.9999, Math.max(0, p)); draw(); }
      });
    } else {
      const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) load(); }, { rootMargin: "150% 0px" });
      near.observe(el);
      const onScroll = () => {
        const r = el.getBoundingClientRect();
        progress = Math.min(0.9999, Math.max(0, -r.top / Math.max(1, r.height - window.innerHeight)));
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(draw);
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      onScroll();
      stop = () => { near.disconnect(); window.removeEventListener("scroll", onScroll); cancelAnimationFrame(raf); };
    }
    const size = new ResizeObserver(draw);
    size.observe(canvas);
    return () => { stop(); size.disconnect(); unload(); };
  }, [base, count, ext, drive, index]);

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
