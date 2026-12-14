"use client";
// CGのドリンク（ガラス＋二層液体＋クリーム＋チェリー）。ショーケースのカットで使う。
// 例: <Drink3D color="#8bbf3a" lower="#8bbf3a" cream cherry />
import { useMemo } from "react";
import { MeshTransmissionMaterial } from "@react-three/drei";
import * as THREE from "three";

export const DRINKS = [
  { name:"抹茶ソーダ", en:"Matcha Soda", color:"#8bbf3a", lower:"#8bbf3a", cherry:true },
  { name:"メロンソーダ", en:"Melon Soda", color:"#35c34a", lower:"#35c34a", cream:true, cherry:true },
  { name:"コーラフロート", en:"Cola Float", color:"#3a1e12", lower:"#3a1e12", cream:true, cherry:true },
  { name:"日本海喫茶ゼリー", en:"Nihonkai Jelly", color:"#2aa7e0", lower:"#2aa7e0", cream:true, cherry:true },
  { name:"金箔抹茶ミルク", en:"Gold Leaf Matcha", color:"#7fae3a", lower:"#f2ead6", gold:true },
  { name:"ストロベリー抹茶クラウド", en:"Strawberry Matcha", color:"#9fc55a", lower:"#e7557f" },
];

function cream(){ const g=new THREE.Group(); const m=new THREE.MeshStandardMaterial({color:0xfbf6ec,roughness:0.5}); let y=0,r=0.6;
  for(let k=0;k<6;k++){ const s=new THREE.Mesh(new THREE.SphereGeometry(r,24,20),m); s.scale.y=0.62; s.position.set(Math.sin(k*1.3)*0.05,y,0); g.add(s); y+=r*0.55; r*=0.82; } return g; }

export default function Drink3D({ color="#8bbf3a", lower, cream:hasCream, cherry, ...props }){
  const glassP=useMemo(()=>[[0,-1.3],[0.3,-1.2],[0.1,-1.05],[0.09,-0.75],[0.4,-0.55],[0.62,0.1],[0.7,0.95],[0.7,1]].map(([x,y])=>new THREE.Vector2(x,y)),[]);
  const botP=useMemo(()=>[[0,-0.6],[0.58,0.1],[0.6,0.1],[0,0.1]].map(([x,y])=>new THREE.Vector2(x,y)),[]);
  const topP=useMemo(()=>[[0,0.1],[0.6,0.1],[0.64,0.55],[0,0.57]].map(([x,y])=>new THREE.Vector2(x,y)),[]);
  const creamObj=useMemo(()=>hasCream?cream():null,[hasCream]);
  return (
    <group {...props}>
      <mesh><latheGeometry args={[glassP,64]} />
        <MeshTransmissionMaterial transmission={1} thickness={0.6} roughness={0.05} ior={1.5} chromaticAberration={0.03} />
      </mesh>
      <mesh><latheGeometry args={[botP,48]} /><meshPhysicalMaterial color={lower||color} roughness={0.2} transmission={0.4} transparent opacity={0.96} /></mesh>
      <mesh><latheGeometry args={[topP,48]} /><meshPhysicalMaterial color={color} roughness={0.2} transmission={0.4} transparent opacity={0.96} /></mesh>
      {creamObj && <primitive object={creamObj} position={[0,0.95,0]} />}
      {cherry && (<group position={[0.12, hasCream?1.5:1.05, 0.05]}>
        <mesh><sphereGeometry args={[0.17,24,20]} /><meshStandardMaterial color={0xc2182b} roughness={0.25} metalness={0.1} /></mesh>
      </group>)}
    </group>
  );
}
