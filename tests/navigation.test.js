import test from 'node:test';
import assert from 'node:assert/strict';
import {BoxGeometry,Mesh,MeshBasicMaterial,Vector3} from 'three';
import {collisionSegments,isClear,moveWithCollision,nearestClear,segmentDistance} from '../src/navigation.js';
test('body cannot tunnel through a thin partition, and can slide along it',()=>{
 const wall={a:[0,-2],b:[0,2],category:'architecture'};
 const next=moveWithCollision({x:-1,z:0},3,1,[wall]);
 assert.ok(next.x<=-.2);assert.ok(next.z>.9);
});
test('actual mesh intersections preserve an opening between separated walls',()=>{
 const meshes=[-2,2].map(z=>{const m=new Mesh(new BoxGeometry(.08,3,2),new MeshBasicMaterial());m.position.set(0,1,z);m.userData.category='architecture';m.updateMatrixWorld(true);return m;});
 const segments=collisionSegments(meshes);
 assert.ok(segments.length>0);assert.ok(isClear(0,0,segments));assert.equal(isClear(0,2,segments),false);
});
test('hidden furniture no longer blocks movement and viewpoint recovery is safe',()=>{
 const segments=[{a:[0,-1],b:[0,1],category:'furniture'}];
 assert.equal(isClear(0,0,segments),false);assert.ok(isClear(0,0,segments,false));
 const recovered=nearestClear(0,0,segments);assert.ok(isClear(recovered.x,recovered.z,segments));
 assert.equal(segmentDistance(3,4,[0,0],[0,0]),5);
});
test('hidden movable walls allow passage; restoring them restores collision',()=>{
 const wall={a:[0,-2],b:[0,2],category:'movable'};
 assert.ok(moveWithCollision({x:-1,z:0},2,0,[wall],true,true).x<0);
 assert.ok(moveWithCollision({x:-1,z:0},2,0,[wall],true,false).x>.9);
 const clear=nearestClear(0,0,[wall],true,true);assert.ok(isClear(clear.x,clear.z,[wall],true,true));
});
