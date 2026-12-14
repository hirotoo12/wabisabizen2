"use client";
// 侘び寂び禅 3D Flythrough — /public/scene.glb を読み、スクロールで看板→入店→前室→受付→ドリンク紹介→窓際→奥座敷→夜へ。
// 照明はBlender(Cycles)で焼いた光を使う: /public/3d/light-{room,furn,ext}-{day,night}.webp を昼→夜で混ぜる。
// 外部CDNは使わない(Dracoデコーダ=/public/draco、環境反射=/public/3d/env.hdr)。
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { useGLTF, useTexture } from "@react-three/drei";
import { HDRLoader } from "three/examples/jsm/loaders/HDRLoader.js";
import * as THREE from "three";
import DrinkTurntable from "./DrinkTurntable";
import css from "./Flythrough.module.css";

// 1 = 1m。原点は入口の中央、+Z が通り側、-Z が奥、+X が窓際席。
const CUTS = [
  { o: 0.0, pos: [-1.5, 1.42, 5.3], look: [-0.75, 1.72, 0] }, // 外観
  { o: 0.072, pos: [0.15, 1.4, 2.35], look: [-1.95, 1.0, 0.5] }, // 看板と入口
  { o: 0.136, pos: [-0.05, 1.42, 0.95], look: [0.9, 1.3, -2.2] }, // 引き戸をくぐる
  { o: 0.204, pos: [-0.1, 1.42, -0.3], look: [1.9, 1.2, -2.4] }, // 前室
  { o: 0.246, pos: [1.05, 1.48, -1.3], look: [2.9, 1.0, -1.0] },
  { o: 0.272, pos: [2.0, 1.5, -1.8], look: [1.3, 1.1, 0.8] },
  { o: 0.306, pos: [2.25, 1.48, -1.85], look: [-1.2, 1.0, -0.5] }, // 受付カウンター
  { o: 0.349, pos: [2.0, 1.041, -0.68], look: [1.46, 0.824, -0.52] }, // 卓上のドリンクとフード
  { o: 0.691, pos: [2.0, 1.041, -0.68], look: [1.46, 0.824, -0.52] },
  { o: 0.72, pos: [1.95, 1.3, -1.2], look: [2.3, 1.1, -3.5] },
  { o: 0.755, pos: [1.45, 1.5, -1.75], look: [3.0, 0.72, -0.95] }, // 窓際席
  { o: 0.858, pos: [0.5, 1.58, -2.6], look: [1.9, 1.15, -5.2] }, // 奥座敷
  { o: 1.0, pos: [0.35, 1.62, -5.0], look: [2.1, 1.22, -1.4] },
];
const PAGES = 16;
const SHOW = [0.34, 0.7]; // 卓上で9品と締めの一文を見せる区間
// 連番を撮ったカメラ(3d/items の cam)と同じ位置・向き・画角。ここを変えたら連番も撮り直す
const SHOT = { pos: new THREE.Vector3(2.0, 1.041, -0.68), aim: new THREE.Vector3(1.46, 0.824, -0.52), size: 0.325 };
const SHOT_TAN = SHOT.size / 2 / SHOT.pos.distanceTo(SHOT.aim);
const ITEMS = [
  // --- ドリンク ---
  { name: "メロンソーダ", en: "Melon Soda", note: "アイスとチェリー、純喫茶の記憶。", slug: "melon-soda" },
  { name: "コーラフロート", en: "Cola Float", note: "コーラにアイスと金箔、贅沢フロート。", slug: "cola-float" },
  { name: "日本海喫茶ゼリー", en: "Nihonkai Kissa Jelly", note: "透きとおる青に、ナタデココが浮かぶ。", slug: "nihonkai-jelly" },
  { name: "金箔抹茶ミルク", en: "Gold Leaf Matcha Milk", note: "二層の抹茶に、金沢金箔をあしらって。", slug: "gold-matcha-milk" },
  { name: "ストロベリー抹茶クラウド", lines: ["ストロベリー", "抹茶クラウド"], en: "Strawberry Matcha Cloud", note: "抹茶の香りと甘酸っぱいいちご、ふんわり和のくも。", slug: "strawberry-matcha" },
  // --- フード ---
  { name: "コーヒーゼリー", en: "Coffee Jelly", note: "ぷるんと香る、大人の喫茶。", slug: "coffee-jelly" },
  { name: "昭和プリン", en: "Showa Pudding", note: "硬めで懐かしい、純喫茶のプリン。", slug: "showa-pudding" },
  { name: "わらび餅ラテ", en: "Warabimochi Latte", note: "もちっと、きなこと黒蜜で和に。", slug: "warabimochi-latte" },
  { name: "団子セット", en: "Dango Set", note: "香ばしい二本、ほっとする甘さ。", slug: "dango" },
];
const SLOTS = ITEMS.length + 1; // 9品 + 締めの一文
// 3D側の進行を、ReactのstateをとおさずDOM側へ配る(再描画するとスクロールが巻き戻るため)
const drive = { subs: new Set(), on(f) { this.subs.add(f); return () => this.subs.delete(f); }, emit(t) { this.subs.forEach((f) => f(t)); } };
const SPAN = ((SHOW[1] - SHOW[0]) / SLOTS) * (PAGES - 1); // 1品ぶんのスクロールが何画面か
// 店内が最初に映ったことを、読み込み表示へ伝える(これもCanvasを再描画させない)
const boot = { done: false, subs: new Set(), finish() { this.done = true; this.subs.forEach((f) => f()); } };
const ATLAS = ["room", "furn", "ext"];
const DAY_URLS = ATLAS.map((a) => `/3d/light-${a}-day.webp`);
const NIGHT_URLS = ATLAS.map((a) => `/3d/light-${a}-night.webp`); // 夜まで使わないので、店内が映ってから読む
const DAY_SCALE = 4; // 焼き込み時の符号化倍率(3d/bake_light.py と揃える)
const NIGHT_SCALE = 1.5;
const SKY_DAY = new THREE.Color("#d9cfbd");
const SKY_NIGHT = new THREE.Color("#05070c");

const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const nightAt = (off) => smooth(0.747, 0.866, off);
const night = { value: 0 }; // 全マテリアル共通のuniform

// BlenderのAgX「Medium High Contrast」に寄せる
if (!THREE.ShaderChunk.tonemapping_pars_fragment.includes("/*zen*/")) {
  THREE.ShaderChunk.tonemapping_pars_fragment = THREE.ShaderChunk.tonemapping_pars_fragment.replace(
    "color = AgXOutsetMatrix * color;",
    "/*zen*/ { float l = dot( color, vec3( 0.2126, 0.7152, 0.0722 ) ); color = max( vec3( 0.0 ), l + 1.12 * ( color - l ) ); color = pow( color, vec3( 1.22 ) ) * 1.06; }\n color = AgXOutsetMatrix * color;"
  );
}

const MAPS = THREE.ShaderChunk.lights_fragment_maps
  .replace("iblIrradiance += getIBLIrradiance( geometryNormal );", "")
  .replace(
    "vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );",
    `vec4 lightMapTexel = mix( texture2D( lightMap, vLightMapUv ), texture2D( uNightMap, vLightMapUv ) * ${(NIGHT_SCALE / DAY_SCALE).toFixed(4)}, uNight );`
  );

// 和紙: 芯が明るく縁へ落ちる、灯りの透け方
function glowPaper(m) {
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace("#include <emissivemap_fragment>",
      "#include <emissivemap_fragment>\n float zf = clamp( dot( normalize( normal ), normalize( vViewPosition ) ), 0.0, 1.0 ); totalEmissiveRadiance *= mix( vec3( 0.42, 0.30, 0.20 ), vec3( 1.75, 1.75, 1.95 ), pow( zf, 1.25 ) );");
  };
  m.customProgramCacheKey = () => "zen-paper";
}

const lightMap = (t) => { t.flipY = false; t.channel = 1; t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; };

function bakeInto(scene, maps, nightMaps) {
  const done = new Set();
  scene.traverse((o) => {
    if (!o.isMesh) return;
    const i = ATLAS.findIndex((a) => o.name.startsWith(a + "_"));
    if (i >= 0 && o.geometry.attributes.uv1) {
      const m = (o.material = o.material.clone());
      m.lightMap = maps[i];
      m.lightMapIntensity = DAY_SCALE * Math.PI;
      m.onBeforeCompile = (s) => {
        s.uniforms.uNight = night;
        s.uniforms.uNightMap = nightMaps[i];
        s.fragmentShader = "uniform float uNight;\nuniform sampler2D uNightMap;\n" + s.fragmentShader.replace("#include <lights_fragment_maps>", MAPS);
      };
      m.customProgramCacheKey = () => "zen-bake";
      if (m.map) m.map.anisotropy = 8;
      if (o.name.includes("cane")) { m.transparent = false; m.depthWrite = true; m.alphaTest = 0.2; }
      if (o.name.includes("sign_stand")) { m.emissive.set("#ffffff"); m.emissiveMap = m.map; m.emissiveIntensity = 0.42; } // 内照式の立て看板
      done.add(m);
    } else if (o.name.includes("washi")) {
      o.material = o.material.clone();
      glowPaper(o.material);
      done.add(o.material);
    } else if (o.material.transparent) {
      o.material.depthWrite = false;
      o.renderOrder = 2;
    }
  });
  return () => done.forEach((m) => m.dispose());
}

function Model() {
  const { scene } = useGLTF("/scene.glb", "/draco/");
  const maps = useTexture(DAY_URLS);
  const env = useLoader(HDRLoader, "/3d/env.hdr");
  const gl = useThree((s) => s.gl);
  const root = useThree((s) => s.scene);
  const model = useMemo(() => scene.clone(), [scene]);
  // 夜の光が届くまでは昼の光で代用する
  const nightMaps = useMemo(() => maps.map((t) => ({ value: t })), [maps]);
  useMemo(() => {
    maps.forEach(lightMap);
    bakeInto(model, maps, nightMaps);
  }, [model, maps, nightMaps]);
  const shown = useRef(0);
  useFrame(() => {
    if (++shown.current !== 3) return; // 数コマ描き終えてから幕を上げる
    boot.finish();
    NIGHT_URLS.forEach(async (url, i) => {
      const t = await new THREE.TextureLoader().loadAsync(url).catch(() => null);
      if (!t) return;
      await t.image.decode().catch(() => {});
      gl.initTexture(lightMap(t));
      nightMaps[i].value = t;
    });
  });
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    env.mapping = THREE.EquirectangularReflectionMapping;
    const rt = pmrem.fromEquirectangular(env);
    root.environment = rt.texture;
    return () => { root.environment = null; rt.dispose(); pmrem.dispose(); };
  }, [env, gl, root]);
  // 名前に light を含むもの(提灯・電球・ろうそく)は、夜に合わせて発光を変える
  const lamps = useMemo(() => {
    const l = new Map();
    model.traverse((o) => { if (o.isMesh && /light|emis/i.test(o.name)) l.set(o.material, [o.material.emissiveIntensity, /bulb/.test(o.name) ? 0.55 : /candle/.test(o.name) ? 1 : 1.1, /candle/.test(o.name) ? 0.25 : 1]); });
    return l;
  }, [model]);
  useFrame(() => { lamps.forEach(([base, n, d], m) => { m.emissiveIntensity = base * (d + (n - d) * night.value); }); });
  return <primitive object={model} />;
}

// ページのスクロールをカメラに変える。stageは画面に貼り付く枠、trackはその親の長い区間
function Rig({ stage, overlay, story, calm }) {
  const { camera, gl, scene, size, setFrameloop, invalidate } = useThree();
  const eased = useRef(null);
  // 下の案内を読んでいる間は描画を止める
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { setFrameloop(e.isIntersecting ? "always" : "never"); if (e.isIntersecting) invalidate(); });
    io.observe(stage.current);
    return () => io.disconnect();
  }, [stage, setFrameloop, invalidate]);
  const path = useMemo(() => {
    const c = (k) => new THREE.CatmullRomCurve3(CUTS.map((x) => new THREE.Vector3(...x[k])), false, "centripetal");
    return { pos: c("pos"), look: c("look") };
  }, []);
  const v = useMemo(() => ({ p: new THREE.Vector3(), l: new THREE.Vector3(), bg: new THREE.Color() }), []);
  useFrame((_, dt) => {
    const track = stage.current.parentElement;
    const to = Math.min(1, Math.max(0, -track.getBoundingClientRect().top / Math.max(1, track.offsetHeight - stage.current.offsetHeight)));
    const jump = eased.current === null || Math.abs(to - eased.current) > 0.25; // ページ内リンクで飛んだとき
    const off = (eased.current = calm || jump ? to : THREE.MathUtils.damp(eased.current, to, 9, Math.min(dt, 0.1)));
    const svh = story.current.offsetHeight; // アドレスバーが出ているときに見えている高さ
    story.current.style.transform = `translate3d(0, ${(-off * (PAGES - 1) * svh).toFixed(1)}px, 0)`;
    let i = 0;
    while (i < CUTS.length - 2 && off > CUTS[i + 1].o) i++;
    const u = (i + (off - CUTS[i].o) / (CUTS[i + 1].o - CUTS[i].o)) / (CUTS.length - 1);
    const show = smooth(0.322, SHOW[0] + 0.004, off) * (1 - smooth(SHOW[1] - 0.004, 0.718, off));
    const tall = smooth(1.15, 0.8, size.width / size.height);
    path.pos.getPoint(u, v.p).lerp(SHOT.pos, show);
    path.look.getPoint(u, v.l).lerp(SHOT.aim, show);
    camera.position.copy(v.p);
    camera.lookAt(v.l);
    // 縦画面でも左右が狭くなりすぎないよう画角を補う
    const aspect = size.width / size.height;
    const h = Math.tan(THREE.MathUtils.degToRad(25 + 4 * smooth(0.136, 0.221, off)));
    const wide = Math.max(h, Math.min(h * 1.4, (h * 0.82) / aspect));
    // 縦画面では品名と説明のぶん(約262px)を下に残す
    const room = size.height / Math.max(240, svh - 262);
    const table = THREE.MathUtils.lerp(SHOT_TAN * 1.02, SHOT_TAN * Math.max(1.36, 0.8 / aspect, room), tall);
    const k = THREE.MathUtils.lerp(wide, table, show);
    camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(k));
    // 品を右(縦画面では上)へ寄せる。向きではなく画面をずらすので、連番との遠近が狂わない
    const sx = show * (1 - tall) * 0.19;
    const sy = show * tall * (0.17 + 0.015 * smooth(760, 660, size.height));
    if (show > 0) camera.setViewOffset(size.width, size.height, -sx * size.width, sy * size.height, size.width, size.height);
    else camera.clearViewOffset();
    camera.updateProjectionMatrix();

    const el = overlay.current;
    if (el) {
      const t = ((off - SHOW[0]) / (SHOW[1] - SHOW[0])) * SLOTS;
      el.style.setProperty("--show", show.toFixed(3));
      el.style.setProperty("--ih", `${((SHOT_TAN / k) * size.height).toFixed(1)}px`);
      el.style.setProperty("--ix", `${((0.5 + sx) * size.width).toFixed(1)}px`);
      el.style.setProperty("--iy", `${((0.5 - sy) * size.height).toFixed(1)}px`);
      el.dataset.item = t >= 0 && t < ITEMS.length ? Math.floor(t) : -1;
      drive.emit(t);
    }
    const n = (night.value = nightAt(off));
    scene.environmentIntensity = 0.8 * (1 - n) + 0.14 * n;
    gl.toneMappingExposure = 2 ** (0.55 * (1 - n) + 0.45 * n);
    gl.setClearColor(v.bg.lerpColors(SKY_DAY, SKY_NIGHT, n), 1);
  });
  return null;
}

// 卓上の9品と締めの一文(料金は載せない)。Canvasの外に描くので、読み上げや選択も通常の文字と同じ
function Showcase() {
  const marks = useRef(null);
  const more = useRef(null);
  useEffect(() => drive.on((t) => {
    const p = t - ITEMS.length; // 9品のあとの締め
    const on = smooth(0, 0.2, p) * (1 - smooth(0.86, 1, p));
    more.current.style.visibility = on > 0 ? "visible" : "hidden";
    more.current.style.opacity = on.toFixed(3);
    if (marks.current) [...marks.current.children].forEach((m, i) => { m.dataset.on = i === Math.floor(t); });
  }), []);
  return (
    <>
      <div className={css.depth} />
      <div className={css.shade} />
      {ITEMS.map((d, i) => (
        <DrinkTurntable key={d.slug} name={d.name} lines={d.lines} en={d.en} note={d.note}
          base={`/drinks/${d.slug}`} count={36} drive={drive} index={i} span={SPAN} small />
      ))}
      <div className={css.marks} ref={marks} aria-hidden="true">{ITEMS.map((d, i) => <i key={d.slug} data-food={i === 5} />)}</div>
      <section className={css.more} ref={more}>
        <h2><span>この他にも、</span><span>季節のドリンクやフードを</span><span>多数ご用意しています。</span></h2>
        <p lang="en">AND MANY MORE</p>
      </section>
    </>
  );
}

// offset o のときに画面へぴったり収まる位置
const at = (o) => ({ top: `${o * (PAGES - 1) * 100}svh` });

function Story() {
  return (
    <>
      <section className={`${css.panel} ${css.title}`} style={at(0)}>
        <div><h1>侘び寂び禅</h1><p>夕暮れの金沢。<br />引き戸の向こうに、灯りがともる。</p></div>
      </section>
      <section className={`${css.panel} ${css.low}`} style={at(0.2)}>
        <div><h2><span>懐かしいのに、</span><span>あたらしい。</span></h2><p>築80年以上の町家に、昭和1970年代の空気。昼は抹茶と和菓子の古民家カフェ。</p></div>
      </section>
      <section className={`${css.panel} ${css.turn}`} style={at(0.834)}>
        <div><span className={css.hour}>18:00</span><h2>ここから、夜。</h2><p>陽が落ちれば、灯りをおとしてバータイム。シーシャOK。</p></div>
      </section>
      <section className={`${css.panel} ${css.low}`} style={at(1)}>
        <div><h2>深く、浸る夜。</h2><p>70種以上のフレーバー。20歳以上・18:00以降。<br /><span className={css.gold}>@wabi.sabizen</span></p></div>
      </section>
    </>
  );
}

// 3Dが映るまでの1枚。3Dの最初のカットと同じ構図なので、そのまま溶けて入れ替わる。
// サーバー側のHTMLに入るので、JSの読み込み前から見える。入口の構図を変えたら public/3d/first-*.webp も撮り直す
function Loading() {
  const [done, setDone] = useState(false);
  useEffect(() => {
    const f = () => setDone(true);
    if (boot.done) f();
    boot.subs.add(f);
    return () => { boot.subs.delete(f); boot.done = false; };
  }, []);
  return (
    <div className={css.loading} data-done={done} role="status" aria-hidden={done}>
      <picture>
        <source media="(min-aspect-ratio: 82/100)" srcSet="/3d/first-wide.webp" />
        <img src="/3d/first-tall.webp" alt="" fetchPriority="high" />
      </picture>
      <p>灯りをともしています<i /></p>
    </div>
  );
}

export default function Flythrough() {
  const [ok, setOk] = useState(true);
  const [calm, setCalm] = useState(false);
  const stage = useRef(null);
  const overlay = useRef(null);
  const story = useRef(null);
  useEffect(() => {
    try { const c = document.createElement("canvas"); setOk(!!c.getContext("webgl2")); } catch { setOk(false); }
    setCalm(matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);
  // 3Dを表示できない環境では、写真1枚にして下の案内へつなぐ
  if (!ok) return <section className={css.still}><h1>侘び寂び禅</h1><p>夕暮れの金沢。引き戸の向こうに、灯りがともる。</p></section>;
  return (
    <div className={css.track} style={{ height: `calc(${(PAGES - 1) * 100}svh + 100lvh)` }}>
      <div className={css.stage} ref={stage}>
        <Canvas flat={false} dpr={[1, 1.75]} gl={{ antialias: true, powerPreference: "high-performance" }}
          camera={{ fov: 50, position: CUTS[0].pos, near: 0.05, far: 60 }}
          onCreated={({ gl }) => { gl.toneMapping = THREE.AgXToneMapping; }}
          className={css.canvas}>
          <Suspense fallback={null}>
            <Model />
            <Rig stage={stage} overlay={overlay} story={story} calm={calm} />
          </Suspense>
        </Canvas>
        <Loading />
        <div ref={story} className={css.story}><Story /></div>
        <div ref={overlay} className={css.overlay}><Showcase /></div>
      </div>
    </div>
  );
}

useGLTF.preload("/scene.glb", "/draco/");
