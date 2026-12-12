import fs from 'node:fs';
const file=fs.readFileSync(new URL('../public/assets/studio.glb',import.meta.url));
const json=JSON.parse(file.subarray(20,20+file.readUInt32LE(12)).toString());
console.log(JSON.stringify({bytes:file.length,nodes:json.nodes?.length,meshes:json.meshes?.length,materials:json.materials?.length,images:json.images?.length,categories:json.nodes?.reduce((v,n)=>{if(n.extras?.category)v[n.extras.category]=(v[n.extras.category]??0)+1;return v;},{}),names:json.nodes?.filter(n=>!/^((architecture|movable|windows|art|furniture|people|lighting|dimensions|other)_\d+)$/.test(n.name)).map(n=>n.name),sensitive:/[A-Z]:[\\/]|mia@|QQ文件|latitude|longitude|GPS/i.test(JSON.stringify(json)),asset:json.asset,extensions:json.extensionsUsed},null,2));
