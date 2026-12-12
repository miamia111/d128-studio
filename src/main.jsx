import React,{useEffect,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {StudioViewer} from './viewer.js';
import './style.css';
import './refinements.css';
import './minimap.css';

function Toggle({name,checked,onChange,disabled}){
  return <label className="setting"><span>{name}</span><input type="checkbox" role="switch" checked={checked} onChange={e=>onChange(e.target.checked)} disabled={disabled}/></label>;
}
function Movement({viewer}){
  function button(label,x,z){return <button aria-label={label} onPointerDown={e=>{e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);viewer.current?.setMovement(x,z);}} onPointerUp={()=>viewer.current?.setMovement(0,0)} onPointerCancel={()=>viewer.current?.setMovement(0,0)}>{label}</button>;}
  return <div className="movement" aria-label="Walk controls">{button('Forward',0,1)}<div>{button('Left',-1,0)}{button('Back',0,-1)}{button('Right',1,0)}</div></div>;
}
function App(){
  const host=useRef(),viewer=useRef(),mapCanvas=useRef();
  const [state,setState]=useState({mode:'Overview',progress:0,ready:false,error:null});
  const [visibility,setVisibility]=useState({dimensions:false,movable:true,people:true,furniture:true});
  const [eye,setEye]=useState(1.6),[expanded,setExpanded]=useState(false);
  useEffect(()=>{
    try{viewer.current=new StudioViewer(host.current,patch=>setState(s=>({...s,...patch})),mapCanvas.current);if(import.meta.env.DEV)window.__studio=viewer.current;}
    catch{setState(s=>({...s,error:'This browser could not start the 3D view. Try a browser with WebGL 2 support.'}));}
    return ()=>{viewer.current?.dispose();if(import.meta.env.DEV)delete window.__studio;};
  },[]);
  const mode=value=>{viewer.current?.setMode(value);setState(s=>({...s,mode:value,viewpoint:null}));};
  const toggle=(category,value)=>{setVisibility(v=>({...v,[category]:value}));viewer.current?.setVisible(category,value);};
  return <div className="app">
    <header><div className="brand"><h1>D128 Studio</h1><p>Explore the space</p></div><nav aria-label="Viewing mode">
      {['Overview','Walk'].map(value=><button key={value} className={state.mode===value?'active':''} aria-pressed={state.mode===value} onClick={()=>mode(value)} disabled={!state.ready}>{value}</button>)}
      <button onClick={()=>viewer.current?.reset()} disabled={!state.ready}>Reset view</button>
    </nav></header>
    <main>
      <div ref={host} className="viewport"/>
      <h2 className="mode-label">{state.mode}</h2>
      <aside className="minimap" aria-label="Studio floor plan" hidden={!state.ready}>
        <div className="minimap-heading">Floor plan<span>{state.mode==='Walk'?'Live view':'Overview'}</span></div>
        <canvas ref={mapCanvas} aria-label="Studio floor plan. In Walk mode, the cyan marker shows your position and the shaded cone shows your field of view."/>
      </aside>
      {!state.ready&&!state.error&&<div className="loading" role="status"><strong>Loading the studio</strong><p>{state.progress===null?'Preparing the model…':`${state.progress}%`}</p><progress aria-label="Model loading" max="100" value={state.progress??undefined}/></div>}
      {state.error&&<div className="loading error" role="alert"><strong>Unable to display the studio</strong><p>{state.error}</p><button onClick={()=>location.reload()}>Try again</button></div>}
      <aside className={`panel ${expanded?'expanded':''}`} aria-label="Explore and view settings">
        <button className="panel-disclosure" aria-expanded={expanded} onClick={()=>setExpanded(!expanded)}>{expanded?'Close settings':'Explore & settings'}</button>
        <div className="panel-content"><h2>Explore</h2><div className="destinations">
          {['Entrance','Window display','Studio interior'].map(name=><button key={name} disabled={!state.ready} className={state.viewpoint===name&&state.mode==='Walk'?'selected':''} onClick={()=>{viewer.current?.goTo(name);setExpanded(false);}}>{name}</button>)}
        </div><div className="view-settings"><h3>View settings</h3>
          {Object.entries(visibility).map(([category,checked])=><Toggle key={category} name={category==='movable'?'Movable walls':category[0].toUpperCase()+category.slice(1)} checked={checked} onChange={value=>toggle(category,value)} disabled={!state.ready}/>)}
          <label className="height-label" htmlFor="eye-height"><span>Eye height</span><output>{eye.toFixed(2)} m</output></label>
          <input id="eye-height" aria-label="Eye height" type="range" min="1.2" max="1.9" step=".01" value={eye} disabled={!state.ready} onChange={e=>{const value=Number(e.target.value);setEye(value);viewer.current?.setEye(value);}}/>
        </div></div>
      </aside>
      {state.ready&&<><p className="help">{state.mode==='Overview'?<><span className="desktop-help">Drag to rotate · Scroll to zoom</span><span className="mobile-help">Drag to rotate · Pinch to zoom</span></>:<><span className="desktop-help">WASD / Arrow keys to move · Drag to look · Esc to stop</span><span className="mobile-help">Drag to look · Hold buttons to move</span></>}</p>{state.mode==='Walk'&&<Movement viewer={viewer}/>}</>}
    </main>
  </div>;
}
createRoot(document.getElementById('root')).render(<App/>);
