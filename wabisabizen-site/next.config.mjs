/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // 以前のURLで来た人をトップへ
  async redirects() {
    return [{ source: "/flythrough", destination: "/", permanent: true }];
  },
  // 既定の max-age=0 だと、見返すたびに連番を1枚ずつサーバーへ確認し直して回転が止まる。
  // 画像を差し替えたときは、最大1日は古いものが出ることがある
  async headers() {
    return ["/drinks/:path*", "/draco/:path*"].map((source) => ({
      source,
      headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
    }));
  },
};

export default nextConfig;
