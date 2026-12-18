import Link from "next/link";
import { site } from "@/lib/site";
import Footer from "@/components/Footer";
import css from "./privacy.module.css";

export const metadata = {
  title: "プライバシーポリシー",
  description: `${site.name}（金沢の古民家カフェ＆シーシャバー）の個人情報の取り扱いについて。`,
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <>
      <header className={css.bar}>
        <Link href="/" prefetch={false} className={css.brand} aria-label={`${site.name} トップページへ`}>
          <img src="/logo-mark.png" alt="" width="36" height="36" />
          <span>{site.name}</span>
        </Link>
      </header>

      <main className={css.page}>
        <article className={css.doc}>
          <h1 className={css.title}>プライバシーポリシー</h1>
          <p className={css.shop}>{site.name}（金沢の古民家カフェ＆シーシャバー）</p>

          <p>
            {site.name}（以下「当店」）は、お客様の個人情報を大切に扱います。当店のウェブサイト、お問い合わせ、ご予約、および当店が使う業務用アプリにおける、個人情報の扱いを次のとおり定めます。
          </p>

          <h2>1. 当店が受け取る情報</h2>
          <ul>
            <li>お電話・メール・SNSでのお問い合わせやご予約のときに伺う、お名前・電話番号・メールアドレス・ご予約の日時と人数</li>
            <li>お問い合わせの内容</li>
          </ul>

          <h2>2. 使う目的</h2>
          <ul>
            <li>ご予約の受付・確認・変更のご連絡</li>
            <li>お問い合わせへのお返事</li>
            <li>当店の営業に関するお知らせ（ご希望いただいた方のみ）</li>
          </ul>
          <p>上記以外の目的には使いません。</p>

          <h2>3. 業務用アプリ「投稿確認係」について</h2>
          <div className={css.box}>
            <p>
              当店は、当店の情報発信を続けるために、業務用のアプリ「投稿確認係」を使っています。このアプリは、当店のGoogleアカウントで許可した範囲で、次の情報だけを扱います。
            </p>
            <ul>
              <li>当店のGoogleビジネスプロフィールに載せた投稿の日時（読み取りのみ。その日の投稿があるかを確認するため）</li>
              <li>当店の業務用スプレッドシート（確認結果の読み書きと記録のため）</li>
              <li>当店のGoogleドライブ（当店のInstagramの画像に含まれる文字を読み取るため。読み取り用に一時的にファイルを作り、読み取ったあとすぐに削除します）</li>
            </ul>
            <p>
              このアプリを使うのは当店のスタッフだけです。お客様や、ほかの方のGoogleアカウントの情報は読み取りません。扱った情報は当店の確認と記録だけに使い、第三者に渡したり、広告に使ったり、売ったりはしません。
            </p>
            <p>
              Googleから受け取った情報の扱いは、
              <a href="https://developers.google.com/terms/api-services-user-data-policy" target="_blank" rel="noopener noreferrer">
                Google API サービスのユーザーデータに関するポリシー
              </a>
              （限定的使用の要件を含みます）に従います。
            </p>
          </div>

          <h2>4. 第三者への提供</h2>
          <p>法律で求められた場合を除き、お客様の同意なく個人情報を第三者に渡すことはありません。</p>

          <h2>5. 管理と保存</h2>
          <p>個人情報は、なくしたり漏れたりしないよう、当店のスタッフだけが見られる場所で管理します。必要がなくなった情報は、速やかに削除します。</p>

          <h2>6. 確認・訂正・削除のご依頼</h2>
          <p>ご自身の情報の確認・訂正・削除をご希望の方は、下記「7. お問い合わせ先」までご連絡ください。ご本人であることを確かめたうえで、速やかに対応します。</p>

          <h2>7. お問い合わせ先</h2>
          <p>
            {site.name}
            <br />
            運営：株式会社HIRIA
            <br />
            住所：〒{site.address.postalCode} {site.address.full}
            <br />
            電話：<a href={`tel:${site.tel.replace(/[^0-9]/g, "")}`}>{site.tel}</a>
            <br />
            メール：<a href={`mailto:${site.email}`}>{site.email}</a>
          </p>

          <h2>8. このポリシーの変更</h2>
          <p>このポリシーの内容を変えるときは、このページでお知らせします。</p>

          <p className={css.date}>制定日：2026年12月18日</p>
          <Link href="/" prefetch={false} className={css.back}>← トップページへ戻る</Link>
        </article>
      </main>

      <Footer />
    </>
  );
}
