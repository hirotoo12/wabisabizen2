import Topbar from "@/components/Topbar";
import Flythrough from "@/components/Flythrough";
import Info from "@/components/Info";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <>
      {/* 店内のデータは、JSの起動を待たずに取り始める */}
      <link rel="preload" href="/scene.glb" as="fetch" crossOrigin="anonymous" />
      {["room", "furn", "ext"].map((a) => <link key={a} rel="preload" href={`/3d/light-${a}-day.webp`} as="image" crossOrigin="anonymous" />)}
      <Topbar />
      <main id="top">
        <Flythrough />
        <Info />
      </main>
      <Footer />
    </>
  );
}
