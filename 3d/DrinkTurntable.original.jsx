"use client";
// スクロールでコマ送りする実写級ドリンク（Blender Cyclesで焼いた回転連番を再生）。
// 1ドリンク = 縦長セクション + sticky canvas。スクロール進捗でフレームを選ぶ。
// 旧 Drink3D.jsx（リアルタイム手続き生成＝安っぽい）の置き換え。
//
// 使い方:
//   <DrinkTurntable
//     name="メロンソーダ" en="Melon Soda"
//     note="アイスとチェリー、純喫茶の記憶。"
//     base="/drinks/melon-soda" count={36} />
//
// 画像は public/drinks/<slug>/0000.webp ... と0埋め連番で置く。

import { useEffect, useRef, useState } from "react";

export default function DrinkTurntable({
  name,
  en,
  note,
  base,
  count = 36,
  ext = "webp",
  height = "200vh", // セクション高。長いほどゆっくり回る
}) {
  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const frames = useRef([]);
  const loaded = useRef(0);
  const progress = useRef(0);
  const current = useRef(-1);
  const [ready, setReady] = useState(false);

  // プリロード
  useEffect(() => {
    let alive = true;
    const imgs = [];
    for (let i = 0; i < count; i++) {
      const img = new Image();
      img.src = `${base}/${String(i).padStart(4, "0")}.${ext}`;
      img.onload = () => {
        if (!alive) return;
        loaded.current += 1;
        if (!ready && loaded.current >= Math.min(6, count)) setReady(true);
        if (loaded.current === count) draw(true);
      };
      imgs.push(img);
    }
    frames.current = imgs;
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [base, count, ext]);

  const draw = (force = false) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const idx = Math.min(
      count - 1,
      Math.max(0, Math.round(progress.current * (count - 1)))
    );
    if (!force && idx === current.current) return;
    const img = frames.current[idx];
    if (!img || !img.complete || img.naturalWidth === 0) return;
    current.current = idx;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
      canvas.width = w * dpr;
      canvas.height = h * dpr;
    }
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const s = Math.min(
      (w * dpr) / img.naturalWidth,
      (h * dpr) / img.naturalHeight
    );
    const dw = img.naturalWidth * s;
    const dh = img.naturalHeight * s;
    ctx.drawImage(img, (canvas.width - dw) / 2, (canvas.height - dh) / 2, dw, dh);
  };

  // スクロール→進捗→フレーム
  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      const p = total > 0 ? -rect.top / total : 0;
      progress.current = Math.min(1, Math.max(0, p));
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => draw());
    };
    const onResize = () => draw(true);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    onScroll();
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      cancelAnimationFrame(raf);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <section ref={sectionRef} style={{ height, position: "relative" }}>
      <div
        style={{
          position: "sticky",
          top: 0,
          height: "100vh",
          display: "grid",
          placeItems: "center",
          overflow: "hidden",
        }}
      >
        <canvas
          ref={canvasRef}
          style={{
            width: "min(78vw, 560px)",
            height: "80vh",
            display: "block",
            opacity: ready ? 1 : 0,
            transition: "opacity .6s ease",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: "max(6vw, 24px)",
            bottom: "12vh",
            maxWidth: 420,
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              fontSize: "clamp(28px,5vw,52px)",
              fontWeight: 700,
              letterSpacing: ".02em",
              lineHeight: 1.1,
            }}
          >
            {name}
          </div>
          {en && (
            <div
              style={{
                fontSize: "clamp(12px,1.6vw,15px)",
                letterSpacing: ".28em",
                opacity: 0.7,
                marginTop: 8,
                textTransform: "uppercase",
              }}
            >
              {en}
            </div>
          )}
          {note && (
            <p
              style={{
                fontSize: "clamp(13px,1.8vw,16px)",
                lineHeight: 1.9,
                opacity: 0.82,
                marginTop: 16,
              }}
            >
              {note}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
