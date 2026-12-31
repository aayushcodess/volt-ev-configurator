import {useEffect,useMemo,useRef} from "react";
import {Canvas,useFrame,useThree} from "@react-three/fiber";
import {OrbitControls,Environment,Lightformer,ContactShadows} from "@react-three/drei";
import * as THREE from "three";

export type Cmd={view:string;zoom:number;n:number};
export const VIEWS:Record<string,[number,number,number]>={Front34:[5,1.6,4.6],Side:[0,1.1,7],Front:[7,1.2,0],Rear34:[-5,1.8,-4.6],Top:[0.1,7.5,0.1]};

function extrude(s:THREE.Shape,width:number,bevel:number){
  const g=new THREE.ExtrudeGeometry(s,{depth:width-bevel*2,bevelSize:bevel,bevelThickness:bevel,bevelSegments:8,curveSegments:40});
  g.translate(0,0,-(width/2-bevel));return g;
}
function shapes(){
  const b=new THREE.Shape();
  b.moveTo(-2.3,.35);b.lineTo(-1.95,.3);b.absarc(-1.45,.36,.45,Math.PI,0,true);
  b.lineTo(1,.3);b.absarc(1.45,.36,.45,Math.PI,0,true);b.lineTo(2.3,.32);
  b.quadraticCurveTo(2.45,.55,2.25,.7);b.quadraticCurveTo(1.7,.9,.95,.95);
  b.lineTo(-1.55,1.02);b.quadraticCurveTo(-2.35,1.02,-2.38,.85);b.closePath();
  const g=new THREE.Shape();
  g.moveTo(1.05,.93);g.bezierCurveTo(.4,1.35,.1,1.47,-.45,1.46);g.bezierCurveTo(-1,1.45,-1.45,1.25,-1.9,.98);g.closePath();
  return {body:extrude(b,1.86,.14),glass:extrude(g,1.5,.1)};
}
function Wheel({x,z,style}:{x:number;z:number;style:number}){
  const rim=[.27,.29,.31][style],count=[5,10,14][style],w=[.11,.045,.032][style];
  return <group position={[x,.36,z]} scale={[1,1,z>0?1:-1]}>
    <mesh><torusGeometry args={[(rim+.4)/2,(.4-rim)/2+.012,20,48]}/><meshStandardMaterial color="#0c0d0e" roughness={.85}/></mesh>
    <mesh rotation-x={Math.PI/2}><cylinderGeometry args={[rim,rim,.12,48]}/><meshStandardMaterial color="#17191c" metalness={.8} roughness={.4}/></mesh>
    {Array.from({length:count},(_,i)=><group key={`${style}-${i}`} rotation-z={i/count*Math.PI*2+(style===2?(i%2)*.18:0)}>
      <mesh position={[0,rim/2,.08]}><boxGeometry args={[w,rim*.95,.035]}/><meshStandardMaterial color="#c4c8cc" metalness={1} roughness={.25}/></mesh></group>)}
    <mesh position-z={.08}><torusGeometry args={[rim,.014,12,48]}/><meshStandardMaterial color="#c4c8cc" metalness={1} roughness={.2}/></mesh>
    <mesh position-z={.1} rotation-x={Math.PI/2}><cylinderGeometry args={[.055,.055,.03,24]}/><meshStandardMaterial color="#9aa0a6" metalness={1} roughness={.3}/></mesh>
  </group>;
}
function Car({paint,wheel}:{paint:string;wheel:number}){
  const {body,glass}=useMemo(shapes,[]);
  return <group>
    <mesh geometry={body}><meshPhysicalMaterial color={paint} metalness={.55} roughness={.3} clearcoat={1} clearcoatRoughness={.05}/></mesh>
    <mesh geometry={glass}><meshPhysicalMaterial color="#0a1016" metalness={.9} roughness={.04}/></mesh>
    <mesh position={[2.36,.66,0]}><boxGeometry args={[.04,.045,1.35]}/><meshBasicMaterial color="#eaf3ff"/></mesh>
    <mesh position={[-2.39,.88,0]}><boxGeometry args={[.04,.04,1.5]}/><meshBasicMaterial color="#ff2a2a"/></mesh>
    {[1.45,-1.45].flatMap(x=>[.84,-.84].map(z=><Wheel key={`${x}${z}`} x={x} z={z} style={wheel}/>))}
  </group>;
}
function Rig({cmd}:{cmd:Cmd}){
  const {camera,size}=useThree(),ref=useRef<any>(null),goal=useRef<THREE.Vector3|null>(null),last=useRef("");
  const still=useMemo(()=>matchMedia("(prefers-reduced-motion: reduce)").matches,[]);
  useEffect(()=>{
    const fit=Math.max(1,1.5/(size.width/size.height));
    const key=cmd.view+size.width;
    const p=last.current===key?camera.position.clone():new THREE.Vector3(...VIEWS[cmd.view]).multiplyScalar(fit);
    if(last.current===key)p.multiplyScalar(cmd.zoom);
    last.current=key;goal.current=p.clampLength(4,16);
  },[cmd,size.width,size.height,camera]);
  useFrame((_,d)=>{if(!goal.current)return;camera.position.lerp(goal.current,still?1:1-Math.exp(-4*d));
    if(camera.position.distanceTo(goal.current)<.01)goal.current=null;ref.current?.update();});
  return <OrbitControls ref={ref} target={[0,.6,0]} enableZoom={false} enablePan={false} maxPolarAngle={1.52} onStart={()=>{goal.current=null}}/>;
}
export default function Viewer({paint,wheel,cmd}:{paint:string;wheel:number;cmd:Cmd}){
  return <Canvas dpr={[1,1.75]} camera={{position:VIEWS.Front34,fov:32}}>
    <color attach="background" args={["#111316"]}/><ambientLight intensity={.3}/><directionalLight position={[3,6,4]} intensity={1.5}/>
    <Car paint={paint} wheel={wheel}/>
    <Environment resolution={256} frames={1}>
      <Lightformer intensity={3} position={[0,5,0]} rotation-x={Math.PI/2} scale={[9,2,1]}/>
      <Lightformer intensity={1.6} position={[0,2,5]} rotation-y={Math.PI} scale={[9,.7,1]}/>
      <Lightformer intensity={1.6} position={[0,2,-5]} scale={[9,.7,1]}/>
      <Lightformer intensity={1} color="#7ea2ff" position={[-6,1.5,0]} rotation-y={Math.PI/2} scale={[5,1,1]}/>
    </Environment>
    <ContactShadows position={[0,-.05,0]} opacity={.75} blur={2.4} scale={10}/>
    <Rig cmd={cmd}/>
  </Canvas>;
}
