import {Vector3} from 'three';
import {activeMapSegments,horizontalFieldOfView,viewFan} from './map-geometry.js';

const BOUNDS={xmin:-10,xmax:10.15,zmin:-3.75,zmax:4.1};
const COLORS={architecture:'#d1dce5',movable:'#9aafc0',windows:'#5e9dab',furniture:'#576570'};

export class MiniMap {
  constructor(canvas){
    this.canvas=canvas;this.context=canvas.getContext('2d',{alpha:false});
    this.base=document.createElement('canvas');this.segments=[];this.lastDraw=0;this.direction=new Vector3();
    this.resizeObserver=new ResizeObserver(()=>{this.cacheKey=null;this.resize();});this.resizeObserver.observe(canvas);
    this.resize();
  }
  resize(){
    const {width,height}=this.canvas.getBoundingClientRect();if(!width||!height)return;
    this.width=width;this.height=height;this.dpr=Math.min(devicePixelRatio,2);
    this.canvas.width=this.base.width=Math.round(width*this.dpr);
    this.canvas.height=this.base.height=Math.round(height*this.dpr);
    this.scale=Math.min((width-16)/(BOUNDS.xmax-BOUNDS.xmin),(height-16)/(BOUNDS.zmax-BOUNDS.zmin));
    this.left=(width-(BOUNDS.xmax-BOUNDS.xmin)*this.scale)/2;
    this.top=(height-(BOUNDS.zmax-BOUNDS.zmin)*this.scale)/2;
    this.cacheKey=null;
  }
  point(x,z){return [this.left+(x-BOUNDS.xmin)*this.scale,this.top+(z-BOUNDS.zmin)*this.scale];}
  setScene(segments){this.segments=segments;this.cacheKey=null;}
  buildBase(visibility){
    this.active=activeMapSegments(this.segments,visibility);
    const c=this.base.getContext('2d');c.setTransform(this.dpr,0,0,this.dpr,0,0);
    c.fillStyle='#17212a';c.fillRect(0,0,this.width,this.height);
    const [x,z]=this.point(-9.57,-3.35),[r,b]=this.point(9.7,3.73);
    c.fillStyle='#25313b';c.fillRect(x,z,r-x,b-z);
    c.lineCap='round';
    for(const category of ['furniture','windows','architecture','movable']){
      c.strokeStyle=COLORS[category];c.lineWidth=category==='architecture'?1.7:category==='movable'?1.4:.9;
      c.beginPath();
      for(const s of this.active){if(s.category!==category)continue;const a=this.point(...s.a),b=this.point(...s.b);c.moveTo(...a);c.lineTo(...b);}
      c.stroke();
    }
  }
  update(camera,mode,visibility,time){
    if(!this.width||!this.segments.length||time-this.lastDraw<33)return;
    this.lastDraw=time;
    const key=`${visibility.movable}-${visibility.furniture}`;
    if(key!==this.cacheKey){this.buildBase(visibility);this.cacheKey=key;}
    const c=this.context;c.setTransform(1,0,0,1,0,0);c.drawImage(this.base,0,0);c.setTransform(this.dpr,0,0,this.dpr,0,0);
    if(mode!=='Walk'){this.canvas.dataset.mode='overview';delete this.canvas.dataset.position;delete this.canvas.dataset.heading;delete this.canvas.dataset.fov;return;}
    camera.getWorldDirection(this.direction);
    const origin=[camera.position.x,camera.position.z],heading=Math.atan2(this.direction.z,this.direction.x);
    const fov=horizontalFieldOfView(camera.fov,camera.aspect);
    const fan=viewFan(origin,heading,fov,this.active);
    c.save();const [rx,rz]=this.point(-9.57,-3.35),[rr,rb]=this.point(9.7,3.73);
    c.beginPath();c.rect(rx,rz,rr-rx,rb-rz);c.clip();
    c.beginPath();fan.forEach((p,i)=>{const v=this.point(...p);if(i)c.lineTo(...v);else c.moveTo(...v);});c.closePath();
    c.fillStyle='rgba(91,220,235,.24)';c.fill();c.strokeStyle='rgba(116,235,245,.65)';c.lineWidth=.8;c.stroke();
    const p=this.point(...origin),tip=this.point(origin[0]+Math.cos(heading)*.65,origin[1]+Math.sin(heading)*.65);
    c.beginPath();c.moveTo(...p);c.lineTo(...tip);c.strokeStyle='#a7f7ff';c.lineWidth=2;c.stroke();
    c.beginPath();c.arc(...p,3.6,0,Math.PI*2);c.fillStyle='#70e1ef';c.fill();c.strokeStyle='#f0fdff';c.lineWidth=1.2;c.stroke();c.restore();
    // DOM diagnostics mirror what is drawn, without exposing application internals.
    this.canvas.dataset.mode='walk';this.canvas.dataset.position=origin.map(n=>n.toFixed(3)).join(',');
    this.canvas.dataset.heading=heading.toFixed(4);this.canvas.dataset.fov=fov.toFixed(4);
  }
  dispose(){this.resizeObserver.disconnect();}
}
