/* HULE ATLAS. Procedural conceptual landscape, not a surveyed geographical map. */
(() => {
'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const ICONS={
 help:'<circle cx="12" cy="12" r="9"/><path d="M9.7 8.5a2.5 2.5 0 0 1 4.8.7c0 1.8-2.5 2-2.5 3.8m0 3h.01"/>',
 camera:'<path d="M8 6 9.5 4h5L16 6h4v14H4V6Z"/><circle cx="12" cy="12.5" r="3.5"/>',
 replay:'<path d="M4 9a8 8 0 1 1 1 8M4 4v5h5"/>',
 shuffle:'<path d="M3 5h3c5 0 7 14 12 14h3m-4-4 4 4-4 4M3 19h3c2 0 3.5-2.2 5-5m2-4c1.5-2.8 3-5 5-5h3m-4-4 4 4-4 4"/>',
 reset:'<path d="M3 10 12 3l9 7M6 9v11h12V9m-8 11v-6h4v6"/>',
 top:'<path d="m12 3 10 6-10 6L2 9Zm-9 10 9 5 9-5m-18 5 9 5 9-5"/>',
 moon:'<path d="M20.8 13A9 9 0 0 1 11 3.2 9 9 0 1 0 20.8 13Z"/>',
 orbit:'<ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(-35 12 12)"/><circle cx="12" cy="12" r="5"/>',
 pin:'<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 0 1 14 0Z"/><circle cx="12" cy="10" r="2"/>',
 plus:'<path d="M5 12h14M12 5v14"/>',minus:'<path d="M5 12h14"/>',
 close:'<path d="m6 6 12 12M6 18 18 6"/>',arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>',
 sliders:'<path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="3" fill="currentColor"/><circle cx="15" cy="17" r="3" fill="currentColor"/>',
 motion:'<path d="M9 5v14M15 5v14"/>',quality:'<path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5Z"/>'
};
function icons(root=document){root.querySelectorAll('[data-icon]').forEach(el=>{el.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[el.dataset.icon]||ICONS.pin}</svg>`;});}
icons();
const STYLES=[
 {name:'青绿春山',title:'春山有信',caption:'粉墙黛瓦，溪水绕村',bg:'#e7eee1',wall:'#f0edda',roof:'#384746',wood:'#69573d',accent:'#c36147',stone:'#b1b3a0',leaf:'#6b9858',flower:'#f0c9b6',grass:'#a9bf82',field:'#8da96a',water:'#68b7ad',hill:'#8ca58b',night:false},
 {name:'金秋稻香',title:'人间好时节',caption:'稻浪铺金，炊烟入秋',bg:'#f0eadb',wall:'#eee3c9',roof:'#4c4a3f',wood:'#755a38',accent:'#b95b39',stone:'#b9a88b',leaf:'#b68b39',flower:'#c7733d',grass:'#c6b77b',field:'#d9ba56',water:'#82a99a',hill:'#a69d6b',night:false},
 {name:'烟雨黛瓦',title:'烟雨过胡乐',caption:'半溪烟水，一巷雨声',bg:'#dfe8e6',wall:'#e3e6da',roof:'#344b51',wood:'#5e6757',accent:'#b96750',stone:'#9caeaa',leaf:'#5a8072',flower:'#afbdac',grass:'#9bb5a0',field:'#829e83',water:'#6f9fa2',hill:'#89a29e',night:false,rain:true},
 {name:'三灯夜宴',title:'灯火照归人',caption:'三灯映水，长桌迎客',bg:'#172b30',wall:'#b9c0ab',roof:'#2e4244',wood:'#706044',accent:'#df7e42',stone:'#899a89',leaf:'#4b745b',flower:'#ba9f61',grass:'#5d7b61',field:'#7f8a50',water:'#326f75',hill:'#365e53',night:true},
 {name:'水墨山居',title:'山水入画来',caption:'一川墨色，几户人家',bg:'#eaece6',wall:'#f0f0e4',roof:'#3d4744',wood:'#6a7468',accent:'#a66c57',stone:'#a7b0a5',leaf:'#778c77',flower:'#cbd1be',grass:'#c3ccb7',field:'#a4b49a',water:'#a7c1b5',hill:'#a0afa1',night:false},
 {name:'冬日初雪',title:'雪落无声处',caption:'薄雪覆瓦，暖灯候人',bg:'#e8eef0',wall:'#edf0e9',roof:'#b7c6c5',wood:'#696a5b',accent:'#ba694e',stone:'#bdc9c8',leaf:'#8aaba1',flower:'#e4eae4',grass:'#dce4d9',field:'#cbd6c8',water:'#90b7b8',hill:'#c2d1cb',night:false,snow:true}
];
let styleIndex=0, generation=0, nightOverride=null, labels=true, rotating=false, topView=false, selected=null, busy=false;
let world, root, boat, moving=[], currentPalette, waterMaterial, waterGeo, basePositions, rainPoints, snowPoints;
let pickables=[], places=[], pinEls=[], materialCache=new Map(), sharedGeo=new Map(), currentSeed='';
let renderer,scene,camera,sun,hemi,fill,stars,nightLights=[],clock,lastStamp=0,frame=0,toastTimer;
let composer,aoPass,fxaaPass,liveTime=0,dynamics=true,walkers=[],birdFlock=[],smoke=[],riverPath=null,modelStudio=null,studioWorld=null,studioMixer=null;
let highQuality=false,dirty=true,rafPending=false,studioRequest=0,totalFrames=0,perfStart=0,perfFrames=0,submitTotal=0,sceneToken=0;
let visitorSim,siteObstacles=[],houseObstacles=[],compiledWorld,activeSiteDetail=null,detailArrivalToken=0;
const liveUniform={value:0};
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const viewport=$('#world'),canvas=$('#scene');
const cam={theta:.79,phi:.91,span:48,target:new THREE.Vector3(0,0,0),thetaGoal:.79,phiGoal:.91,spanGoal:48,targetGoal:new THREE.Vector3(0,0,0)};
const pointer=new THREE.Vector2(),raycaster=new THREE.Raycaster();
const _v=new THREE.Vector3();
function hash(str){let h=2166136261;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function mulberry(a){return()=>{let t=a+=0x6D2B79F5;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}
function geo(key,make){if(!sharedGeo.has(key))sharedGeo.set(key,make());return sharedGeo.get(key);}
function mat(color,opts={}){const c=new THREE.Color(color??'#ffffff');const key=c.getHexString()+JSON.stringify(opts);if(!materialCache.has(key))materialCache.set(key,new THREE.MeshStandardMaterial({color:c,roughness:.88,metalness:0,...opts}));return materialCache.get(key);}
function mesh(g,geometry,material,x=0,y=0,z=0){const m=new THREE.Mesh(geometry,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;g.add(m);return m;}
function box(g,w,h,d,x,y,z,m){const o=mesh(g,geo('box',()=>new THREE.BoxGeometry(1,1,1)),m,x,y,z);o.scale.set(w,h,d);return o;}
function cyl(g,rt,rb,h,x,y,z,m,n=10){return mesh(g,new THREE.CylinderGeometry(rt,rb,h,n),m,x,y,z);}
function sphere(g,r,x,y,z,m,n=8){return mesh(g,new THREE.SphereGeometry(r,n,Math.max(5,n-2)),m,x,y,z);}
function beam(g,a,b,r,m){const va=new THREE.Vector3(...a),vb=new THREE.Vector3(...b),len=va.distanceTo(vb);const o=mesh(g,geo('beam'+r,()=>new THREE.CylinderGeometry(r,r,1,6)),m);o.position.copy(va).add(vb).multiplyScalar(.5);o.scale.y=len;o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),vb.sub(va).normalize());return o;}
const ctx={THREE,mat,box,cyl,sphere,beam};
function toast(text){$('#toast').textContent=text;$('#toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),2600);}
function setPressed(id,on){$(id).setAttribute('aria-pressed',String(on));}
function safeDispose(object){if(!object)return;const seenG=new Set(),seenM=new Set(),textures=new Set();object.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.geometry&&!seenG.has(o.geometry)){if(![...sharedGeo.values()].includes(o.geometry)&&!window.BlenderAtlas.protectedGeometries.has(o.geometry))o.geometry.dispose();seenG.add(o.geometry);}if(o.material){for(const m of Array.isArray(o.material)?o.material:[o.material]){if(!seenM.has(m)&&!m.userData.blenderAsset){for(const key of ['map','bumpMap','normalMap'])if(m[key]&&!window.BlenderAtlas.protectedTextures.has(m[key]))textures.add(m[key]);m.dispose();seenM.add(m);}}}});textures.forEach(t=>t.dispose());}
function batchStatic(source){
 source.updateMatrixWorld(true);
 const buckets=new Map();
 source.traverse(o=>{if(!o.isMesh||!o.geometry||Array.isArray(o.material))return;
  const key=o.geometry.uuid+'|'+o.material.uuid;
  if(!buckets.has(key))buckets.set(key,{geometry:o.geometry,material:o.material,matrices:[]});
  buckets.get(key).matrices.push(o.matrixWorld.clone());
 });
 const compiled=new THREE.Group();
 for(const b of buckets.values()){
  const m=new THREE.InstancedMesh(b.geometry,b.material,b.matrices.length);
  b.matrices.forEach((matrix,i)=>m.setMatrixAt(i,matrix));m.instanceMatrix.needsUpdate=true;
  m.castShadow=true;m.receiveShadow=true;m.userData.assetName=b.material.userData.blenderAsset;m.computeBoundingSphere();compiled.add(m);applyWind(b.material);
 }
 return compiled;
}
function roundedShape(w,d,r){const s=new THREE.Shape(),x=-w/2,z=-d/2;s.moveTo(x+r,z);s.lineTo(x+w-r,z);s.quadraticCurveTo(x+w,z,x+w,z+r);s.lineTo(x+w,z+d-r);s.quadraticCurveTo(x+w,z+d,x+w-r,z+d);s.lineTo(x+r,z+d);s.quadraticCurveTo(x,z+d,x,z+d-r);s.lineTo(x,z+r);s.quadraticCurveTo(x,z,x+r,z);return s;}
function slab(g,shape,height,y,m){const e=new THREE.ExtrudeGeometry(shape,{depth:height,bevelEnabled:false,curveSegments:8});e.rotateX(Math.PI/2);e.translate(0,y,0);return mesh(g,e,m);}
function ribbon(g,points,width,y,m){const p=[],idx=[];for(let i=0;i<points.length;i++){
 const a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz)||1;
 p.push(points[i][0]-dz/len*width/2,y,points[i][1]+dx/len*width/2,points[i][0]+dz/len*width/2,y,points[i][1]-dx/len*width/2);
 if(i<points.length-1){const k=i*2;idx.push(k,k+2,k+1,k+1,k+2,k+3);}}
 const uv=[];for(let i=0;i<p.length;i+=3)uv.push(p[i],p[i+2]);
 const ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.Float32BufferAttribute(p,3));ge.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));ge.setIndex(idx);ge.computeVertexNormals();const o=mesh(g,ge,m);o.material.side=THREE.DoubleSide;return o;
}
function applyWind(material){
 if(material.userData.windReady)return;
 const n=material.name.toLowerCase(),asset=material.userData.blenderAsset;
 if(!['tree','bamboo','field'].includes(asset))return;
 if(!/leaf|foliage|canopy|rice|crown|grass/.test(n))return;
 material.userData.windReady=true;
 material.onBeforeCompile=shader=>{shader.uniforms.huleTime=liveUniform;shader.vertexShader='uniform float huleTime;\n'+shader.vertexShader;
  shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>\n float w=max(0.0,position.y-0.22);transformed.x+=sin(huleTime*1.25+position.x*1.7+position.z*.9)*min(w,.9)*.045;transformed.z+=cos(huleTime*.9+position.z*1.6)*min(w,.8)*.028;`);
 };material.customProgramCacheKey=()=>asset+'-wind-v2';
}
function groundMat(color,type='grass'){
 const size=256,c=document.createElement('canvas');c.width=c.height=size;const cc=c.getContext('2d'),data=cc.createImageData(size,size),rng=mulberry(845);
 for(let i=0;i<data.data.length;i+=4){const noise=rng()*.25+.75;data.data[i]=noise*255;data.data[i+1]=noise*255;data.data[i+2]=noise*247;data.data[i+3]=255;}cc.putImageData(data,0,0);
 if(type==='stone'){cc.fillStyle='#777f72';cc.fillRect(0,0,size,size);for(let row=0;row<4;row++)for(let col=-1;col<4;col++){const x=col*85+(row%2)*42,y=row*64;cc.fillStyle=['#bab7a5','#a6aa9a','#b1b0a0','#c0bba9'][(row+col+8)%4];cc.fillRect(x+2,y+2,81,60);}}
 const texture=new THREE.CanvasTexture(c);texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.repeat.set(type==='stone'?.38:8,type==='stone'?.38:8);texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=2;
 return new THREE.MeshStandardMaterial({color,map:texture,roughness:.98,bumpMap:texture,bumpScale:.035});
}
function waterShader(material){
 material.userData.water=true;
 material.onBeforeCompile=shader=>{shader.uniforms.huleTime=liveUniform;
  shader.vertexShader='varying vec3 huleWaterPos;\n'+shader.vertexShader;
  shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nhuleWaterPos=position;');
  shader.fragmentShader='uniform float huleTime;varying vec3 huleWaterPos;\n'+shader.fragmentShader;
  shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>\n float wx=huleWaterPos.x;float wz=huleWaterPos.z;float tm=huleTime;normal=normalize(normal+vec3(sin(wx*8.0+wz*3.0+tm*1.6)*.13,cos(wx*5.0-wz*7.0+tm)*.1,0.0));`);
  shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>\n float glint=pow(max(0.,sin(huleWaterPos.x*9.+huleWaterPos.z*4.+huleTime*1.8)),14.);float small=sin(huleWaterPos.z*18.-huleTime*1.9+sin(huleWaterPos.x*7.));diffuseColor.rgb+=vec3(.012,.018,.015)*glint;diffuseColor.rgb*=.98+small*.02;`);
 };material.customProgramCacheKey=()=> 'hule-water-v3';
}
function addModel(type,x,z,rotation,scale,rng,palette,opts={}){
 const factory=window.VillageModels[type];if(!factory)throw new Error('模型未载入：'+type);
 const obj=factory(ctx,{rng,palette,...opts});obj.rotation.y=rotation||0;obj.scale.setScalar(scale||1);const localBounds=new THREE.Box3().setFromObject(obj);obj.position.set(x,.145-localBounds.min.y,z);root.add(obj);return obj;
}
function addPlace(type,x,z,rot,scale,rng,palette,data){
 const obj=addModel(type,x,z,rot,scale,rng,palette);
 const bounds=new THREE.Box3().setFromObject(obj),center=bounds.getCenter(new THREE.Vector3()),size=bounds.getSize(new THREE.Vector3());
 const proxy=new THREE.Mesh(new THREE.BoxGeometry(size.x,size.y,size.z),new THREE.MeshBasicMaterial({visible:false}));proxy.position.copy(center);proxy.userData.place=data.id;pickables.push(proxy);
 const entrance=data.id==='bridge'?new THREE.Vector3(bounds.min.x-.65,.18,z):new THREE.Vector3(x,.18,bounds.max.z+.85);
 const place={...data,position:center.clone(),origin:new THREE.Vector3(x,.145,z),entrance,pin:new THREE.Vector3(x,bounds.max.y+.55,z),bounds};places.push(place);siteObstacles.push({id:data.id,bounds:bounds.clone()});
 return obj;
}
function buildTerrain(rng,p){
 const stone=groundMat(p.stone,'stone'),grass=groundMat(p.grass),earth=mat(new THREE.Color(p.stone).multiplyScalar(.78)),darkEarth=mat(new THREE.Color(p.stone).multiplyScalar(.63));
 slab(root,roundedShape(56,48,3.6),.58,-.48,darkEarth);
 slab(root,roundedShape(55.7,47.7,3.5),.42,-.10,earth);
 const bend=.65+rng()*.35,phase=rng()*6.28;
 const riverX=z=>(Math.sin(z*.13+phase)-Math.sin(phase))*bend+Math.sin(z*.27)*.18;
 const zs=Array.from({length:81},(_,i)=>-23.7+i*47.4/80),half=1.55;
 const halfAt=z=>half+2.65*Math.exp(-z*z/18);
 for(const side of [-1,1]){
  const shape=new THREE.Shape();const pts=zs.map(z=>[riverX(z)+side*halfAt(z),z]);
  shape.moveTo(...pts[0]);for(const a of pts.slice(1))shape.lineTo(...a);
  const edge=side*27.83;shape.lineTo(edge,23.7);shape.lineTo(edge,-23.7);shape.closePath();
  const ground=slab(root,shape,.22,.12,grass),a=ground.geometry.attributes.position,uv=new Float32Array(a.count*2);for(let i=0;i<a.count;i++){uv[i*2]=(a.getX(i)+28)/56;uv[i*2+1]=(a.getZ(i)+24)/48;}ground.geometry.setAttribute('uv',new THREE.BufferAttribute(uv,2));
  // Low dressed stone quay with interrupted reeds, seams and flagstones.
  for(let i=0;i<zs.length-1;i++){
   const z=(zs[i]+zs[i+1])/2,x=riverX(z)+side*(halfAt(z)+.12),a=riverX(zs[i+1])-riverX(zs[i])+side*(halfAt(zs[i+1])-halfAt(zs[i])),length=Math.hypot(a,zs[i+1]-zs[i]);
   const m=box(root,.32,.4,length+.04,x,-.04,z,stone);m.rotation.y=Math.atan2(a,zs[i+1]-zs[i]);
   if(i%4===0){const stoneCap=box(root,.48,.08,length+.06,x,.18,z,mat(new THREE.Color(p.stone).multiplyScalar(1.12)));stoneCap.rotation.y=m.rotation.y;}
  }
  const path=zs.map(z=>[riverX(z)+side*(halfAt(z)+1.45),z]);ribbon(root,path,1.85,.145,stone);
  for(let i=1;i<zs.length-1;i++){
   const z=zs[i],x=riverX(z)+side*(halfAt(z)+1.45);
   for(let k=-1;k<=1;k++){
    const t=box(root,.46,.018,.32,x+k*.57+((i%2)*.18),.162,z,mat(new THREE.Color(p.stone).multiplyScalar(.94+(i%3)*.03)));t.rotation.y=-Math.cos(z*.15+phase)*bend*.15;
   }
  }
 }
 const riverPts=zs.map(z=>[riverX(z),z]);
 waterMaterial=new THREE.MeshStandardMaterial({color:new THREE.Color(p.water).multiplyScalar(.64),roughness:.31,metalness:.12,transparent:true,opacity:.97,side:THREE.DoubleSide,envMapIntensity:.24});waterShader(waterMaterial);
 const water=ribbon(world,riverPts,half*2,-.07,waterMaterial);water.castShadow=false;waterGeo=water.geometry;
 const waterPositions=waterGeo.attributes.position;for(let i=0;i<zs.length;i++){waterPositions.setXYZ(i*2,riverX(zs[i])-halfAt(zs[i]),-.07,zs[i]);waterPositions.setXYZ(i*2+1,riverX(zs[i])+halfAt(zs[i]),-.07,zs[i]);}waterGeo.computeVertexNormals();basePositions=waterGeo.attributes.position.array.slice();
 // Slate crossings between the lane and each courtyard.
 for(const z of [-17,-3,10,20])for(const side of [-1,1])ribbon(root,[[riverX(z)+side*(halfAt(z)+1.5),z],[side*24,z]],1.6,.15,stone);
 for(const side of [-1,1])ribbon(root,[[riverX(3)+side*(halfAt(3)+1.45),3],[side*7.75,3],[side*7.75,0],[side*7,0]],1.6,.153,stone);
 for(const side of [-1,1])ribbon(root,[[side*24,-22],[side*24,22]],1.5,.15,stone);
 // Textured edge rubble, grasses and small local boulders.
 for(let i=0;i<36;i++){
  const x=(rng()-.5)*42,z=(rng()-.5)*34;
  if(Math.abs(x-riverX(z))<halfAt(z)+.8)continue;
  const r=.08+rng()*.18,m=sphere(root,r,x,.13+r*.25,z,stone,5);m.scale.set(1.5,.5,1);
 }
 riverPath={riverX,half,halfAt,zs,surfaceMaterials:[grass]};return riverPath;
}
function atmosphere(rng,p){
 // Sparse drifting weather is separate from static geometry.
 const count=p.rain?400:p.snow?220:90,pts=new Float32Array(count*3);
 for(let i=0;i<count;i++){pts[i*3]=(rng()-.5)*38;pts[i*3+1]=rng()*14;pts[i*3+2]=(rng()-.5)*32;}
 let material;
 if(p.rain)material=new THREE.PointsMaterial({color:'#d4e7e5',size:.045,transparent:true,opacity:.65,depthWrite:false});
 else if(p.snow)material=new THREE.PointsMaterial({color:'#ffffff',size:.085,transparent:true,opacity:.85,depthWrite:false});
 else material=new THREE.PointsMaterial({color:p.night?'#f8cf72':'#e4d999',size:p.night?.055:.04,transparent:true,opacity:p.night?.8:.35,depthWrite:false});
 const ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.BufferAttribute(pts,3));stars=new THREE.Points(ge,material);world.add(stars);
}
function scatterLandscape(rng,p,land,homeSpots){
 const treeSpots=[];
 for(let i=0;i<420&&treeSpots.length<26;i++){
  let x=(rng()-.5)*50,z=(rng()-.5)*43;
  if(Math.abs(Math.abs(x)-24)<1.3)continue;
  if([-17,-3,10,20].some(zz=>Math.abs(z-zz)<1.2))continue;
  if(places.some(a=>Math.sign(x)===Math.sign(a.entrance.x)&&Math.abs(z-a.entrance.z)<1.5&&Math.abs(x)<Math.abs(a.entrance.x)+1))continue;
  if(Math.abs(x-land.riverX(z))<land.halfAt(z)+3.1||homeSpots.some(a=>Math.hypot(x-a[0],z-a[1])<2.5))continue;
  if(places.some(a=>Math.abs(x-a.position.x)<(a.bounds.max.x-a.bounds.min.x)/2+1&&Math.abs(z-a.position.z)<(a.bounds.max.z-a.bounds.min.z)/2+1))continue;
  if(Math.abs(Math.abs(x)-18)<3.2&&Math.abs(z-10)<3)continue;
  if(treeSpots.some(a=>Math.hypot(x-a[0],z-a[1])<1.8))continue;
  treeSpots.push([x,z]);
 }
 for(const [x,z] of treeSpots)addModel('tree',x,z,rng()*Math.PI*2,.65+rng()*.45,rng,p,{snow:p.snow});
 // Low-contrast mountain silhouettes, layered behind the settlement.
 for(let layer=2;layer>=0;layer--)for(let i=0;i<6;i++){
  const color=new THREE.Color(p.hill).lerp(new THREE.Color(p.bg),.25+layer*.19);
  const mountainMat=new THREE.MeshBasicMaterial({color,fog:false});mountainMat.userData.mountainLayer=layer;
  const mountain=mesh(root,geo('mountain',()=>new THREE.SphereGeometry(1,18,12)),mountainMat,(i-2.5)*10+(layer%2)*3,-3.2,-28-layer*6);
  mountain.scale.set(8+layer,5+((i*3+layer)%4)*.6,4+layer*.4);mountain.castShadow=false;
 }
 for(const side of [-1,1]){
  const x=side*18,z=17;
  if(window.VillageModels.field)addModel('field',x,z,side*.15,.75,rng,p,{snow:p.snow});
  else{
   box(root,4.2,.07,3.4,x,.16,z,mat(p.field));
   for(let i=0;i<8;i++)for(let j=0;j<6;j++){
    const stalk=cyl(root,.025,.035,.25,x-1.7+i*.48,.3,z-1.3+j*.47,mat(p.field),5);sphere(root,.075,stalk.position.x,.46,stalk.position.z,mat(p.flower),5);
   }
  }
 }
 if(window.VillageModels.bamboo)for(const side of [-1,1])addModel('bamboo',side*25,-13,0,.8,rng,p);
 addVillageComposition(rng,p,land);
}
function createPlaces(rng,p,land){
 const cx=land.riverX(0);
 addPlace('bridge',cx,0,0,1,rng,p,{id:'bridge',name:'石桥听溪',type:'山水节点 / RIVERSIDE',description:'穿过镂空石拱与雕花栏杆，在桥上看水流与小舟。这里连接两岸的文化体验路线。',icon:'top'});
 addPlace('workshop',-11,6,0,1,rng,p,{id:'workshop',name:'三灯工坊',type:'非遗院落',description:'侧廊存放材料，中央留下操作和交流空间。亲手蒙纸、装尾、点灯，带走自己的小鱼灯。'});
 addPlace('banquet',11,6,0,1,rng,p,{id:'banquet',name:'百家长桌宴',type:'民俗街宴',description:'餐桌与厨务分区，临街通路持续开放。选餐、入席、上菜，在围桌交流中认识本地生活。'});
 addPlace('gate',-11,18,0,1,rng,p,{id:'gate',name:'胡乐入街口',type:'街巷门户',description:'签到、领手册，在入口庭院认识游览路线。自行车停在侧边，中央门洞与居民通道保持畅通。'});
 addPlace('pavilion',11,-16,0,.9,rng,p,{id:'pavilion',name:'临溪茶亭',type:'临水园亭',description:'沿石阶和瓦廊来到茶亭，树石与荷池集中在边缘。这里提供安静的休憩和临水观看空间。'});
 addPlace('market',13,-5,0,1,rng,p,{id:'market',name:'乡野小集',type:'本地市集',description:'茶点、果蔬、陶器和竹编各有位置；货物收在摊边，中央小巷留给人们慢慢走。'});
 addPlace('sketch_courtyard',-13,-6,0,1,rng,p,{id:'sketch_courtyard',name:'写生院落',type:'青年艺术空间',description:'画架沿侧廊和院墙布置，中央留出观看与交流的空地。观察光影，选一角粉墙黛瓦落笔。'});
 addPlace('plaza',-10,-16,0,1,rng,p,{id:'plaza',name:'三灯民俗广场',type:'公共活动空间',description:'小灯队在开放前场集合，坐凳、灯架与可回收河灯水槽沿边缘布置，维持连续通行。'});
}
function addVillageComposition(rng,p,land){
 const plaster=mat('#d6d4bf'),slate=mat('#526765'),stone=mat('#b4ad97'),wood=mat('#7a6245'),leaf=mat('#74895d');
 // Productive plots are beyond the resident side lanes; the public walk remains open.
 for(const side of [-1,1])for(const z of [-9,5,12])addModel('vegetable_plot',side*26,z,Math.PI/2,1,rng,p);
 const gardenBlocks=[...siteObstacles,...houseObstacles];let dryingYards=0;
 for(const [x,z] of [[-15.5,22],[15.5,22],[-16.8,10],[16.8,10]]){
  const footprint=new THREE.Box3(new THREE.Vector3(x-1.95,.13,z-1.65),new THREE.Vector3(x+1.95,1.1,z+1.65));
  if(gardenBlocks.some(r=>r.bounds.intersectsBox(footprint)))continue;
  addModel('drying_yard',x,z,0,1,rng,p);dryingYards++;
 }
 document.body.dataset.groundProps=JSON.stringify({vegetablePlots:6,dryingYards,placement:'outside-public-paths'});
 // Low wall segments connect the building clusters without closing the street.
 for(const side of [-1,1])for(const z of [-12,0,12]){
  const x=side*17.1;box(root,.27,.72,2.3,x,.51,z,plaster);box(root,.4,.1,2.45,x,.9,z,slate);
  for(const zz of [z-1.1,z+1.1]){box(root,.42,.88,.42,x,.59,zz,plaster);box(root,.52,.12,.52,x,1.09,zz,slate);}
 }
 // The paving in front of each destination joins the public walk, not its walls.
 for(const place of places){if(place.id==='bridge')continue;
  const e=place.entrance,side=e.x<0?-1:1,riverEdge=land.riverX(e.z)+side*(land.halfAt(e.z)+1.45);
  if(Math.abs(e.z)<2.5)ribbon(root,[[land.riverX(-3)+side*(land.halfAt(-3)+1.45),-3],[side*8,-3],[side*8,e.z],[e.x,e.z]],1.7,.151,stone);
  else ribbon(root,[[riverEdge,e.z],[e.x,e.z]],1.7,.151,stone);
  const pad=box(root,Math.min(6.5,place.bounds.max.x-place.bounds.min.x+.8),.025,1.45,e.x,.158,e.z-.25,stone);pad.receiveShadow=true;
 }
 // Foreground framing is low, sparse and does not obstruct the entrance.
 for(const side of [-1,1])for(let i=0;i<10;i++){
  const x=side*(3.5+rng()*1.1),z=18+i*.5;
  for(let k=0;k<3;k++)beam(root,[x+k*.09,.15,z],[x+(k-1)*.18,.65+rng()*.55,z+.15],.018,leaf);
 }
 // Edge seating: legs have explicit stone pads and all ends meet their supports.
 for(const [x,z] of [[-4,12],[4,12],[-4,-8],[4,-9]]){
  box(root,1.45,.11,.48,x,.6,z,wood);
  for(const dx of [-.53,.53]){box(root,.18,.36,.31,x+dx,.36,z,stone);box(root,.28,.06,.4,x+dx,.16,z,stone);}
 }
 // A few shared contact-shadow decals anchor foundations without live shadow passes.
 const c=document.createElement('canvas');c.width=c.height=64;const cc=c.getContext('2d'),gr=cc.createRadialGradient(32,32,7,32,32,31);gr.addColorStop(0,'rgba(45,58,39,.18)');gr.addColorStop(1,'rgba(45,58,39,0)');cc.fillStyle=gr;cc.fillRect(0,0,64,64);const texture=new THREE.CanvasTexture(c);
 const material=new THREE.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
 for(const p0 of places){if(p0.id==='bridge')continue;const sh=new THREE.Mesh(new THREE.PlaneGeometry(1,1),material);sh.rotation.x=-Math.PI/2;sh.position.set(p0.position.x,.149,p0.position.z);sh.scale.set(p0.bounds.max.x-p0.bounds.min.x+1.6,p0.bounds.max.z-p0.bounds.min.z+1.6,1);root.add(sh);}
}
function addLife(rng,p,land){
 boat=window.VillageModels.boat(ctx,{rng,palette:p});boat.position.set(land.riverX(-4),-.25,-4);boat.rotation.y=.15;world.add(boat);
 if(window.VillageModels.person){
  for(let i=0;i<3;i++){
   const z=-11+rng()*22,side=i%2?1:-1,x=land.riverX(z)+side*(land.half+1.4);
 const obj=window.VillageModels.person(ctx,{rng,palette:p});obj.position.set(side*24,.16,z);obj.scale.setScalar(1.45+rng()*.16);world.add(obj);const mixer=new THREE.AnimationMixer(obj);for(const clip of obj.userData.animations||[])mixer.clipAction(clip).play();mixer.setTime(rng()*2);walkers.push({object:obj,mixer,z,side,speed:.12+rng()*.16,phase:rng()*6.28});
  }
 }
 // Small flock of swallows: world-space orbit with genuinely flapping wings.
 const birdMat=mat('#36443e');
 for(let i=0;i<7;i++){
  const g=new THREE.Group(),left=box(g,.32,.018,.08,-.17,0,0,birdMat),right=box(g,.32,.018,.08,.17,0,0,birdMat);sphere(g,.048,0,0,0,birdMat,8);world.add(g);birdFlock.push({g,left,right,phase:rng()*6.28,r:7+rng()*6,y:5.5+rng()*2});
 }
 const texCanvas=document.createElement('canvas');texCanvas.width=64;texCanvas.height=64;const tc=texCanvas.getContext('2d'),grad=tc.createRadialGradient(32,32,2,32,32,32);grad.addColorStop(0,'#fff');grad.addColorStop(1,'#fff0');tc.fillStyle=grad;tc.fillRect(0,0,64,64);const smokeTex=new THREE.CanvasTexture(texCanvas);
 for(const spot of [[-11,-8],[11,11]])for(let i=0;i<5;i++){
  const m=new THREE.SpriteMaterial({map:smokeTex,color:'#d6d1bb',transparent:true,opacity:.14,depthWrite:false});const spr=new THREE.Sprite(m);spr.position.set(spot[0],3.4+i*.3,spot[1]);spr.scale.setScalar(.4+i*.12);world.add(spr);smoke.push({spr,x:spot[0],z:spot[1],phase:i/5});
 }
 if(window.VillageModels.lantern){
  for(let i=0;i<3;i++){
   const plaza=places.find(a=>a.id==='plaza'),x=plaza.origin.x+3.27+(i-1)*.32,z=plaza.origin.z+2;
   const o=window.VillageModels.lantern(ctx,{rng,palette:p});o.position.set(x,.145+.705-.0195*.65,z);o.scale.setScalar(.65);world.add(o);moving.push({object:o,baseY:o.position.y,phase:rng()*6.28});
  }
 }
 // Delicate ripples and tiny reeds at the river mouth.
 for(let i=0;i<22;i++){
  const z=(rng()-.5)*27,x=land.riverX(z)+(rng()-.5)*2.5;
  const torus=new THREE.Mesh(new THREE.TorusGeometry(.09+rng()*.18,.009,3,20),mat(new THREE.Color(p.water).lerp(new THREE.Color('#ffffff'),.35),{transparent:true,opacity:.4}));torus.rotation.x=-Math.PI/2;torus.position.set(x,-.055,z);root.add(torus);
 }
}
function updateTheme(){
 const p=currentPalette,isNight=nightOverride===null?p.night:nightOverride;
 document.body.classList.toggle('night-ui',isNight);
 const bg=new THREE.Color(isNight?'#172b30':p.bg);
 scene.background=bg;scene.fog=new THREE.Fog(bg,p.rain?72:94,p.rain?126:158);viewport.style.background=bg.getStyle();
 sun.color.set(isNight?'#b6cbd5':p.rain?'#e0e9e0':'#fff2d4');sun.intensity=isNight?.8:p.rain?2.3:3.1;
 hemi.intensity=isNight?.43:p.rain?1.3:.9;hemi.color.set(isNight?'#bdc9c1':'#f2f5e9');hemi.groundColor.set(isNight?'#647960':'#b4bd9d');
 fill.intensity=isNight?.3:.4;
 renderer.toneMappingExposure=isNight?.93:1.02;
 setPressed('#dayBtn',isNight);
 if(waterMaterial){waterMaterial.emissive.set(isNight?'#103a3d':'#000000');waterMaterial.emissiveIntensity=.3;}
 if(stars){stars.material.opacity=isNight?.8:p.rain?.6:p.snow?.8:.25;}
 nightLights.forEach(l=>{l.visible=!!(isNight&&highQuality);l.intensity=l.visible?12:0;});
 const seen=new Set();
 world.traverse(o=>{if(!o.isMesh||!o.material||seen.has(o.material))return;const m=o.material;seen.add(m);
  if(m.userData.mountainLayer!==undefined){const layer=m.userData.mountainLayer;m.color.set(isNight?'#35564e':p.hill).lerp(bg,.25+layer*.19);return;}
  if(!m.isMeshStandardMaterial)return;
  if(m.userData.blenderAsset)m.envMapIntensity=isNight?.18:.55;
  if(m===waterMaterial)return;
  if(!m.userData.daylight)m.userData.daylight={emissive:m.emissive.clone(),intensity:m.emissiveIntensity};
  const base=m.userData.daylight,c=m.color;
  if(isNight&&(base.emissive.getHex()>0||(c.r>c.g*1.55&&c.r>c.b*1.8))){m.emissive.set('#dc6e23');m.emissiveIntensity=base.emissive.getHex()>0?1.2:.8;}
  else if(isNight&&c.getHexString()==='6e8989'){m.emissive.set('#e4ad54');m.emissiveIntensity=.75;}
  else{m.emissive.copy(base.emissive);m.emissiveIntensity=base.intensity;}
 });
}
function updateUI(){
 const p=currentPalette;$('#mapTitle').textContent=p.title;$('#sceneCaption').textContent=p.caption;$('#styleTag').textContent=p.name;
 $('#houseCount').textContent=$('#density').value;$('#nodeCount').textContent=places.length;
 $('#mapSubtitle').textContent='BLENDER CRAFTED · SEED '+currentSeed;
 $$('.style-btn').forEach(b=>{const on=Number(b.dataset.style)===styleIndex;b.classList.toggle('selected',on);b.setAttribute('aria-pressed',String(on));});
 $('#placeList').innerHTML=places.map((p,i)=>`<button class="place-item" data-place="${p.id}"><span>0${i+1}</span>${p.name}</button>`).join('');
 $('#placeList').querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{selectPlace(b.dataset.place);if(innerWidth<761)$('#settings').classList.remove('open');}));
 $('#pinLayer').innerHTML=places.map(p=>`<button class="map-pin" data-place="${p.id}" aria-label="查看${p.name}">${p.name}</button>`).join('');
 pinEls=$$('#pinLayer button');pinEls.forEach(b=>b.addEventListener('click',()=>selectPlace(b.dataset.place)));
}
async function generate(mode='new'){
 if(busy)return;busy=true;document.body.dataset.ready='false';$('#generateBtn').disabled=true;$$('.style-btn').forEach(b=>b.disabled=true);$('#density').disabled=true;$('#loading').classList.remove('gone');$('#loadingText').textContent=generation?'正在重新安放村落':'正在铺开一方山水';
 studioRequest++;sceneToken++;detailArrivalToken++;activeSiteDetail=null;
 if(modelStudio){scene.remove(modelStudio);modelStudio=null;studioMixer=null;world.visible=true;}
 delete document.body.dataset.inspectedModel;
 delete document.body.dataset.activeSiteDetail;
 await new Promise(r=>requestAnimationFrame(()=>setTimeout(r,30)));
 try{
  if(mode==='new'){
   styleIndex=(styleIndex+1+Math.floor(Math.random()*5))%STYLES.length;
   const words=['山','水','灯','桥'];const bytes=new Uint32Array(1);crypto.getRandomValues(bytes);$('#seed').value='HL-'+bytes[0].toString(36).slice(0,7).toUpperCase();
  }
  currentSeed=$('#seed').value.trim()||'HULE-2026';$('#seed').value=currentSeed;
  const rng=mulberry(hash(currentSeed)),p={...STYLES[styleIndex]};
  // Seed-derived subtle material changes make each world visually its own.
  const tint=.97+rng()*.06;
  for(const key of ['grass','leaf','field'])p[key]='#'+new THREE.Color(p[key]).multiplyScalar(tint).getHexString();
  currentPalette=p;nightOverride=null;selected=null;moving=[];walkers=[];birdFlock=[];smoke=[];liveTime=0;modelStudio=null;studioWorld=null;siteObstacles=[];houseObstacles=[];viewport.classList.remove('studio-view');$('#studioReturn').hidden=true;$('#inspector').hidden=true;pickables.forEach(o=>{o.geometry.dispose();o.material.dispose();});pickables=[];places=[];
  if(world){scene.remove(world);safeDispose(world);}materialCache=new Map();window.pruneModelStyles(p.name);
  world=new THREE.Group();root=new THREE.Group();scene.add(world);
  const land=buildTerrain(rng,p);
  createPlaces(rng,p,land);
  const density=Number($('#density').value),spots=[];
  const candidates=[];
  for(const side of [-1,1])for(const xoff of [20.4])for(const z of [-20,-16,-12,-8,-4,0,4,8,12,16,20]){
   const x=side*xoff+(rng()-.5)*.3,zz=z+(rng()-.5)*.3;
   if(places.some(a=>Math.abs(x-a.position.x)<(a.bounds.max.x-a.bounds.min.x)/2+1.3&&Math.abs(zz-a.position.z)<(a.bounds.max.z-a.bounds.min.z)/2+1.5))continue;
   if(Math.abs(Math.abs(x)-18)<4&&Math.abs(zz-17)<3.3)continue;
   candidates.push([x,zz,side]);
  }
  for(const x of [-23,-18,-14,-10,-6,6,10,14,18,23])candidates.push([x,-22,x<0?-1:1]);
  // Seeded shuffle changes both courtyard placement and orientation.
  for(let i=candidates.length-1;i>0;i--){let j=Math.floor(rng()*(i+1));[candidates[i],candidates[j]]=[candidates[j],candidates[i]];}
  // Fill only genuinely free slots; no overlapping random fallback buildings.
  for(let attempt=0;candidates.length<density&&attempt<2000;attempt++){
   const side=attempt%2?1:-1,x=side*(5.9+rng()*14),z=-15.3+rng()*30.6;
   if(candidates.some(a=>Math.abs(x-a[0])<2.65&&Math.abs(z-a[1])<3.4))continue;
   if(places.some(a=>Math.abs(x-a.position.x)<(a.bounds.max.x-a.bounds.min.x)/2+1.3&&Math.abs(z-a.position.z)<(a.bounds.max.z-a.bounds.min.z)/2+1.5))continue;
   if(Math.abs(Math.abs(x)-18)<3&&Math.abs(z-10)<2.7)continue;
   if(Math.abs(x)>17.5&&z< -13)continue;
   candidates.push([x,z,side]);
  }
  if(candidates.length<density)throw new Error('可用地块不足，请降低村落规模');
  for(let i=0;i<density;i++){
   const [x,z,side]=candidates[i],scale=.60+rng()*.13;
   const home=addModel('house',x,z,0,scale,rng,p);houseObstacles.push({id:'house',bounds:new THREE.Box3().setFromObject(home)});spots.push([x,z]);
  }
  scatterLandscape(rng,p,land,spots);addLife(rng,p,land);
  window.HuleGround.build(THREE,land,places,houseObstacles,p);
  const compiled=batchStatic(root);compiledWorld=compiled;world.add(compiled);root=null;
  nightLights=places.filter(p=>p.id!=='bridge').map(p=>{const l=new THREE.PointLight('#ffb04f',0,8,1.7);l.position.copy(p.position).setY(2.1);world.add(l);return l;});
  atmosphere(rng,p);
  visitorSim.bindWorld({world,land,places,palette:p,obstacles:[...siteObstacles,...houseObstacles]});
  world.userData.seed=currentSeed;world.userData.style=styleIndex;world.userData.signature=hash(currentSeed+':'+styleIndex+':'+density);
  document.body.dataset.seed=currentSeed;document.body.dataset.style=String(styleIndex);document.body.dataset.signature=String(world.userData.signature);document.body.dataset.generation=String(generation+1);
  document.body.dataset.homes=JSON.stringify(spots.map(a=>a.map(n=>Number(n.toFixed(4)))));
  document.body.dataset.ready='true';
  updateUI();updateTheme();resetCamera(false);generation++;
  const triangles=compiled.children.reduce((n,o)=>n+(o.geometry.index?.count??o.geometry.attributes.position.count)/3*(o.count||1),0);
  window.HuleAtlas.state={seed:currentSeed,style:styleIndex,houses:density,signature:world.userData.signature,places:places.map(p=>({id:p.id,x:p.position.x,z:p.position.z})),triangles};
  document.body.dataset.worldTriangles=String(triangles);renderer.shadowMap.needsUpdate=true;invalidate();
  renderScene();
  $('#loading').classList.add('gone');
 }catch(e){showLoadError('村落场景生成失败','请重新尝试。若问题持续，请按 F12 打开控制台，截取第一条红色报错。',e);}
 finally{busy=false;$('#generateBtn').disabled=false;$$('.style-btn').forEach(b=>b.disabled=false);$('#density').disabled=false;invalidate();}
}
function resetCamera(instant=false){
 if(modelStudio){frameStudio();return;}
 cam.thetaGoal=.64;cam.phiGoal=.97;cam.spanGoal=Math.max(76,85/(viewport.clientWidth/viewport.clientHeight));cam.targetGoal.set(innerWidth<761?0:5,.5,innerWidth<761?-3:-6);topView=false;setPressed('#topBtn',false);
 if(instant||reduced){cam.theta=cam.thetaGoal;cam.phi=cam.phiGoal;cam.span=cam.spanGoal;cam.target.copy(cam.targetGoal);}
}
function selectPlace(id){
 if(modelStudio)leaveStudio();
 const p=places.find(p=>p.id===id);if(!p)return;selected=p;
 $('#detailType').textContent=p.type;$('#detailName').textContent=p.name;$('#detailText').textContent=p.description;$('#inspector').hidden=false;
 pinEls.forEach(el=>el.classList.toggle('selected',el.dataset.place===id));$$('.place-item').forEach(el=>el.classList.toggle('active',el.dataset.place===id));
 cam.targetGoal.copy(p.position).setY(.8);cam.spanGoal=Math.min(cam.spanGoal,34);rotating=false;setPressed('#rotateBtn',false);
}
async function detailAtDestination(id){
 if(busy||modelStudio)return;const request=++detailArrivalToken,token=sceneToken,p=places.find(x=>x.id===id);if(!p)return;
 try{await window.ensureDetailModel(id);}catch(e){console.warn('精细场景暂未载入',e);return;}
 if(request!==detailArrivalToken||token!==sceneToken||busy||modelStudio)return;
 if(activeSiteDetail){world.remove(activeSiteDetail);activeSiteDetail=null;}
 for(const o of compiledWorld.children)o.visible=true;
 const o=window.VillageModels[id](ctx,{palette:currentPalette,detail:true});const scale=id==='pavilion'?.9:1;o.scale.setScalar(scale);const bounds=new THREE.Box3().setFromObject(o);o.position.set(p.origin.x,.145-bounds.min.y,p.origin.z);world.add(o);activeSiteDetail=o;
 for(const m of compiledWorld.children)if(m.userData.assetName===id)m.visible=false;
 window.retainDetailModel(id);updateTheme();renderer.shadowMap.needsUpdate=true;document.body.dataset.activeSiteDetail=id;invalidate();
}
function zoom(factor){cam.spanGoal=THREE.MathUtils.clamp(cam.spanGoal*factor,5,110);}
let wasMobile=null;
function resize(){const w=viewport.clientWidth,h=viewport.clientHeight;renderer.setPixelRatio(Math.min(devicePixelRatio,highQuality?1.35:1));renderer.setSize(w,h,false);if(composer){composer.setSize(w,h);if(fxaaPass)fxaaPass.material.uniforms.resolution.value.set(1/(w*renderer.getPixelRatio()),1/(h*renderer.getPixelRatio()));}camera.updateProjectionMatrix();const mobile=innerWidth<761;if(modelStudio)frameStudio();else if(wasMobile!==null&&wasMobile!==mobile)resetCamera(true);wasMobile=mobile;invalidate();}
function updateCamera(dt){
 if(rotating&&!reduced)cam.thetaGoal+=dt*.10;
 const f=reduced?1:1-Math.exp(-dt*7);
 cam.theta+=(cam.thetaGoal-cam.theta)*f;cam.phi+=(cam.phiGoal-cam.phi)*f;cam.span+=(cam.spanGoal-cam.span)*f;cam.target.lerp(cam.targetGoal,f);
 const aspect=viewport.clientWidth/viewport.clientHeight,half=cam.span/2;
 camera.left=-half*aspect;camera.right=half*aspect;camera.top=half;camera.bottom=-half;camera.updateProjectionMatrix();
 const r=70;camera.position.set(cam.target.x+r*Math.sin(cam.phi)*Math.sin(cam.theta),cam.target.y+r*Math.cos(cam.phi),cam.target.z+r*Math.sin(cam.phi)*Math.cos(cam.theta));camera.lookAt(cam.target);
 if(frame%15===0){document.body.dataset.camera=JSON.stringify({span:+cam.span.toFixed(3),goal:+cam.spanGoal.toFixed(3),time:+liveTime.toFixed(2)});document.body.dataset.motion=JSON.stringify({time:+liveTime.toFixed(2),boat:boat?boat.position.toArray().map(x=>+x.toFixed(3)):[],walking:walkers[0]?walkers[0].object.position.toArray().map(x=>+x.toFixed(3)):[],playing:dynamics});document.body.dataset.drawCalls=String(renderer.info.render.calls);}
 $('#compassNeedle').style.transform=`rotate(${-cam.theta*180/Math.PI}deg)`;
}
function positionPins(){
 for(let i=0;i<places.length;i++){
  const v=_v.copy(places[i].pin).project(camera),el=pinEls[i];
  const x=(v.x+1)/2*viewport.clientWidth,y=(-v.y+1)/2*viewport.clientHeight;
  el.style.transform=`translate(${x}px,${y}px) translate(-50%,-100%)`;
  el.hidden=!!modelStudio||!labels||v.z>1||v.z< -1||x<0||x>viewport.clientWidth||y<5||y>viewport.clientHeight-70;
 }
}
function animate(ms){
 rafPending=false;if(!world||document.hidden)return;
 const cameraMoving=rotating||Math.abs(cam.span-cam.spanGoal)>.003||Math.abs(cam.theta-cam.thetaGoal)>.0001||Math.abs(cam.phi-cam.phiGoal)>.0001||cam.target.distanceToSquared(cam.targetGoal)>.00001;
 const active=dynamics&&!reduced&&(!modelStudio||!!studioMixer)||(!modelStudio&&visitorSim?.active);
 if(!dirty&&!cameraMoving&&!active)return;
 if(!dirty&&!cameraMoving&&ms-lastStamp<1000/30-1){requestFrame();return;}
 const dt=Math.min((ms-lastStamp)/1000||.016,.1);lastStamp=ms;dirty=false;updateCamera(dt);
 const t=liveTime;if(dynamics&&!reduced)liveTime+=dt;liveUniform.value=liveTime;
 if(!reduced&&dynamics&&!modelStudio){
  if(boat){const z=-8+Math.sin(t*.08)*3;boat.position.set(riverPath.riverX(z),-.25+Math.sin(t*.8)*.025,z);const d=riverPath.riverX(z+.05)-riverPath.riverX(z);boat.rotation.y=Math.atan2(d,.05);boat.rotation.z=Math.sin(t*.7)*.012;}
  walkers.forEach(w=>{let z=((w.z+t*w.speed*w.side+20)%40+40)%40-20;w.object.position.set(w.side*24,.16,z);w.object.rotation.y=w.side>0?0:Math.PI;w.mixer.update(dt*.75);});
  birdFlock.forEach(b=>{const a=t*.12+b.phase;b.g.position.set(Math.cos(a)*b.r,b.y+Math.sin(t*.5+b.phase)*.3,Math.sin(a)*b.r*.6);b.g.rotation.y=-a;const flap=Math.sin(t*8+b.phase)*.55;b.left.rotation.z=flap;b.right.rotation.z=-flap;});
  smoke.forEach(s=>{const age=(t*.1+s.phase)%1;s.spr.position.set(s.x+Math.sin(age*3+t*.1)*.25,3.6+age*2,s.z+age*.5);s.spr.scale.setScalar(.25+age*.8);s.spr.material.opacity=(1-age)*.12;});
  moving.forEach(item=>{item.object.position.y=item.baseY+Math.sin(t+item.phase)*.018;item.object.rotation.y=Math.sin(t*.2+item.phase)*.14;});
  if(waterGeo){const a=waterGeo.attributes.position.array;for(let i=0;i<a.length;i+=3)a[i+1]=basePositions[i+1]+Math.sin(basePositions[i]*2+t)*Math.cos(basePositions[i+2]*1.4+t*.7)*.017;waterGeo.attributes.position.needsUpdate=true;}
  if(stars){const a=stars.geometry.attributes.position.array;const p=currentPalette;for(let i=0;i<a.length;i+=3){a[i+1]-=dt*(p.rain?8:p.snow?.7:.05);if(a[i+1]<0)a[i+1]=14;if(!p.rain)a[i]+=Math.sin(t*.25+i)*dt*.03;}stars.geometry.attributes.position.needsUpdate=true;}
 }
 if(modelStudio&&dynamics&&studioMixer)studioMixer.update(dt*.75);
 if(!modelStudio)visitorSim?.update(dt);
 if(frame++%2===0)positionPins();renderScene();
 if(active||cameraMoving||dirty)requestFrame();
}
function requestFrame(){if(!rafPending){rafPending=true;requestAnimationFrame(animate);}}
function invalidate(){dirty=true;requestFrame();}
function renderScene(){
 if(!renderer||!scene||!camera)return;
 const start=performance.now();renderer.info.reset();
 if(highQuality&&composer)composer.render();else renderer.render(scene,camera);
 totalFrames++;perfFrames++;submitTotal+=performance.now()-start;
 const now=performance.now();
 if(now-perfStart>=1000){document.body.dataset.performance=JSON.stringify({fps:+(perfFrames*1000/(now-perfStart)).toFixed(1),submitMs:+(submitTotal/perfFrames).toFixed(2),drawCalls:renderer.info.render.calls,triangles:renderer.info.render.triangles,geometries:renderer.info.memory.geometries,quality:highQuality?'high':'balanced',frames:totalFrames});perfStart=now;perfFrames=0;submitTotal=0;}
 document.body.dataset.renderFrames=String(totalFrames);
 document.body.dataset.motion=JSON.stringify({time:+liveTime.toFixed(3),boat:boat?.position.toArray(),walking:walkers[0]?.object.position.toArray(),playing:dynamics});
}
function setQuality(on){
 highQuality=on;renderer.shadowMap.enabled=on;renderer.shadowMap.needsUpdate=true;
 if(on&&!composer){
  composer=new THREE.EffectComposer(renderer);composer.addPass(new THREE.RenderPass(scene,camera));
  aoPass=new THREE.SSAOPass(scene,camera,viewport.clientWidth,viewport.clientHeight);aoPass.kernelRadius=.48;aoPass.minDistance=.001;aoPass.maxDistance=.085;composer.addPass(aoPass);
  composer.addPass(new THREE.OutputPass());const fxaa={...THREE.FXAAShader,fragmentShader:THREE.FXAAShader.fragmentShader.replace(/-100\.0/g,'-16.0')};fxaaPass=new THREE.ShaderPass(fxaa);composer.addPass(fxaaPass);
 }
 setPressed('#qualityBtn',on);if(world)updateTheme();resize();invalidate();
}
function bindControls(){
 for(const event of ['pointerdown','pointermove','pointerup','wheel','keydown','click','input','change'])document.addEventListener(event,invalidate,{capture:true,passive:true});
 document.addEventListener('visibilitychange',()=>{lastStamp=performance.now();if(!document.hidden)invalidate();});
 visitorSim.bindUI();
 $('#generateBtn').onclick=()=>generate('new');
 $('#replayBtn').onclick=()=>{generate('replay');toast('已按当前种子与风格重建');};
 $('#seed').addEventListener('keydown',e=>{if(e.key==='Enter')generate('replay');});
 $$('.style-btn').forEach(b=>b.onclick=()=>{styleIndex=Number(b.dataset.style);generate('style');});
 $('#density').oninput=()=>{const n=Number($('#density').value);$('#densityOut').textContent=(n<16?'疏朗':n>20?'热闹':'适中')+' · '+n+'座';};
 $('#density').onchange=()=>generate('replay');
 $('#resetBtn').onclick=()=>{studioRequest++;if(!busy)$('#loading').classList.add('gone');if(modelStudio)leaveStudio();resetCamera();rotating=false;setPressed('#rotateBtn',false);toast('已回到村落全景');};
 $('#topBtn').onclick=()=>{topView=!topView;cam.phiGoal=topView?.045:.91;setPressed('#topBtn',topView);};
 $('#dayBtn').onclick=()=>{nightOverride=!(nightOverride===null?currentPalette.night:nightOverride);updateTheme();};
 $('#rotateBtn').onclick=()=>{rotating=!rotating;setPressed('#rotateBtn',rotating);};
 $('#labelsBtn').onclick=()=>{labels=!labels;setPressed('#labelsBtn',labels);positionPins();};
 $('#zoomInBtn').onclick=()=>zoom(.8);$('#zoomOutBtn').onclick=()=>zoom(1.25);
 $('#closeInspect').onclick=()=>{selected=null;$('#inspector').hidden=true;pinEls.forEach(e=>e.classList.remove('selected'));$$('.place-item').forEach(e=>e.classList.remove('active'));};
 $('#detailFocus').onclick=()=>{if(selected)showModel(selected.id);};
 $('#helpBtn').onclick=()=>$('#helpDialog').showModal();$('#closeHelp').onclick=$('#startExplore').onclick=()=>$('#helpDialog').close();
 $('#helpDialog').addEventListener('click',e=>{if(e.target===$('#helpDialog')){const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close();}});
 $('#mobileSettings').onclick=()=>{const on=$('#settings').classList.toggle('open');$('#mobileSettings').setAttribute('aria-expanded',String(on));};
 $('#exportBtn').onclick=exportPNG;
 $('#motionBtn').onclick=()=>{dynamics=!dynamics;setPressed('#motionBtn',dynamics);$('#motionBtn').title=dynamics?'暂停环境动态':'播放环境动态';};
 $('#qualityBtn').onclick=()=>{setQuality(!highQuality);toast(highQuality?'精细光影已开启，较弱设备建议关闭':'已切换为流畅画质');};
 $('#studioBtn').onclick=()=>{$('#studioDialog').showModal();};$('#studioClose').onclick=()=>$('#studioDialog').close();
 $$('#studioGrid button').forEach(b=>b.onclick=()=>{showModel(b.dataset.model);$('#studioDialog').close();});
 $('#studioReturn').onclick=leaveStudio;
 const pointers=new Map();let dragStart=null,lastDistance=0,moved=false;
 canvas.addEventListener('contextmenu',e=>e.preventDefault());
 canvas.addEventListener('pointerdown',e=>{canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});dragStart={x:e.clientX,y:e.clientY};moved=false;rotating=false;setPressed('#rotateBtn',false);if(pointers.size===2){const p=[...pointers.values()];lastDistance=Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y);}});
 canvas.addEventListener('pointermove',e=>{
  const prev=pointers.get(e.pointerId);if(!prev){if(e.pointerType==='mouse'&&frame%3===0)canvas.style.cursor=hitTest(e)?'pointer':'grab';return;}
  const dx=e.clientX-prev.x,dy=e.clientY-prev.y;if(dragStart&&Math.hypot(e.clientX-dragStart.x,e.clientY-dragStart.y)>4)moved=true;
  if(pointers.size===2){pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});const p=[...pointers.values()],dist=Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y);if(lastDistance>0)zoom(lastDistance/dist);lastDistance=dist;pan(dx*.5,dy*.5);}
  else{pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(e.buttons===2||e.shiftKey)pan(dx,dy);else{cam.thetaGoal-=dx*.006;cam.phiGoal=THREE.MathUtils.clamp(cam.phiGoal-dy*.005,.05,1.35);topView=false;setPressed('#topBtn',false);}}
 });
 function end(e){if(pointers.has(e.pointerId)&&!moved&&pointers.size===1){const hit=hitTest(e);if(hit)selectPlace(hit.userData.place);}pointers.delete(e.pointerId);lastDistance=0;}
 canvas.addEventListener('pointerup',end);canvas.addEventListener('pointercancel',e=>{pointers.delete(e.pointerId);lastDistance=0;});
 canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(e.deltaY*.001));},{passive:false});
 document.addEventListener('keydown',e=>{
  if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||$('#helpDialog').open)return;
  if(e.key==='r'||e.key==='R'){generate('new');e.preventDefault();}
  else if(e.code==='Space'&&e.target===canvas){$('#rotateBtn').click();e.preventDefault();}
  else if(e.key==='Home'){resetCamera();e.preventDefault();}
  else if(e.target===canvas){
   if(e.key==='ArrowLeft')cam.thetaGoal+=.18;else if(e.key==='ArrowRight')cam.thetaGoal-=.18;else if(e.key==='ArrowUp')cam.phiGoal=Math.max(.05,cam.phiGoal-.12);else if(e.key==='ArrowDown')cam.phiGoal=Math.min(1.35,cam.phiGoal+.12);else if(e.key==='+'||e.key==='=')zoom(.85);else if(e.key==='-')zoom(1.15);else return;e.preventDefault();
  }
 });
 new ResizeObserver(resize).observe(viewport);
}
function pan(dx,dy){const unit=cam.span/viewport.clientHeight;cam.targetGoal.x-=dx*unit*Math.cos(cam.theta)+dy*unit*Math.sin(cam.theta);cam.targetGoal.z+=dx*unit*Math.sin(cam.theta)-dy*unit*Math.cos(cam.theta);cam.targetGoal.x=THREE.MathUtils.clamp(cam.targetGoal.x,-20,20);cam.targetGoal.z=THREE.MathUtils.clamp(cam.targetGoal.z,-20,20);}
function hitTest(e){if(modelStudio)return null;const r=canvas.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);raycaster.setFromCamera(pointer,camera);for(const o of pickables)o.updateMatrixWorld();return raycaster.intersectObjects(pickables,false)[0]?.object;}
function exportPNG(){
 if(busy)return;renderScene();
 const out=document.createElement('canvas');out.width=canvas.width;out.height=canvas.height+125;const c=out.getContext('2d');c.fillStyle=scene.background.getStyle();c.fillRect(0,0,out.width,out.height);c.drawImage(canvas,0,0);
 const n=document.body.classList.contains('night-ui');c.fillStyle=n?'#e5dfcb':'#294635';const ratio=out.width/viewport.clientWidth;c.font=`${Math.round(22*ratio)}px serif`;c.fillText('胡乐造境 · '+$('#mapTitle').textContent,35*ratio,42*ratio);
 c.fillStyle=n?'#aab7ab':'#72816b';c.font=`${Math.round(10*ratio)}px sans-serif`;c.fillText('SEED '+currentSeed+'  /  '+currentPalette.name+'  /  胡乐老街概念生成，非实测地图',35*ratio,out.height-35);
 out.toBlob(blob=>{if(!blob){toast('保存失败，请重试');return;}const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`胡乐造境_${document.body.dataset.inspectedModel||currentSeed}_${currentPalette.name}.png`;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);toast('已保存这片山水');},'image/png');
}
async function showModel(name){
 if(busy||!window.BlenderAtlas.templates.has(name))return;
 detailArrivalToken++;if(activeSiteDetail){world.remove(activeSiteDetail);activeSiteDetail=null;for(const o of compiledWorld.children)o.visible=true;}
 const request=++studioRequest,token=sceneToken;
 $('#loading').classList.remove('gone');$('#loadingText').textContent='正在载入精细场景';
 try{await window.ensureDetailModel(name);}catch(e){if(request===studioRequest){$('#loading').classList.add('gone');toast('精细场景载入失败，请重试');}console.error(e);return;}
 if(request!==studioRequest||token!==sceneToken||busy)return;
 $('#loading').classList.add('gone');
 if(modelStudio)leaveStudio();
 window.retainDetailModel(name);
 studioWorld=world;studioWorld.visible=false;
 viewport.classList.add('studio-view');
 const g=new THREE.Group(),o=window.VillageModels[name](ctx,{palette:currentPalette,detail:true});g.add(o);scene.add(g);modelStudio=g;studioMixer=null;if(o.userData.animations?.length){studioMixer=new THREE.AnimationMixer(o);for(const clip of o.userData.animations)studioMixer.clipAction(clip).play();}
 frameStudio();
 $('#studioReturn').hidden=false;$('#inspector').hidden=true;
 $('#mapTitle').textContent=MODEL_NAMES[name]||name;$('#sceneCaption').textContent='Blender 独立模型 · 拖动环绕，滚轮查看细节';
 document.body.dataset.inspectedModel=name;positionPins();renderer.shadowMap.needsUpdate=true;invalidate();
}
function frameStudio(){
 if(!modelStudio)return;
 const bounds=new THREE.Box3().setFromObject(modelStudio),size=bounds.getSize(new THREE.Vector3()),center=bounds.getCenter(new THREE.Vector3());
 const theta=.6,phi=1.04,aspect=viewport.clientWidth/Math.max(1,viewport.clientHeight);
 const width=size.x*Math.cos(theta)+size.z*Math.sin(theta);
 const height=(size.x*Math.sin(theta)+size.z*Math.cos(theta))*Math.cos(phi)+size.y*Math.sin(phi);
 cam.targetGoal.copy(center);cam.spanGoal=Math.max(height,width/aspect)*1.4;cam.thetaGoal=theta;cam.phiGoal=phi;
 cam.target.copy(center);cam.span=cam.spanGoal;cam.theta=theta;cam.phi=phi;rotating=false;topView=false;setPressed('#rotateBtn',false);setPressed('#topBtn',false);
 updateCamera(.016);renderScene();document.body.dataset.studioGoal=String(cam.spanGoal);document.body.dataset.modelSize=JSON.stringify(size.toArray());
}
function leaveStudio(){if(modelStudio){scene.remove(modelStudio);modelStudio=null;}studioMixer=null;if(studioWorld)studioWorld.visible=true;studioWorld=null;viewport.classList.remove('studio-view');$('#studioReturn').hidden=true;delete document.body.dataset.inspectedModel;updateUI();resetCamera();renderer.shadowMap.needsUpdate=true;invalidate();}
 const MODEL_NAMES={house:'徽派民居',bridge:'石拱桥',workshop:'三灯工坊',banquet:'百家长桌宴',gate:'石雕牌坊',pavilion:'临溪茶亭',tree:'乡村乔木',boat:'乌篷木船',market:'乡野小集',field:'梯田稻穗',bamboo:'竹林',person:'老街行人',lantern:'莲花河灯',sketch_courtyard:'写生院落',plaza:'三灯民俗广场',fish_lantern:'交互小鱼灯',vegetable_plot:'居民菜畦',drying_yard:'竹匾晒场'};
function showLoadError(title, message, error) {
 console.error(title, error);
 $('#fatal h2').textContent=title;
 $('#fatal p').textContent=message;
 $('#fatal').hidden=false;
 $('#loading').classList.add('gone');
}
async function init(){
 $('#loadingText').textContent='正在启动 3D 画面';
 try{
  renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false,preserveDrawingBuffer:false,powerPreference:'high-performance'});
 }catch(e){
  showLoadError('当前浏览器无法启动 3D 画面','请在新版 Edge 或 Chrome 中开启图形加速，重启浏览器后再试。',e);
  return;
 }
 renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.shadowMap.enabled=false;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.info.autoReset=false;
 scene=new THREE.Scene();camera=new THREE.OrthographicCamera(-40,40,30,-30,.1,220);
 try {
  const pmrem=new THREE.PMREMGenerator(renderer);
  try {
   scene.environment=pmrem.fromScene(new THREE.RoomEnvironment(),.04).texture;
  } finally {
   pmrem.dispose();
  }
 } catch(e) {
  console.warn('环境光贴图未生成，使用场景灯光',e);
 }
 hemi=new THREE.HemisphereLight('#eaf3df','#a7ad94',2);scene.add(hemi);
 sun=new THREE.DirectionalLight('#fff0cf',3.1);sun.position.set(-22,38,16);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-30;sun.shadow.camera.right=30;sun.shadow.camera.top=30;sun.shadow.camera.bottom=-30;sun.shadow.camera.near=1;sun.shadow.camera.far=90;sun.shadow.normalBias=.035;sun.shadow.bias=-.00025;sun.shadow.radius=3;scene.add(sun);
 fill=new THREE.DirectionalLight('#b7d9d0',.7);fill.position.set(15,12,-20);scene.add(fill);
 // Soft contact shadow under the miniature island, generated locally.
 const shadowCanvas=document.createElement('canvas');shadowCanvas.width=128;shadowCanvas.height=128;const sc=shadowCanvas.getContext('2d'),gr=sc.createRadialGradient(64,64,5,64,64,64);gr.addColorStop(0,'rgba(35,50,32,.28)');gr.addColorStop(.5,'rgba(35,50,32,.17)');gr.addColorStop(1,'rgba(35,50,32,0)');sc.fillStyle=gr;sc.fillRect(0,0,128,128);
const sh=new THREE.Mesh(new THREE.PlaneGeometry(66,56),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(shadowCanvas),transparent:true,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.y=-1.13;scene.add(sh);
 setPressed('#qualityBtn',false);
 window.HuleAtlas={state:null,regenerate:()=>generate('replay'),getDiagnostics:()=>({drawCalls:renderer.info.render.calls,triangles:renderer.info.render.triangles,geometries:renderer.info.memory.geometries,materials:materialCache.size,models:Object.keys(window.VillageModels),version:2})};
 try {
  await window.loadBlenderAssets();
 } catch(e) {
  showLoadError('村落模型未能载入',e.modelName
   ? '加载未完成：' + (MODEL_NAMES[e.modelName] || e.modelName) + '。请检查网络，再点「重新尝试」。'
   : '模型脚本未能启动，请按 Ctrl + F5 后重试。',e);
  return;
 }
 visitorSim=window.createVisitorSimulation({toast,invalidate,exportPNG,arrive:detailAtDestination,closeSettings:()=>{if(innerWidth<761){$('#settings').classList.remove('open');$('#mobileSettings').setAttribute('aria-expanded','false');}},follow:(position)=>{cam.targetGoal.copy(position).add(new THREE.Vector3(2.5,.6,-1.5));cam.spanGoal=22;},setTime:minutes=>{const warm=THREE.MathUtils.clamp((minutes-960)/240,0,1);sun.color.set(warm>.65?'#f4c690':'#fff2d4');sun.position.set(-24+warm*35,34-warm*13,18);if(minutes>=1110&&nightOverride!==true){nightOverride=true;updateTheme();}else if(minutes<1080&&nightOverride===true){nightOverride=false;updateTheme();}}});
 bindControls();resetCamera(true);resize();updateCamera(.016);perfStart=performance.now();await generate('initial');
}
init().catch(e=>showLoadError('村落启动失败','请重新尝试。若问题持续，请按 F12 打开控制台，截取第一条红色报错。',e));
})();
