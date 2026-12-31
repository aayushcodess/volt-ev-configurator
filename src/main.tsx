import {lazy,Suspense,useState} from "react";
import {createRoot} from "react-dom/client";
import type {Cmd} from "./Viewer";
import "./style.css";
import {Exterior,Engineering,Battery,Performance,Charging,Interior,Closing} from "./Sections";
const Viewer=lazy(()=>import("./Viewer"));
const PAINTS=[["Obsidian Black","#0b0c0f",0],["Glacier White","#e9ecee",0],["Titanium Silver","#8d949b",700],["Racing Red","#a50f18",1200],["Electric Blue","#1650d8",1200],["Forest Green","#153f2e",900]] as const;
const WHEELS=[["Aero 19-inch",0],["Sport 20-inch",1500],["Performance 21-inch",3200]] as const;
const MODES={Eco:14.5,Normal:17,Sport:21};
const webgl=!!document.createElement("canvas").getContext("webgl2");

function Range(){
  const init={cap:82,pct:80,mode:"Normal" as keyof typeof MODES,use:17};
  const [s,set]=useState(init);
  const energy=s.cap*s.pct/100, km=s.use>0?energy/s.use*100:0;
  const num=(k:"cap"|"pct"|"use",label:string,min:number,max:number,step:number)=>
    <label>{label}<b>{s[k]}</b><input type="range" min={min} max={max} step={step} value={s[k]} onChange={e=>set({...s,[k]:+e.target.value})}/></label>;
  return <section id="range" className="range"><div><h2>How far can you go?</h2>
    {num("cap","Battery capacity (kWh)",40,120,1)}{num("pct","Charge level (%)",0,100,1)}
    <div className="row">{(Object.keys(MODES) as (keyof typeof MODES)[]).map(m=><button key={m} aria-pressed={s.mode===m} onClick={()=>set({...s,mode:m,use:MODES[m]})}>{m}</button>)}</div>
    {num("use","Consumption (kWh/100 km)",10,30,.5)}<button onClick={()=>set(init)}>Reset calculator</button></div>
    <div aria-live="polite"><p className="km">{Math.round(km)}<small> km</small></p>
    <meter min={0} max={100} value={s.pct} aria-label="Battery level"/>
    <p>{energy.toFixed(1)} kWh available at {s.use} kWh/100 km.</p>
    <p className="note">An estimate for a concept vehicle. Real range depends on speed, temperature, terrain, driving style and battery condition.</p></div></section>;
}
function App(){
  const [paint,setPaint]=useState(0),[wheel,setWheel]=useState(0),[cmd,setCmd]=useState<Cmd>({view:"Front34",zoom:1,n:0});
  const go=(view:string,zoom=1)=>setCmd(c=>({view,zoom,n:c.n+1}));
  const price=52000+PAINTS[paint][2]+WHEELS[wheel][1];
  return <>
    <nav><strong>VOLT</strong><a href="#studio">Vehicle</a><a href="#configure">Configurator</a><a href="#technology">Technology</a><a href="#range">Range</a></nav>
    <main>
    <section id="studio" className="stage">
      <header><h1>Beyond the Drive.</h1><p>Electric performance. Designed around you.</p><a href="#exterior">Explore the vehicle</a> &nbsp; <a href="#configure">Configure yours</a></header>
      {webgl?<Suspense fallback={<p className="load">Loading the studio…</p>}><Viewer paint={PAINTS[paint][1]} wheel={wheel} cmd={cmd}/></Suspense>:<p className="load">The 3D view needs WebGL. You can still configure your VOLT below.</p>}
      <div className="row cams">{[["Front34","Three-quarter"],["Side","Side"],["Front","Front"],["Rear34","Rear"],["Top","Top"]].map(([v,l])=><button key={v} onClick={()=>go(v)}>{l}</button>)}
        <button aria-label="Zoom in" onClick={()=>go(cmd.view,.85)}>+</button><button aria-label="Zoom out" onClick={()=>go(cmd.view,1.18)}>−</button><button onClick={()=>go("Front34")}>Reset camera</button></div>
    </section>
    <section id="configure" className="config">
      <div><h2>Paint</h2><div className="row">{PAINTS.map((p,i)=><button key={p[0]} className="swatch" style={{background:p[1]}} aria-label={p[0]} aria-pressed={paint===i} onClick={()=>setPaint(i)}/>)}</div><p>{PAINTS[paint][0]}</p></div>
      <div><h2>Wheels</h2><div className="row">{WHEELS.map((w,i)=><button key={w[0]} aria-pressed={wheel===i} onClick={()=>setWheel(i)}>{w[0]}</button>)}</div></div>
      <div><h2>Your VOLT</h2><p>{PAINTS[paint][0]}, {WHEELS[wheel][0]}</p><p className="price">${price.toLocaleString("en-US")}</p><p className="note">Illustrative concept price.</p><button onClick={()=>{setPaint(0);setWheel(0)}}>Reset configuration</button></div>
    </section>
    <Exterior/><Engineering/><Battery/><Range/><Performance/><Charging/><Interior/><Closing/></main>
    <footer><strong>VOLT</strong><a href="#studio">Vehicle</a><a href="#technology">Technology</a><a href="#configure">Configurator</a><span>Concept vehicle. Not for sale.</span></footer>
  </>;
}
createRoot(document.getElementById("root")!).render(<App/>);
