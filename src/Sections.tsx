import {useEffect,useRef,useState} from "react";
const FEATURES=[["Adaptive LED lighting","A slim light bar shapes the beam to traffic and bends."],["Aerodynamic body","A low nose and sloping roofline are drawn to reduce drag."],["Flush door handles","Handles sit level with the doors and extend when you approach."],["Panoramic glass roof","One tinted pane opens the cabin to the sky."],["Lightweight alloy wheels","Less unsprung mass helps ride and response."]];
const PARTS=[["Battery pack","82 kWh lithium-ion pack under the floor, liquid cooled. Its low position lowers the centre of gravity.",150,128,200,22],["Electric motors","One motor per axle, 350 kW peak combined. Torque is available from standstill.",100,110,40,30],["Inverter","Converts the battery’s direct current into three-phase alternating current and controls motor speed and torque.",362,92,34,20],["Thermal management","A coolant loop, pump and radiator keep battery and motors within their working temperatures.",420,105,18,42],["Regenerative braking","While slowing, the motors act as generators and return some energy to the battery.",360,110,40,30]] as const;
const SPECS=[["0–100 km/h",3.9,"s",1],["Top speed",230,"km/h",0],["Peak power",350,"kW",0],["Peak torque",700,"Nm",0]] as const;
const CHARGERS={"Home AC":7.4,"Public AC":11,"DC fast":150};

function Count({to,dp}:{to:number;dp:number}){
  const ref=useRef<HTMLSpanElement>(null),[v,set]=useState(0);
  useEffect(()=>{const o=new IntersectionObserver(([e])=>{if(!e.isIntersecting)return;o.disconnect();
    if(matchMedia("(prefers-reduced-motion: reduce)").matches)return set(to);
    const t0=performance.now();const f=(t:number)=>{const p=Math.max(0,Math.min(1,(t-t0)/900));set(to*p);if(p<1)requestAnimationFrame(f)};requestAnimationFrame(f)});
    o.observe(ref.current!);return()=>o.disconnect()},[to]);
  return <span ref={ref}>{v.toFixed(dp)}</span>;
}
export function Exterior(){return <section id="exterior" className="config"><h2>Shaped by the air</h2><dl>{FEATURES.map(([a,b])=><div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl></section>}
export function Engineering(){
  const [i,set]=useState(0),p=PARTS[i];
  return <section id="technology" className="config"><div><h2>Under the skin</h2><div className="row">{PARTS.map((x,n)=><button key={x[0]} aria-pressed={i===n} onClick={()=>set(n)}>{x[0]}</button>)}</div><h3>{p[0]}</h3><p>{p[1]}</p></div>
  <figure><svg viewBox="0 0 500 180" role="img" aria-label={`Schematic with ${p[0]} highlighted`}>
    <path className="line" d="M30 130Q30 100 90 95L160 90Q220 40 290 45Q350 50 390 85L465 100V135H30Z"/>
    <circle className="line" cx="110" cy="138" r="30"/><circle className="line" cx="390" cy="138" r="30"/>
    {PARTS.map((x,n)=><rect key={x[0]} className={n===i?"part on":"part"} x={x[2]} y={x[3]} width={x[4]} height={x[5]} onClick={()=>set(n)}/>)}
    {i===4&&<path className="flow" d="M360 125H300"/>}
  </svg><figcaption className="note">Simplified schematic, not an engineering drawing.</figcaption></figure></section>;
}
export function Battery(){
  const [soc,set]=useState(60),[on,setOn]=useState(false);
  return <section className="config"><div><h2>The battery</h2><p>Concept specification: 82 kWh, lithium-ion, dual motor AWD, 350 kW peak.</p>
    <label>Charge level<b>{soc}%</b><input type="range" min="0" max="100" value={soc} onChange={e=>set(+e.target.value)}/></label>
    <button aria-pressed={on} onClick={()=>setOn(!on)}>{on?"Stop charging animation":"Show charging"}</button>
    <p>Status: {on?"charging":"idle"}. Illustrative pack temperature: {on?32:24} °C.</p></div>
    <div className={on?"cells live":"cells"} aria-hidden="true">{Array.from({length:96},(_,n)=><i key={n} className={n<soc*.96?"full":""} style={{animationDelay:`${(n%12)*.1}s`}}/>)}</div></section>;
}
export function Performance(){return <section className="config"><h2>Performance</h2>{SPECS.map(([l,v,u,dp])=><div key={l}><p className="price"><Count to={v} dp={dp}/> {u}</p><p>{l}</p></div>)}<div><p className="price">AWD</p><p>Dual motor</p></div><p className="note">Concept targets, not measured results.</p></section>}
export function Charging(){
  const [type,setType]=useState<keyof typeof CHARGERS>("Home AC"),[from,setFrom]=useState(20),[to,setTo]=useState(80);
  const dc=type==="DC fast",kwh=82*Math.max(0,to-from)/100,taper=dc?82*Math.max(0,to-Math.max(from,80))/100:0;
  const mins=Math.round((kwh-taper+taper*2.5)/(CHARGERS[type]*(dc?.7:.9))*60);
  return <section className="config"><div><h2>Charging</h2><div className="row">{(Object.keys(CHARGERS) as (keyof typeof CHARGERS)[]).map(c=><button key={c} aria-pressed={type===c} onClick={()=>setType(c)}>{c}, {CHARGERS[c]} kW</button>)}</div>
  <label>Current level<b>{from}%</b><input type="range" min="0" max="100" value={from} onChange={e=>setFrom(+e.target.value)}/></label><label>Target level<b>{to}%</b><input type="range" min="0" max="100" value={to} onChange={e=>setTo(+e.target.value)}/></label></div>
  <div aria-live="polite"><p className="price">{to>from?`${Math.floor(mins/60)} h ${mins%60} min`:"Set a higher target"}</p><p>{kwh.toFixed(1)} kWh to add</p><p className="note">A simplified estimate. Real times vary with the charging curve, temperature, charger output and battery condition.</p></div></section>;
}
export function Interior(){
  const [c,set]=useState("#4b82ff");
  return <section className="config"><div><h2>A quiet cabin</h2><p>A wide panoramic display, clear centre console, supportive seats and a two-spoke wheel.</p><div className="row">{[["Blue","#4b82ff"],["Amber","#e8a14a"],["White","#e8e8e8"]].map(([n,v])=><button key={n} aria-pressed={c===v} onClick={()=>set(v)}>{n} ambient light</button>)}</div></div>
  <svg viewBox="0 0 500 260" role="img" aria-label="Interior illustration"><path className="line" d="M10 70Q250 20 490 70M40 260L60 170H150L170 260M330 260L350 170H440L460 260M220 260L232 150H268L280 260"/><rect className="line" x="130" y="65" width="250" height="60" rx="6"/><circle className="line" cx="130" cy="150" r="48"/><path className="line" d="M82 150H178"/><path d="M10 135Q250 115 490 135" fill="none" stroke={c} strokeWidth="4"/></svg></section>;
}
export function Closing(){return <section className="end"><h2>Your next journey starts here.</h2><p><a href="#configure">Configure your VOLT</a> <a href="#technology">Explore the technology</a></p></section>}
