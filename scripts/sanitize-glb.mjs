import fs from 'node:fs';
const path=new URL('../public/assets/studio.glb',import.meta.url);
const bytes=fs.readFileSync(path),jsonLength=bytes.readUInt32LE(12);
const json=JSON.parse(bytes.subarray(20,20+jsonLength));
let binary=bytes.subarray(20+jsonLength+8);
function clean(value){
 if(!value||typeof value!=='object')return;
 if(value.extras){
  const {category,solid,labelNormal,layout,partitionDimension,attachedToMovable}=value.extras;delete value.extras;
  if(category)value.extras={category,...(solid?{solid:true}:{}),...(labelNormal?{labelNormal}:{}),...(layout?{layout}:{}),...(partitionDimension?{partitionDimension:true}:{}),...(attachedToMovable?{attachedToMovable:true}:{})};
 }
 for(const child of Object.values(value))clean(child);
}
const facingPath=new URL('../qa/label-facing.json',import.meta.url);
if(fs.existsSync(facingPath)&&!json.nodes.some(n=>n.extras?.labelNormal)){
 const facing=JSON.parse(fs.readFileSync(facingPath));
 for(const [name,normal] of Object.entries(facing)){
  const node=json.nodes.find(n=>n.name===name);
  if(!node||node.extras?.category!=='dimensions')throw new Error('Annotation mapping does not match the model.');
  node.extras.labelNormal=normal;
 }
}
clean(json);
if(/[A-Z]:[\\/]|QQ文件|latitude|longitude|GPS/i.test(JSON.stringify(json)))throw new Error('Unexpected identifying metadata.');
// Remove metadata segments without re-encoding image pixels.
function stripMetadata(data){
 if(data[0]===0xff&&data[1]===0xd8){
  const pieces=[data.subarray(0,2)];let i=2;
  while(i<data.length){
   if(data[i]!==0xff)throw new Error('Unexpected JPEG marker.');
   const marker=data[i+1];
   if(marker===0xda||marker===0xd9){pieces.push(data.subarray(i));break;}
   const size=data.readUInt16BE(i+2)+2;
   if(![0xe1,0xed,0xfe].includes(marker))pieces.push(data.subarray(i,i+size));
   i+=size;
  }
  return Buffer.concat(pieces);
 }
 if(data.subarray(1,4).toString()==='PNG'){
  const pieces=[data.subarray(0,8)];let i=8;
  while(i<data.length){const size=data.readUInt32BE(i)+12,type=data.subarray(i+4,i+8).toString();if(!['eXIf','tEXt','zTXt','iTXt'].includes(type))pieces.push(data.subarray(i,i+size));i+=size;}
  return Buffer.concat(pieces);
 }
 throw new Error('Unexpected image encoding.');
}
const imagesByView=new Set((json.images??[]).map(im=>im.bufferView));
let removed=0,offset=0;const chunks=[];
for(let i=0;i<json.bufferViews.length;i++){
 const view=json.bufferViews[i];let data=binary.subarray(view.byteOffset??0,(view.byteOffset??0)+view.byteLength);
 if(imagesByView.has(i)){const cleaned=stripMetadata(data);removed+=data.length-cleaned.length;data=cleaned;}
 const padding=(4-offset%4)%4;if(padding){chunks.push(Buffer.alloc(padding));offset+=padding;}
 view.byteOffset=offset;view.byteLength=data.length;chunks.push(data);offset+=data.length;
}
binary=Buffer.concat(chunks);json.buffers[0].byteLength=binary.length;
const binPadded=Buffer.alloc(Math.ceil(binary.length/4)*4);binary.copy(binPadded);
const raw=Buffer.from(JSON.stringify(json));const padded=Buffer.alloc(Math.ceil(raw.length/4)*4,32);raw.copy(padded);
const header=Buffer.alloc(20);header.writeUInt32LE(0x46546c67,0);header.writeUInt32LE(2,4);header.writeUInt32LE(28+padded.length+binPadded.length,8);header.writeUInt32LE(padded.length,12);header.writeUInt32LE(0x4e4f534a,16);
const binHeader=Buffer.alloc(8);binHeader.writeUInt32LE(binPadded.length,0);binHeader.writeUInt32LE(0x004e4942,4);
let exif=0;
for(const image of json.images??[]){
 if(image.uri)throw new Error('Expected embedded image data.');
 const view=json.bufferViews[image.bufferView];
 const data=binary.subarray(view.byteOffset??0,(view.byteOffset??0)+view.byteLength);
 if(data.includes(Buffer.from('Exif\0\0'))||data.includes(Buffer.from('eXIf')))exif++;
}
if(exif)throw new Error('Embedded image EXIF requires review.');
fs.writeFileSync(path,Buffer.concat([header,padded,binHeader,binPadded]));
console.log(JSON.stringify({bytes:fs.statSync(path).size,embeddedImages:json.images?.length,removedImageMetadataBytes:removed,embeddedImageExif:exif,metadata:'Only semantic categories, collision flags and annotation-facing vectors are retained.'},null,2));
