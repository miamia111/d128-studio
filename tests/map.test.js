import test from 'node:test';
import assert from 'node:assert/strict';
import {horizontalFieldOfView,wallRayDistance,viewFan,activeMapSegments} from '../src/map-geometry.js';
test('map horizontal FOV uses the real camera aspect ratio',()=>{
 assert.ok(Math.abs(horizontalFieldOfView(42,1)-42*Math.PI/180)<1e-10);
 assert.ok(horizontalFieldOfView(42,2)>horizontalFieldOfView(42,.5));
});
test('ray intersection clips the cone to actual finite walls',()=>{
 assert.equal(wallRayDistance([0,0],[1,0],[2,-2],[2,2]),2);
 assert.equal(wallRayDistance([0,0],[1,0],[-2,-2],[-2,2]),Infinity);
 assert.equal(wallRayDistance([0,0],[1,0],[2,3],[2,4]),Infinity);
 const fan=viewFan([0,0],0,Math.PI/2,[{category:'architecture',a:[2,-5],b:[2,5]}]);
 assert.ok(fan.slice(1).every(p=>p[0]<=2.000001));
});
test('hidden partitions disappear from map and stop occluding its cone',()=>{
 const segments=[{category:'movable',a:[1,-4],b:[1,4]},{category:'architecture',a:[3,-4],b:[3,4]}];
 const open=activeMapSegments(segments,{movable:false,furniture:true});
 assert.equal(open.length,1);assert.equal(viewFan([0,0],0,.5,open)[25][0],3);
 const closed=activeMapSegments(segments,{movable:true,furniture:true});
 assert.equal(viewFan([0,0],0,.5,closed)[25][0],1);
});
