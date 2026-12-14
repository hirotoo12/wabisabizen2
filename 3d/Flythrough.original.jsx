"use client";
// 侘び寂び禅 3D Flythrough — /public/scene.glb を読み、スクロールで外→奥→夜へ。
// 依存: three @react-three/fiber @react-three/drei（導入済み）。Bloomを足すなら @react-three/postprocessing。
import { Suspense, useRef, useMemo, useState, useEffect } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useGLTF, Environment, ScrollControls, useScroll, Scroll, ContactShadows, AdaptiveDpr, Preload } from "@react-three/drei";
import * as THREE from "three";

const CUTS = [
  { o:0.00, pos:[0,1.4,9.5], look:[0,1.3,0] },
  { o:0.18, pos:[0,1.4,6.0], look:[0,1.3,0] },
  { o:0.35, pos:[-1.2,1.5,3.2], look:[0.5,1.2,-1] },
  { o:0.55, pos:[0,1.5,0.5], look:[0,1.3,-4] },
  { o:0.75, pos:[0.8,1.3,-2.5], look:[-0.5,1.1,-5] },
  { o:1.00, pos:[0,1.2,-3.8], look:[0,1.1,-6] },
];
const lerpArr=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
function sampleCut(off){let i=0;while(i<CUTS.length-1&&off>CUTS[i+1].o)i++;const a=CUTS[i],b=CUTS[Math.min(i+1,CUTS.length-1)];const s=b.o-a.o||1;const t=Math.min(1,Math.max(0,(off-a.o)/s));return{pos:lerpArr(a.pos,b.pos,t),look:lerpArr(a.look,b.look,t)};}
const smooth=(e0,e1,x)=>{const t=Math.min(1,Math.max(0,(x-e0)/(e1-e0)));return t*t*(3-2*t);};

function Model(){ const { scene } = useGLTF("/scene.glb"); return <primitive object={scene} />; }
useGLTF.preload("/scene.glb");

function NightLights({ nightRef }){
  const { scene } = useThree(); const mats = useRef([]);
  useEffect(()=>{ scene.traverse(o=>{ if(o.isMesh&&o.material&&/light|lantern|提灯|emis|chochin|andon/i.test(o.name)) mats.current.push(o.material); }); },[scene]);
  useFrame(()=>{ const n=nightRef.current; mats.current.forEach(m=>{ if(m.emissive) m.emissiveIntensity=0.3+n*2.8; }); });
  return null;
}

function Rig({ nightRef }){
  const scroll=useScroll(); const { camera, scene, gl } = useThree();
  const key=useRef(new THREE.DirectionalLight(0xfff0dc,2.2));
  const hemi=useRef(new THREE.HemisphereLight(0xffffff,0x120d08,0.5));
  const look=useMemo(()=>new THREE.Vector3(0,1.3,0),[]);
  const cur=useMemo(()=>new THREE.Vector3(0,1.4,9.5),[]);
  useEffect(()=>{ key.current.position.set(3,6,6); scene.add(key.current); scene.add(hemi.current); return ()=>{scene.remove(key.current);scene.remove(hemi.current);}; },[scene]);
  useFrame((_,dt)=>{
    const off=scroll.offset; const { pos, look:lk }=sampleCut(off);
    const L=1-Math.exp(-4*dt);
    cur.x+= (pos[0]-cur.x)*L; cur.y+=(pos[1]-cur.y)*L; cur.z+=(pos[2]-cur.z)*L;
    look.x+=(lk[0]-look.x)*L; look.y+=(lk[1]-look.y)*L; look.z+=(lk[2]-look.z)*L;
    camera.position.copy(cur); camera.lookAt(look);
    const night=smooth(0.55,0.88,off); nightRef.current=night;
    key.current.intensity=2.2*(1-night)+0.25*night;
    hemi.current.intensity=0.5*(1-night)+0.12*night;
    const bg=new THREE.Color().lerpColors(new THREE.Color("#d8cdb8"),new THREE.Color("#17140f"),night);
    gl.setClearColor(bg,1);
  });
  return null;
}

function Fallback(){ return (<div style={{position:"fixed",inset:0,display:"grid",placeItems:"center",background:"radial-gradient(120% 90% at 50% 30%,#2a2219,#17140f)",color:"#ece5d6",fontFamily:"'Shippori Mincho',serif",textAlign:"center",padding:"2rem"}}><div><h1 style={{letterSpacing:".2em"}}>侘び寂び禅</h1><p style={{opacity:.7,marginTop:"1rem"}}>3D表示に対応していない環境です。</p></div></div>); }

export default function Flythrough(){
  const [ok,setOk]=useState(true); const nightRef=useRef(0);
  useEffect(()=>{ try{const c=document.createElement("canvas");setOk(!!(c.getContext("webgl2")||c.getContext("webgl")));}catch{setOk(false);} },[]);
  if(!ok) return <Fallback/>;
  return (
    <Canvas shadows dpr={[1,2]} gl={{antialias:true,powerPreference:"high-performance"}}
      camera={{fov:38,position:[0,1.4,9.5],near:0.1,far:100}}
      onCreated={({gl})=>{gl.toneMapping=THREE.ACESFilmicToneMapping;gl.toneMappingExposure=1.1;}}
      style={{position:"fixed",inset:0}}>
      <Suspense fallback={null}>
        <Environment preset="apartment" />
        <ScrollControls pages={6} damping={0.25}>
          <Model/>
          <NightLights nightRef={nightRef}/>
          <Rig nightRef={nightRef}/>
          <ContactShadows position={[0,0,0]} opacity={0.5} scale={20} blur={2.5} far={6} />
          <Scroll html style={{width:"100%"}}>
            <section style={{height:"100vh",display:"grid",placeItems:"center",color:"#ece5d6",textAlign:"center"}}><div><p style={{letterSpacing:".4em",color:"#c7a878"}}>石川県・金沢 — 古民家 Café &amp; Shisha Bar</p><h1 style={{fontFamily:"'Shippori Mincho',serif",fontSize:"clamp(3rem,11vw,6rem)",letterSpacing:".2em"}}>侘び寂び禅</h1><p style={{fontFamily:"'Shippori Mincho',serif",marginTop:"1.5rem"}}>夕暮れの金沢。格子戸の向こうに、灯りがともる。</p></div></section>
            <section style={{height:"100vh"}}/>
            <section style={{height:"100vh",display:"grid",alignItems:"center",paddingLeft:"7vw",color:"#ece5d6"}}><div style={{maxWidth:"34rem"}}><h2 style={{fontFamily:"'Shippori Mincho',serif",fontSize:"clamp(2rem,6vw,3.4rem)"}}>懐かしいのに、あたらしい。</h2><p style={{marginTop:"1.2rem",opacity:.78}}>築80年以上の町家に、昭和1970年代の空気。昼は古民家カフェ。</p></div></section>
            <section style={{height:"100vh"}}/>
            <section style={{height:"100vh",display:"grid",placeItems:"center",color:"#ece5d6",textAlign:"center"}}><div><span style={{fontFamily:"'Shippori Mincho',serif",fontSize:"clamp(4rem,16vw,11rem)",WebkitTextStroke:"1px #c7a878",color:"transparent"}}>18:00</span><h2 style={{fontFamily:"'Shippori Mincho',serif"}}>ここから、夜。</h2><p style={{marginTop:"1rem",opacity:.78}}>陽が落ちれば、灯りをおとしてバータイム。シーシャOK。</p></div></section>
            <section style={{height:"100vh",display:"grid",placeItems:"center",color:"#ece5d6",textAlign:"center"}}><div><h2 style={{fontFamily:"'Shippori Mincho',serif"}}>深く、浸る夜。</h2><p style={{marginTop:"1rem",opacity:.78}}>70種以上のフレーバー。20歳以上・18:00以降。</p><p style={{marginTop:"2rem",color:"#c7a878"}}>@wabi.sabizen</p></div></section>
          </Scroll>
        </ScrollControls>
        <Preload all/>
        <AdaptiveDpr pixelated/>
      </Suspense>
    </Canvas>
  );
}
