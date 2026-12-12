import { Vector3 } from 'three';

export const FLOOR = -0.231838107;
export const RADIUS = 0.2;
export function segmentDistance(x,z,a,b) {
  const dx=b[0]-a[0], dz=b[1]-a[1], length=dx*dx+dz*dz;
  const t=length ? Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/length)) : 0;
  return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz);
}

// Intersect actual world-space triangles with two horizontal body-height planes.
// This preserves door openings and bent partitions instead of blocking whole object bounds.
export function collisionSegments(meshes) {
  const result=[], seen=new Set();
  const add=(a,b,category)=>{
    if(Math.hypot(a[0]-b[0],a[1]-b[1])<.001)return;
    const key=[a,b].map(p=>p.map(v=>v.toFixed(3)).join(',')).sort().join('|')+category;
    if(!seen.has(key)){seen.add(key);result.push({a,b,category});}
  };
  for(const mesh of meshes){
    const pos=mesh.geometry.attributes.position, idx=mesh.geometry.index;
    if(!pos)continue;
    const count=idx?idx.count:pos.count;
    for(let i=0;i<count;i+=3){
      const vertices=[0,1,2].map(j=>new Vector3().fromBufferAttribute(pos,idx?idx.getX(i+j):i+j).applyMatrix4(mesh.matrixWorld));
      for(const height of [FLOOR+.5,FLOOR+1.35]){
        const points=[];
        for(let j=0;j<3;j++){
          const a=vertices[j],b=vertices[(j+1)%3];
          if((a.y<=height&&b.y>height)||(b.y<=height&&a.y>height)){
            const t=(height-a.y)/(b.y-a.y);points.push([a.x+t*(b.x-a.x),a.z+t*(b.z-a.z)]);
          }
        }
        if(points.length===2)add(points[0],points[1],mesh.userData.category);
      }
    }
  }
  return result;
}

export function isClear(x,z,segments,furniture=true,movable=true) {
  if(x < -9.3 || x > 9.4 || z < -3.05 || z > 3.48)return false;
  return !segments.some(s=>(furniture || s.category!=='furniture')&&(movable || s.category!=='movable')&&segmentDistance(x,z,s.a,s.b)<RADIUS);
}

export function moveWithCollision(position,dx,dz,segments,furniture=true,movable=true) {
  // Small substeps prevent thin-wall tunnelling, even after a dropped frame.
  const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.06));
  let x=position.x,z=position.z;
  for(let i=0;i<steps;i++){
    if(isClear(x+dx/steps,z,segments,furniture,movable))x+=dx/steps;
    if(isClear(x,z+dz/steps,segments,furniture,movable))z+=dz/steps;
  }
  return {x,z};
}

export function nearestClear(x,z,segments,furniture=true,movable=true) {
  if(isClear(x,z,segments,furniture,movable))return {x,z};
  for(let r=.1;r<3;r+=.1)for(let a=0;a<Math.PI*2;a+=Math.PI/16){
    const px=x+Math.cos(a)*r,pz=z+Math.sin(a)*r;
    if(isClear(px,pz,segments,furniture,movable))return {x:px,z:pz};
  }
  throw new Error('No accessible viewpoint found.');
}
