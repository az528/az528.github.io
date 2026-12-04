/* Local GLB assets: overview first, full-resolution models only on demand. */
window.VillageModels={};
window.BlenderAtlas={templates:new Map(),protectedGeometries:new Set(),protectedTextures:new Set(),materialVariants:new Map(),loaded:false,cache:new Map(),pending:new Map()};
const MODEL_IDS=['house','bridge','workshop','banquet','gate','pavilion','tree','boat','market','field','bamboo','person','lantern','sketch_courtyard','plaza','fish_lantern','vegetable_plot','drying_yard'];
const atlas=window.BlenderAtlas;
const gltfLoader=new THREE.GLTFLoader().setMeshoptDecoder(THREE.MeshoptDecoder);
function publishAssetState(){document.body.dataset.assets=JSON.stringify([...atlas.cache.keys()]);}
function makeInstance(name,tier,p){
 const key=tier+':'+name,gltf=atlas.cache.get(key);
 if(!gltf)throw new Error('模型尚未载入：'+key);
 const instance=gltf.scene.clone(true),styleKey=p.name||'default';
 instance.traverse(o=>{if(!o.isMesh)return;
  const orig=o.material,mkey=orig.uuid+'|'+styleKey;
  if(!atlas.materialVariants.has(mkey)){
   const m=orig.clone();m.userData={...orig.userData,baseColor:orig.color.clone(),assetKey:key};
   const n=m.name.toLowerCase();
   if(['tree','bamboo','field'].includes(name)&&/leaf|foliage|canopy|rice|crown/.test(n))m.color.set(p.leaf||'#628154').lerp(new THREE.Color('#ffffff'),.25);
   if(p.snow&&/roof|tile|foliage|leaf/.test(n)){m.color.set('#e7efec');m.roughness=.88;}
   atlas.materialVariants.set(mkey,m);
  }
  o.material=atlas.materialVariants.get(mkey);
 });
 instance.userData.animations=gltf.animations;
 return instance;
}
async function loadModel(name,tier='overview'){
 const key=tier+':'+name;
 if(atlas.cache.has(key))return atlas.cache.get(key);
 if(atlas.pending.has(key))return atlas.pending.get(key);
 let timer;
 const url='assets/'+tier+'/'+name+'.glb';
 const timeout=new Promise((_,reject)=>{
  timer=setTimeout(()=>reject(new Error('模型加载超时：'+url)),30000);
 });
 const task=Promise.race([gltfLoader.loadAsync(url),timeout]).then(gltf=>{
  gltf.scene.name='Blender_'+name;
  gltf.scene.traverse(o=>{if(!o.isMesh)return;
   atlas.protectedGeometries.add(o.geometry);o.castShadow=true;o.receiveShadow=true;
   o.material.userData.blenderAsset=name;o.material.userData.assetKey=key;o.material.envMapIntensity=.65;
   for(const k of ['map','normalMap','roughnessMap','metalnessMap','emissiveMap'])if(o.material[k]){o.material[k].anisotropy=2;atlas.protectedTextures.add(o.material[k]);}
  });
  atlas.cache.set(key,gltf);if(tier==='overview')atlas.templates.set(name,gltf.scene);
  publishAssetState();return gltf;
 }).catch(error=>{
  throw Object.assign(new Error('无法载入 '+url,{cause:error}),{modelName:name});
 }).finally(()=>{
  clearTimeout(timer);
  atlas.pending.delete(key);
 });
 atlas.pending.set(key,task);return task;
}
function evictDetail(keep){
 for(const [key,gltf] of atlas.cache){
  if(!key.startsWith('detail:')||key==='detail:'+keep)continue;
  const geos=new Set(),mats=new Set(),textures=new Set();
  gltf.scene.traverse(o=>{if(o.geometry)geos.add(o.geometry);if(o.material)mats.add(o.material);});
  for(const [mkey,m] of atlas.materialVariants)if(m.userData.assetKey===key){mats.add(m);atlas.materialVariants.delete(mkey);}
  for(const m of mats){for(const k of ['map','normalMap','roughnessMap','metalnessMap','emissiveMap'])if(m[k])textures.add(m[k]);m.dispose();}
  for(const g of geos){atlas.protectedGeometries.delete(g);g.dispose();}
  for(const t of textures){atlas.protectedTextures.delete(t);t.dispose();}
  atlas.cache.delete(key);
 }
 publishAssetState();
}
window.ensureDetailModel=async name=>{await loadModel(name,'detail');};
window.retainDetailModel=evictDetail;
window.pruneModelStyles=name=>{for(const [key,m] of atlas.materialVariants)if(!key.endsWith('|'+name)){m.dispose();atlas.materialVariants.delete(key);}};
window.loadBlenderAssets=async()=>{
 const progress=document.querySelector('#loadingText');
 let done=0,index=0;
 progress.textContent='载入村落 0 / '+MODEL_IDS.length;
 for(const name of MODEL_IDS)window.VillageModels[name]=(ctx,opt={})=>makeInstance(name,opt.detail?'detail':'overview',opt.palette||{});
 await Promise.all(Array.from({length:3},async()=>{
  while(index<MODEL_IDS.length){const name=MODEL_IDS[index++];await loadModel(name);progress.textContent='载入村落 '+(++done)+' / '+MODEL_IDS.length;}
 }));
 atlas.loaded=true;
};
