export function horizontalFieldOfView(verticalDegrees,aspect){
  return 2*Math.atan(Math.tan(verticalDegrees*Math.PI/360)*aspect);
}

export function activeMapSegments(segments,visibility){
  return segments.filter(s=>(s.category!=='movable'||visibility.movable)&&(s.category!=='furniture'||visibility.furniture));
}

// Distance along a unit 2D ray to a finite wall segment, or Infinity on a miss.
export function wallRayDistance(origin,direction,a,b){
  const sx=b[0]-a[0],sz=b[1]-a[1],qx=a[0]-origin[0],qz=a[1]-origin[1];
  const cross=direction[0]*sz-direction[1]*sx;
  if(Math.abs(cross)<1e-9)return Infinity;
  const t=(qx*sz-qz*sx)/cross,u=(qx*direction[1]-qz*direction[0])/cross;
  return t>=0&&u>=0&&u<=1?t:Infinity;
}

export function viewFan(origin,heading,horizontalFov,segments,range=4){
  const walls=segments.filter(s=>s.category==='architecture'||s.category==='movable');
  const points=[origin];
  for(let i=0;i<=48;i++){
    const angle=heading-horizontalFov/2+horizontalFov*i/48,d=[Math.cos(angle),Math.sin(angle)];
    let distance=range;
    for(const s of walls)distance=Math.min(distance,wallRayDistance(origin,d,s.a,s.b));
    points.push([origin[0]+d[0]*distance,origin[1]+d[1]*distance]);
  }
  return points;
}
