import { site } from "@/lib/site";
import css from "./Info.module.css";

// CGの下に続く店舗の案内。内容は lib/site.js から取り、料金は載せない
function Names({ items }) {
  return (
    <ul className={css.names}>
      {items.map((it) => (
        <li key={it.name}>
          {it.name}
          {it.desc && <small>{it.desc}</small>}
          <span lang="en">{it.nameEn}</span>
        </li>
      ))}
    </ul>
  );
}

function Half({ tone, title, hours, rule, lead, menu }) {
  return (
    <section className={`${css.half} ${css[tone]}`} aria-labelledby={`${tone}-title`}>
      <div className={css.halfHead}>
        <h3 id={`${tone}-title`}>{title}</h3>
        <p className={css.clock}>{hours}</p>
        <p className={css.rule}>{rule}</p>
      </div>
      <p className={css.lead}>{lead}</p>
      {menu.groups.map((g, i) => (
        <div key={i} className={css.group}>
          {g.title && <h4>{g.title}</h4>}
          <Names items={g.items} />
        </div>
      ))}
      {menu.flavors && <p className={css.flavors}>{menu.flavorsLabel}<br />{menu.flavors.join("、")}</p>}
    </section>
  );
}

export default function Info() {
  const { address, hours, menu, story } = site;
  const [cafe, bar, open] = hours;
  return (
    <div className={css.info} id="info">
      <section className={css.concept} id="about">
        <div>
          <h2><span>時間そのものを</span><span>味わう場所へ。</span></h2>
          <div className={css.prose}>
            {site.about.slice(0, 3).map((p) => <p key={p}>{p}</p>)}
            <p lang="en">{site.aboutEn}</p>
          </div>
        </div>
        <img src="/interior-day.jpg" alt="籐の椅子と丸テーブルが並ぶ、昼の店内" loading="lazy" />
      </section>

      <section className={css.story} id="story">
        <img src="/exterior.jpg" alt="油車の通りに面した町家の外観" loading="lazy" />
        <div>
          <h2><span>もとは、町の</span><span>駄菓子屋でした。</span></h2>
          <div className={css.prose}>
            {story.building.map((p) => <p key={p}>{p}</p>)}
            <p lang="en">{story.buildingEn}</p>
          </div>
        </div>
      </section>

      <section className={css.menu} id="menu" aria-labelledby="menu-title">
        <div className={css.menuHead}>
          <h2 id="menu-title">お品書き</h2>
          <p>季節により内容は変わります。最新は<a href={site.sns.instagram} target="_blank" rel="noopener noreferrer">Instagram</a>でお知らせしています。</p>
        </div>
        <div className={css.spread}>
          <Half tone="day" title="昼のカフェ" hours={cafe.time} rule="完全禁煙" lead={site.day.lead} menu={menu.day} />
          <Half tone="night" title="夜のシーシャバー" hours={bar.time} rule="20歳以上" lead={site.night.lead} menu={menu.night} />
        </div>
      </section>

      <section className={css.visit} id="access">
        <div>
          <h2>{site.name}への道順</h2>
          <dl className={css.facts}>
            <div><dt>住所</dt><dd>〒{address.postalCode}<br />{address.full}<br /><span lang="en">{address.en}</span></dd></div>
            <div><dt>営業時間</dt><dd>{cafe.label} {cafe.time}<br />{bar.label} {bar.time}<br />{open.time}</dd></div>
            <div><dt>電話</dt><dd><a href={`tel:${site.tel.replace(/\D/g, "")}`}>{site.tel}</a></dd></div>
            <div><dt>メール</dt><dd><a href={`mailto:${site.email}`}>{site.email}</a></dd></div>
            {site.info.map((x) => <div key={x.k}><dt>{x.k}</dt><dd>{x.v}</dd></div>)}
          </dl>
        </div>
        <div className={css.map}>
          <iframe src={site.mapEmbedSrc} title={`${site.name}の地図`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
          <div className={css.actions}>
            <a href={site.mapLink} target="_blank" rel="noopener noreferrer">Googleマップで開く</a>
            <a href={site.sns.instagram} target="_blank" rel="noopener noreferrer">Instagramを見る</a>
          </div>
        </div>
      </section>

      <section className={css.faq} id="faq">
        <h2>よくあるご質問</h2>
        <div>
          {site.faq.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
              <p lang="en">{f.qEn} {f.aEn}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
