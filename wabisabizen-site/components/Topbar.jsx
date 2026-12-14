import { site } from "@/lib/site";
import css from "./Topbar.module.css";

// 全スクロールで見える固定ヘッダー。CGの邪魔をしないよう、背景の帯は敷かず部品だけを置く
export default function Topbar() {
  return (
    <header className={css.bar}>
      <a href="#top" className={css.logo} aria-label={`${site.name} ページの先頭へ`}>
        <img src="/logo-mark.png" alt="" width="40" height="40" />
      </a>
      <nav className={css.links} aria-label="案内">
        <a href="#info" className={css.info}>店舗情報</a>
        <a href={site.sns.instagram} className={css.ig} target="_blank" rel="noopener noreferrer" aria-label="Instagramを開く">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
            <rect x="3" y="3" width="18" height="18" rx="5.2" /><circle cx="12" cy="12" r="4.2" /><circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" stroke="none" />
          </svg>
        </a>
      </nav>
    </header>
  );
}
