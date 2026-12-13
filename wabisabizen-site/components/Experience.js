"use client";

import { useEffect, useRef } from "react";
import { site } from "@/lib/site";
import { scenes, heroes, popular } from "@/lib/content";

// スクロール連動の進行度(--p 0..1)を各 .act にセット＋ .reveal を出現させる
function useScrollChoreography() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // reveal（画面に入ったら .in）
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.2 }
    );
    document.querySelectorAll(".reveal").forEach((el) => {
      if (reduce) el.classList.add("in");
      else io.observe(el);
    });

    if (reduce) return () => io.disconnect();

    // act の進行度
    const acts = Array.from(document.querySelectorAll("[data-act]"));
    let raf = 0;
    const update = () => {
      const vh = window.innerHeight;
      for (const el of acts) {
        const r = el.getBoundingClientRect();
        const total = r.height - vh;
        let p = total > 0 ? (0 - r.top) / total : 0;
        p = Math.min(1, Math.max(0, p));
        el.style.setProperty("--p", p.toFixed(4));
      }
      raf = 0;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);
}

function Card({ item, i }) {
  return (
    <figure className="pcard reveal" style={{ "--d": `${(i % 4) * 90}ms` }}>
      <div className={`pcard__media ${item.img ? "" : "pcard__media--soon"}`}>
        {item.img ? (
          <img src={item.img} alt={item.name} loading="lazy" />
        ) : (
          <span className="pcard__soon">準備中<em>Coming soon</em></span>
        )}
      </div>
      <figcaption>
        <span className="pcard__name">{item.name}</span>
        <span className="pcard__en" lang="en">{item.en}</span>
        <span className="pcard__note">{item.note}</span>
      </figcaption>
    </figure>
  );
}

export default function Experience() {
  useScrollChoreography();
  const igStrip = ["/drink-matcha.jpg", "/food-pudding-matcha.jpg", "/drink-melon.jpg"];

  return (
    <div className="xp">
      {/* 固定ナビ */}
      <nav className="xpnav">
        <a className="xpnav__brand" href="#top">
          <img src="/logo-mark.png" alt="" />
          <span>{site.name}</span>
        </a>
        <a className="xpnav__ig" href={site.sns.instagram} target="_blank" rel="noopener noreferrer">
          Instagram
        </a>
      </nav>

      {/* 1. 外観 → 入店 */}
      <section className="act act--enter" data-act id="top">
        <div className="stage">
          <div className="enter__bg" />
          <div className="enter__grain" />
          <div className="enter__veil" />
          <div className="enter__content">
            <p className="enter__region">{scenes.enter.region} — 古民家 Café & Shisha Bar</p>
            <h1 className="enter__title">
              <span className="enter__ja">{scenes.enter.name}</span>
              <span className="enter__romaji">{scenes.enter.romaji}</span>
            </h1>
            <p className="enter__concept">{scenes.enter.concept}</p>
            <p className="enter__lead">{scenes.enter.lead}</p>
            <p className="enter__en" lang="en">{scenes.enter.en}</p>
          </div>
          <div className="enter__hint">
            <span>{scenes.enter.scrollHint}</span>
            <i />
          </div>
        </div>
      </section>

      {/* 2. 店内・コンセプト */}
      <section className="act act--inside" data-act>
        <div className="stage">
          <div className="inside__bg" />
          <div className="inside__content reveal">
            <h2 className="inside__title">
              {scenes.inside.title.map((t, i) => <span key={i}>{t}</span>)}
            </h2>
            <p className="inside__body">{scenes.inside.body}</p>
            <p className="inside__en" lang="en">{scenes.inside.en}</p>
          </div>
        </div>
      </section>

      {/* 3. 人気の品 */}
      <section className="showcase">
        <header className="showcase__head reveal">
          <p className="eyebrow">{scenes.showcase.label}</p>
          <h2 className="showcase__title">{scenes.showcase.title}</h2>
          <p className="showcase__lead">{scenes.showcase.lead}</p>
        </header>

        {/* 映えの主役 */}
        <div className="heroes">
          {heroes.map((h, i) => (
            <article className={`hero2 reveal ${i % 2 ? "hero2--r" : ""}`} key={h.name}>
              <div className={`hero2__media ${h.img ? "" : "hero2__media--soon"} ${h.fit === "contain" ? "hero2__media--contain" : ""}`}>
                {h.img ? <img src={h.img} alt={h.name} loading="lazy" />
                       : <span className="pcard__soon">準備中<em>Coming soon</em></span>}
              </div>
              <div className="hero2__text">
                <span className="hero2__idx">0{i + 1}</span>
                <h3>{h.name}</h3>
                <span className="hero2__en" lang="en">{h.en}</span>
                <p>{h.note}</p>
              </div>
            </article>
          ))}
        </div>

        {/* ギャラリー */}
        <div className="gallery">
          {popular.map((it, i) => <Card item={it} i={i} key={it.name} />)}
        </div>
      </section>

      {/* 4. 18:00 転換 */}
      <section className="act act--turn" data-act>
        <div className="stage">
          <div className="turn__day" />
          <div className="turn__night" />
          <div className="turn__content">
            <span className="turn__num">{scenes.turn.big}</span>
            <h2 className="turn__title">{scenes.turn.title}</h2>
            <p className="turn__body">{scenes.turn.body}</p>
            <p className="turn__en" lang="en">{scenes.turn.en}</p>
          </div>
        </div>
      </section>

      {/* 5. 夜・シーシャ */}
      <section className="night2">
        <div className="night2__grid">
          <div className="night2__text reveal">
            <p className="eyebrow eyebrow--gold">{scenes.night.label}</p>
            <h2>{scenes.night.title}</h2>
            <p className="night2__body">{scenes.night.body}</p>
            <p className="night2__en" lang="en">{scenes.night.en}</p>
            <div className="chips">
              {scenes.night.flavors.map((f) => <span className="chip" key={f}>{f}</span>)}
            </div>
          </div>
          <div className="night2__photo reveal">
            <img src="/window-night.jpg" alt="夜の窓際席" loading="lazy" />
          </div>
        </div>
      </section>

      {/* 6. アクセス + Instagram */}
      <section className="visit" id="visit">
        <div className="visit__grid">
          <div className="visit__info reveal">
            <p className="eyebrow">アクセス / Visit</p>
            <h2 className="visit__name">{site.name}</h2>
            <p className="visit__addr">
              〒{site.address.postalCode}　{site.address.full}
              <br /><span lang="en">{site.address.en}</span>
            </p>
            <dl className="visit__hours">
              {site.hours.map((h, i) => (
                <div key={i}><dt>{h.label}</dt><dd>{h.time}</dd></div>
              ))}
            </dl>
            <div className="visit__links">
              <a className="btn2" href={site.mapLink} target="_blank" rel="noopener noreferrer">Googleマップ</a>
              <a className="btn2" href={`tel:${site.tel.replace(/[^0-9]/g, "")}`}>{site.telIntl}</a>
            </div>

            <a className="iglink reveal" href={site.sns.instagram} target="_blank" rel="noopener noreferrer">
              <span className="iglink__head">@wabi.sabizen を見る</span>
              <span className="iglink__strip">
                {igStrip.map((s) => <img key={s} src={s} alt="" loading="lazy" />)}
              </span>
              <span className="iglink__cta">Instagramで最新の一杯をチェック →</span>
            </a>
          </div>

          <div className="visit__map reveal">
            <iframe
              src={site.mapEmbedSrc}
              title={`${site.name}の地図`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        </div>
      </section>
    </div>
  );
}
