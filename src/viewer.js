import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { FLOOR, collisionSegments, moveWithCollision, nearestClear } from './navigation.js';
import {MiniMap} from './minimap.js';

const viewpoints={
  Entrance:{position:[-8,-1.5],target:[-7,2.3]},
  'Window display':{position:[-3.9,.8],target:[-4.1,3.7]},
  'Studio interior':{position:[2.8,2.15],target:[2.8,-2.1]},
};

export class StudioViewer {
  constructor(host,onState,mapCanvas){
    this.host=host;this.onState=onState;this.mode='Overview';this.eye=1.6;
    this.visibility={dimensions:false,movable:true,people:true,furniture:true};
    this.layoutVariants=[];this.partitionDimensions=[];this.wallMountedObjects=[];
    this.keys=new Set();this.touch={x:0,z:0};this.segments=[];this.groups={};this.labels=[];this.cleanups=[];
    this.scene=new THREE.Scene();this.scene.background=new THREE.Color('#282d33');
    this.minimap=mapCanvas?new MiniMap(mapCanvas):null;
    this.camera=new THREE.PerspectiveCamera(42,1,.05,180);this.camera.rotation.order='YXZ';
    this.renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
    this.renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
    this.renderer.outputColorSpace=THREE.SRGBColorSpace;
    this.renderer.toneMapping=THREE.ACESFilmicToneMapping;this.renderer.toneMappingExposure=1;
    this.renderer.domElement.setAttribute('aria-label','Interactive studio model');
    this.renderer.domElement.setAttribute('tabindex','0');
    host.append(this.renderer.domElement);
    const pmrem=new THREE.PMREMGenerator(this.renderer),room=new RoomEnvironment();
    this.environment=pmrem.fromScene(room,.04);this.scene.environment=this.environment.texture;
    room.dispose();pmrem.dispose();this.scene.environmentIntensity=.65;
    this.controls=new OrbitControls(this.camera,this.renderer.domElement);
    this.controls.enableDamping=!matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.controls.minDistance=3;this.controls.maxDistance=100;this.controls.maxPolarAngle=Math.PI*.48;
    this.controls.target.set(0,1.2,0);
    this.resizeObserver=new ResizeObserver(()=>this.resize());this.resizeObserver.observe(host);
    this.events();this.reset();this.resize();
    this.last=performance.now();this.disposed=false;
    this.renderer.setAnimationLoop(t=>this.frame(t));
    this.load();
  }
  listen(target,name,handler,options){target.addEventListener(name,handler,options);this.cleanups.push(()=>target.removeEventListener(name,handler,options));}
  events(){
    const canvas=this.renderer.domElement;
    this.listen(window,'keydown',e=>{
      if(e.target instanceof HTMLInputElement||e.target instanceof HTMLButtonElement)return;
      if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)&&this.mode==='Walk'){
        e.preventDefault();if(!e.repeat)this.keys.add(e.code);
      }
      if(e.code==='Escape'){this.keys.clear();this.drag=null;this.touch={x:0,z:0};}
    });
    this.listen(window,'keyup',e=>this.keys.delete(e.code));
    this.listen(window,'blur',()=>{this.keys.clear();this.touch={x:0,z:0};this.drag=null;});
    this.listen(canvas,'pointerdown',e=>{
      if(this.mode!=='Walk')return;
      canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);
      this.drag={id:e.pointerId,x:e.clientX,y:e.clientY};
    });
    this.listen(canvas,'pointermove',e=>{
      if(this.mode!=='Walk'||!this.drag||this.drag.id!==e.pointerId)return;
      this.camera.rotation.y-=(e.clientX-this.drag.x)*.004;
      this.camera.rotation.x=THREE.MathUtils.clamp(this.camera.rotation.x-(e.clientY-this.drag.y)*.003,-1.2,1.2);
      this.drag={id:e.pointerId,x:e.clientX,y:e.clientY};
    });
    this.listen(canvas,'pointerup',()=>this.drag=null);
    this.listen(canvas,'pointercancel',()=>{this.drag=null;this.touch={x:0,z:0};});
    this.listen(canvas,'webglcontextlost',e=>{e.preventDefault();this.onState({error:'The 3D view was interrupted. Reload to restore the model.'});});
  }
  resize(){
    const {width,height}=this.host.getBoundingClientRect();
    this.renderer.setSize(width,height);this.camera.aspect=width/Math.max(1,height);this.camera.updateProjectionMatrix();
    if(this.mode==='Overview'&&!this.ready)this.reset();
  }
  async load(){
    try{
      const gltf=await new GLTFLoader().loadAsync(`${import.meta.env.BASE_URL}assets/studio.glb?v=20261212-3`,e=>{
        this.onState({progress:e.total?Math.min(95,Math.round(e.loaded/e.total*95)):null});
      });
      if(this.disposed){this.disposeModel(gltf.scene);return;}
      this.model=gltf.scene;this.scene.add(this.model);this.model.updateMatrixWorld(true);
      const solids=[];
      this.model.traverse(o=>{
        let ancestor=o,category;
        while(ancestor&&!category){category=ancestor.userData.category;ancestor=ancestor.parent;}
        if(category){o.userData.category=category;(this.groups[category]??=[]).push(o);}
        if(o.userData.layout)this.layoutVariants.push(o);
        if(o.userData.partitionDimension)this.partitionDimensions.push(o);
        if(o.userData.attachedToMovable)this.wallMountedObjects.push(o);
        if(o.userData.labelNormal){this.labels.push({object:o,normal:new THREE.Vector3(...o.userData.labelNormal),center:o.getWorldPosition(new THREE.Vector3())});}
        if(!o.isMesh)return;
        if(['architecture','movable','windows','furniture'].includes(category)&&o.userData.layout!=='open')solids.push(o);
        const mats=Array.isArray(o.material)?o.material:[o.material];
        mats.forEach(m=>{
          if(m.map)m.map.anisotropy=Math.min(8,this.renderer.capabilities.getMaxAnisotropy());
          if(category==='people'&&m.alphaMap&&m.color.r<.15&&m.color.g<.1){m.side=THREE.DoubleSide;m.alphaTest=.12;m.transparent=false;m.depthWrite=true;m.alphaToCoverage=true;m.needsUpdate=true;}
          if(m.transmission>0){
            // Stable single-pass glazing on integrated/mobile graphics.
            m.transmission=0;m.transparent=true;m.opacity=.18;m.depthWrite=false;m.roughness=.12;
          }
          if(category==='dimensions'){m.side=THREE.FrontSide;}
        });
      });
      this.segments=collisionSegments(solids);
      this.minimap?.setScene(this.segments);
      for(const [category,visible] of Object.entries(this.visibility))this.setVisible(category,visible);
      this.ready=true;this.onState({ready:true,progress:100});
      if(import.meta.env.DEV){
        const preset={lighting:[[3,15,12],[0,-.2,0]],painting:[[3,1.45,1.65],[1.78,1.2,.48]],hair:[[-7,1.4,.95],[-7,1.29,1.53]],'hair-back':[[-6.75,1.5,2],[-7,1.3,1.53]]}[new URLSearchParams(location.search).get('review')];
        if(preset){this.camera.near=.02;this.camera.updateProjectionMatrix();this.controls.minDistance=.1;this.controls.target.set(...preset[1]);this.camera.position.set(...preset[0]);this.controls.update();}
      }
    }catch(error){console.error(error);this.onState({error:'The studio could not be loaded. Check the connection and try again.'});}
  }
  setVisible(category,visible){
    this.visibility[category]=visible;
    (this.groups[category]??[]).forEach(o=>o.visible=visible);
    if(this.ready&&['furniture','movable'].includes(category)&&visible&&this.mode==='Walk'){
      const p=nearestClear(this.camera.position.x,this.camera.position.z,this.segments,this.visibility.furniture,this.visibility.movable);
      this.camera.position.x=p.x;this.camera.position.z=p.z;
    }
  }
  setEye(value){this.eye=value;if(this.mode==='Walk')this.camera.position.y=FLOOR+value;}
  setMode(mode){
    this.keys.clear();this.touch={x:0,z:0};this.drag=null;
    this.mode=mode;this.controls.enabled=mode==='Overview';
    if(mode==='Walk')this.goTo('Entrance');else this.reset();
  }
  reset(){
    if(this.mode==='Walk'){this.goTo('Entrance');return;}
    // Keep enough depth precision to separate close wall skins in distant overview views.
    this.camera.near=.5;this.camera.updateProjectionMatrix();
    this.controls.target.set(-.8,FLOOR,0);
    const aspect=this.host.clientWidth/Math.max(1,this.host.clientHeight);
    const scale=Math.max(1,1.6/aspect);
    this.camera.position.set(9.75*scale,12.75*scale,16.5*scale);this.camera.lookAt(this.controls.target);this.controls.update();
  }
  goTo(name){
    if(!this.ready)return;
    const v=viewpoints[name];if(!v)return;
    this.mode='Walk';this.controls.enabled=false;this.keys.clear();this.touch={x:0,z:0};
    this.camera.near=.05;this.camera.updateProjectionMatrix();
    const p=nearestClear(...v.position,this.segments,this.visibility.furniture,this.visibility.movable);
    this.camera.position.set(p.x,FLOOR+this.eye,p.z);
    this.camera.lookAt(v.target[0],FLOOR+this.eye-.05,v.target[1]);
    this.onState({mode:'Walk',viewpoint:name});
    this.renderer.domElement.focus({preventScroll:true});
  }
  setMovement(x,z){this.touch={x,z};}
  frame(t){
    const dt=Math.min((t-this.last)/1000,.05);this.last=t;
    if(this.mode==='Walk'&&this.ready){
      const key=(...codes)=>codes.some(c=>this.keys.has(c))?1:0;
      let x=key('KeyD','ArrowRight')-key('KeyA','ArrowLeft')+this.touch.x;
      let z=key('KeyW','ArrowUp')-key('KeyS','ArrowDown')+this.touch.z;
      const magnitude=Math.hypot(x,z);
      if(magnitude){
        x/=Math.max(1,magnitude);z/=Math.max(1,magnitude);
        const a=this.camera.rotation.y,speed=1.65*dt;
        const next=moveWithCollision(this.camera.position,(x*Math.cos(a)-z*Math.sin(a))*speed,(-x*Math.sin(a)-z*Math.cos(a))*speed,this.segments,this.visibility.furniture,this.visibility.movable);
        this.camera.position.x=next.x;this.camera.position.z=next.z;
      }
    }else this.controls.update();
    for(const label of this.labels){
      const p=this.camera.position,c=label.center,n=label.normal;
      label.object.visible=this.visibility.dimensions&&((p.x-c.x)*n.x+(p.y-c.y)*n.y+(p.z-c.z)*n.z)>.005;
    }
    for(const o of this.layoutVariants)o.visible=o.userData.layout===(this.visibility.movable?'closed':'open');
    for(const o of this.partitionDimensions){if(!o.userData.labelNormal)o.visible=this.visibility.dimensions&&this.visibility.movable;else if(!this.visibility.movable)o.visible=false;}
    for(const o of this.wallMountedObjects)o.visible=this.visibility.movable;
    this.renderer.render(this.scene,this.camera);
    this.minimap?.update(this.camera,this.mode,this.visibility,t);
  }
  disposeModel(model){
    const textures=new Set(),materials=new Set(),geometries=new Set();
    model.traverse(o=>{if(!o.isMesh)return;geometries.add(o.geometry);(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{materials.add(m);Object.values(m).forEach(v=>{if(v?.isTexture)textures.add(v);});});});
    textures.forEach(t=>{t.source?.data?.close?.();t.dispose();});materials.forEach(m=>m.dispose());geometries.forEach(g=>g.dispose());
  }
  dispose(){
    this.disposed=true;this.renderer.setAnimationLoop(null);this.cleanups.forEach(fn=>fn());this.resizeObserver.disconnect();
    this.controls.dispose();this.minimap?.dispose();if(this.model)this.disposeModel(this.model);this.environment.dispose();this.renderer.dispose();this.renderer.domElement.remove();
  }
}
