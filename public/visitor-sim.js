/* Path-aware local visitor simulation. No remote services, payments or live visitor data. */
window.createVisitorSimulation=function(api){
 const T=THREE,data=window.HULE_TOUR,fmt=data.formatTime;
 let world,land,places=[],visitor,mixer,group,routeLine,halo,propGroup;
 let mode='afternoon',minute=data.modes[mode].start,playing=false,following=false,speed=4;
 let path=[],pathIndex=0,destination=null,arrived='gate',stage=0,activityStep=0,spent=0,mealChoice='local',paperColor='red';
 let completed=new Set(),inventory=[],visited=new Set(),activeAction=null,stopped=false,lastStatus='',uiElapsed=0,parade=[],paradeTime=0;
 const $=s=>document.querySelector(s),obs=[];
 const v2=new T.Vector3(),cell=.5,minX=-26,maxX=26,minZ=-23,maxZ=23,nx=105,nz=93;
 function onPublicPath(x,z){
  if(Math.abs(z)<.65&&Math.abs(x-land.riverX(0))<8.35)return true;
  for(const side of [-1,1]){
   const quay=land.riverX(z)+side*(land.halfAt(z)+1.45);
   if(Math.abs(x-quay)<.95)return true;
   if(Math.abs(x-side*24)<.72)return true;
   if([-17,-3,10,20].some(zz=>Math.abs(z-zz)<.76)&&Math.sign(x)===side&&Math.abs(x)<24.7)return true;
   if(Math.abs(z-3)<.75&&Math.sign(x)===side&&Math.abs(x)>Math.abs(land.riverX(3)+side*(land.halfAt(3)+1.45))-.75&&Math.abs(x)<8.5)return true;
   if(Math.abs(x-side*7.75)<.75&&z>-.65&&z<3.75)return true;
   if(Math.abs(x-side*8)<.72&&z>=-3.75&&z<=-.2)return true;
  }
  return places.some(p=>p.id!=='bridge'&&Math.abs(z-p.entrance.z)<.8&&Math.sign(x)===Math.sign(p.entrance.x)&&Math.abs(x)<Math.abs(p.entrance.x)+.7&&Math.abs(x)>Math.abs(land.riverX(z))+.8);
 }
 function addItem(name){if(!inventory.includes(name))inventory.push(name);}
 function current(){return data.modes[mode];}
 function walkY(x,z){const u=Math.abs(x-land.riverX(0));if(Math.abs(z)<1.4&&u<7.25){if(u<=5.17)return .145+2-.058*u*u;const steps=[[5.71,.4497],[5.96,.4127],[6.21,.3757],[6.5,.28],[6.75,.19],[7,.10],[7.25,.035]];return .145+steps.find(s=>u<=s[0])[1];}return .18;}
 function blocked(x,z){
  if(x<minX||x>maxX||z<minZ||z>maxZ)return true;
  // A visitor must approach the bridge through its end ramps, never hop onto
  // the raised deck from a quay alongside its arches.
  if(Math.abs(x-land.riverX(0))<7.3&&Math.abs(z)<2&&Math.abs(z)>.2)return true;
  if(Math.abs(x-land.riverX(z))<land.halfAt(z)+.28&&Math.abs(z)>.2)return true;
  if(!onPublicPath(x,z))return true;
  return obs.some(r=>x>r.x0&&x<r.x1&&z>r.z0&&z<r.z1);
 }
 function findPath(from,to){
  const grid=p=>[Math.max(0,Math.min(nx-1,Math.round((p.x-minX)/cell))),Math.max(0,Math.min(nz-1,Math.round((p.z-minZ)/cell)))];
  const [sx,sz]=grid(from),[tx,tz]=grid(to),key=(x,z)=>z*nx+x,start=key(sx,sz),goal=key(tx,tz),open=[start],came=new Map(),g=new Map([[start,0]]),closed=new Set();
  const h=k=>Math.abs(k%nx-tx)+Math.abs(Math.floor(k/nx)-tz);
  let attempts=0;
  while(open.length&&attempts++<12000){open.sort((a,b)=>(g.get(a)+h(a))-(g.get(b)+h(b)));const a=open.shift();if(a===goal){const result=[a];let c=a;while(came.has(c)){c=came.get(c);result.push(c);}return result.reverse().map(k=>{const x=minX+(k%nx)*cell,z=minZ+Math.floor(k/nx)*cell;return new T.Vector3(x,walkY(x,z),z);});}if(closed.has(a))continue;closed.add(a);const ax=a%nx,az=Math.floor(a/nx);
   for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=ax+dx,z=az+dz;if(x<0||x>=nx||z<0||z>=nz)continue;const b=key(x,z);if(closed.has(b)||b!==goal&&blocked(minX+x*cell,minZ+z*cell))continue;const cost=g.get(a)+1;if(cost<(g.get(b)??Infinity)){g.set(b,cost);came.set(b,a);if(!open.includes(b))open.push(b);}}
  }
  return [];
 }
 function sceneBox(w,h,d,x,y,z,color){const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color,roughness:.8}));m.position.set(x,y,z);propGroup.add(m);return m;}
 function clearProps(){if(!propGroup)return;propGroup.traverse(o=>{if(o.geometry&&!window.BlenderAtlas.protectedGeometries.has(o.geometry))o.geometry.dispose();if(o.material)o.material.dispose();});propGroup.clear();}
 function drawProps(){
  clearProps();if(!destination)return;const p=places.find(x=>x.id===destination);if(!p)return;
  propGroup.position.copy(visitor.position);propGroup.position.x+=.85;
  if(activeAction==='craft'||inventory.includes('亲手制作的小鱼灯')){
   const fish=window.VillageModels.fish_lantern({},{}),step=activeAction==='craft'?activityStep:3;
   fish.traverse(o=>{if(!o.isMesh)return;const material=o.material.clone(),n=material.name;o.material=material;
    if(n==='fish_frame')o.visible=true;else if(n.startsWith('fish_paper'))o.visible=step>=1;else if(n==='fish_tail')o.visible=step>=2;else if(n==='fish_led')o.visible=step>=3;
    if(n==='fish_paper'){material.map=null;material.color.set(paperColor==='red'?'#bc654c':'#d0ad68');}
    if(n==='fish_led'){material.emissive.set('#f4bc64');material.emissiveIntensity=1.2;}
   });fish.position.y=.32;fish.scale.setScalar(1.05);propGroup.add(fish);
  }
  if(activeAction==='lantern'&&activityStep>0){propGroup.position.copy(p.origin).add(new T.Vector3(3.27,.705,2));for(let i=0;i<Math.min(activityStep,3);i++){const lotus=new T.Mesh(new T.CylinderGeometry(.13,.18,.1,8),new T.MeshStandardMaterial({color:'#bc6d59',emissive:'#dfa44d',emissiveIntensity:.55}));lotus.position.set((i-1)*.32,.06,0);propGroup.add(lotus);}}
  if(activeAction==='meal'&&activityStep>0){sceneBox(1,.08,.7,0,.73,0,'#866646');for(let i=0;i<activityStep;i++){const plate=new T.Mesh(new T.CylinderGeometry(.13,.13,.025,16),new T.MeshStandardMaterial({color:'#e4dfce'}));plate.position.set((i-1)*.25,.79,0);propGroup.add(plate);}}
  if(activeAction==='sketch'&&activityStep>0){sceneBox(.75,.58,.035,0,1,0,'#ece3c8');sceneBox(.045,.8,.045,-.25,.4,0,'#785c40');sceneBox(.045,.8,.045,.25,.4,0,'#785c40');if(activityStep>=2){sceneBox(.45,.16,.04,0,1.05,.03,'#5e7871');sceneBox(.23,.24,.04,.08,.92,.03,'#aab38b');}}
 }
 function updateRoute(){
  if(routeLine){group.remove(routeLine);routeLine.geometry.dispose();routeLine.material.dispose();routeLine=null;}
  if(path.length<2)return;const geometry=new T.BufferGeometry().setFromPoints(path.map(p=>p.clone().add(new T.Vector3(0,.045,0))));routeLine=new T.Line(geometry,new T.LineDashedMaterial({color:'#b46d49',dashSize:.28,gapSize:.18,transparent:true,opacity:.9}));routeLine.computeLineDistances();group.add(routeLine);
 }
 function go(id){
  const p=places.find(x=>x.id===id);if(!p)return;
  const target=p.entrance.clone();const route=findPath(visitor.position,target);
  if(!route.length){api.toast('这条通路暂时无法到达，请回到入口重试');playing=false;return;}
  document.body.dataset.routeAudit=JSON.stringify({destination:id,pathPoints:route.length,blockedInteriorPoints:route.slice(1,-1).filter(v=>blocked(v.x,v.z)).length,waterCrossingsAwayFromBridge:route.filter(v=>Math.abs(v.x-land.riverX(v.z))<land.halfAt(v.z)&&Math.abs(v.z)>.2).length,bridgePoints:route.filter(v=>Math.abs(v.x)<7.5&&Math.abs(v.z)<.2).map(v=>v.toArray())});
  if(route.length<2||visitor.position.distanceTo(target)<.3){destination=id;arrived=id;playing=false;path=[];pathIndex=0;activeAction=current().stops[stage].action;drawProps();updateRoute();api.arrive?.(id);renderUI();api.invalidate();return;}
  path=route;pathIndex=1;destination=id;arrived=null;activityStep=0;activeAction=null;drawProps();updateRoute();
  playing=true;stopped=false;api.closeSettings?.();api.setTime(minute);api.invalidate();renderUI();
 }
 function bindWorld(config){
  world=config.world;land=config.land;places=config.places;obs.length=0;
  for(const r of config.obstacles){if(r.id==='bridge')continue;obs.push({x0:r.bounds.min.x-.3,x1:r.bounds.max.x+.3,z0:r.bounds.min.z-.3,z1:r.bounds.max.z+.3});}
  group=new T.Group();group.name='VisitorSimulation';world.add(group);
  visitor=window.VillageModels.person({}, {palette:config.palette});visitor.scale.setScalar(1.5);group.add(visitor);
  mixer=new T.AnimationMixer(visitor);for(const clip of visitor.userData.animations||[])mixer.clipAction(clip).play();
  const ring=new T.Mesh(new T.RingGeometry(.42,.48,40),new T.MeshBasicMaterial({color:'#b46d49',side:T.DoubleSide,transparent:true,opacity:.9}));ring.rotation.x=-Math.PI/2;halo=ring;group.add(halo);propGroup=new T.Group();group.add(propGroup);
  const entry=places.find(x=>x.id==='gate')?.entrance||new T.Vector3(-8,.18,20);visitor.position.copy(entry);halo.position.copy(entry).add(new T.Vector3(0,.025,0));
  path=[];destination='gate';arrived='gate';stage=0;minute=current().start;playing=false;activityStep=0;activeAction=null;visited=new Set(['gate']);completed.clear();inventory=[];spent=0;stopped=false;parade=[];paradeTime=0;lastStatus='';renderUI();api.invalidate();
 }
 function setStage(index,preview=false){stage=Math.max(0,Math.min(current().stops.length-1,index));minute=current().stops[stage].start;if(!preview)go(current().stops[stage].id);else{playing=false;renderUI();api.invalidate();}}
 function onActivity(){
  if(!arrived){api.toast('请先沿路线到达当前体验点');return;}
  const stop=current().stops[stage];if(arrived!==stop.id){go(stop.id);return;}
  activeAction=stop.action;
  if(activeAction==='checkin'){addItem('老街游览手册');activityStep=1;if(mode==='afternoon')spent=88;}
  else if(activeAction==='craft'){activityStep++;if(activityStep>=3){addItem('亲手制作的小鱼灯');}}
  else if(activeAction==='sketch'){activityStep++;if(activityStep>=3)addItem('院落写生作品');}
  else if(activeAction==='lantern'){activityStep++;if(activityStep>=2){addItem('三灯体验印记');if(!parade.length){const plaza=places.find(p=>p.id==='plaza');for(let i=0;i<3;i++){const person=window.VillageModels.person({},{});person.scale.setScalar(1.3);const a=i*Math.PI*2/3;person.position.copy(plaza.origin).add(new T.Vector3(Math.cos(a)*1.2,.18,Math.sin(a)*1.0));person.rotation.y=-a;const fish=window.VillageModels.fish_lantern({},{});fish.scale.setScalar(.65);fish.position.set(.3,.4,.03);person.add(fish);group.add(person);const mix=new T.AnimationMixer(person);for(const clip of person.userData.animations||[])mix.clipAction(clip).play();parade.push({person,mix,a,origin:plaza.origin.clone()});}}}}
  else if(activeAction==='meal'){activityStep++;if(activityStep>=2){addItem(mealChoice==='vegetarian'?'蔬食长桌宴纪念':'本地风味长桌宴纪念');if(mode==='evening')spent+=completed.has(stage)?0:38;}}
  else if(activeAction==='market'){activityStep=1;addItem('胡乐茶叶小包');spent+=completed.has(stage)?0:15;}
  else if(activeAction==='photo'){activityStep=1;api.exportPNG();addItem('桥头观灯照片');}
  else if(activeAction==='farewell'){activityStep=1;addItem('一日游览纪念');}
  const limits={checkin:1,craft:3,sketch:3,lantern:2,meal:2,market:1,photo:1,farewell:1};
  if(activityStep>=limits[activeAction]){completed.add(stage);minute=stop.end;api.setTime(minute);}
  drawProps();renderUI();api.invalidate();
 }
 function renderUI(){
  if(!$('#tourClock'))return;const stop=current().stops[stage],isHere=arrived===stop.id;
  document.body.dataset.tour=JSON.stringify({mode,minute:+minute.toFixed(2),stage,playing,arrived,destination,pathRemaining:Math.max(0,path.length-pathIndex),position:visitor?.position.toArray(),inventory,completed:[...completed],spent});
  const status=JSON.stringify([mode,Math.floor(minute),stage,playing,following,arrived,destination,activityStep,activeAction,inventory,spent]);if(status===lastStatus)return;lastStatus=status;
  $('#tourClock').textContent=fmt(minute);$('#tourTitle').textContent=current().name;$('#tourNow').textContent=stop.title;
  $('#tourDescription').textContent=stop.description;$('#tourStatus').textContent=path.length&&pathIndex<path.length?'沿石板路前往 '+(places.find(p=>p.id===destination)?.name||'体验点'):isHere?'已到达 · 可以参与体验':'当前为时段预览 · 点击前往';
  $('#tourPlay').textContent=playing?'暂停游览':'开始游览';$('#tourFollow').setAttribute('aria-pressed',String(following));
  $('#tourScrub').min=current().start;$('#tourScrub').max=current().end;$('#tourScrub').value=minute;$('#tourScrub').setAttribute('aria-valuetext',fmt(minute));
  $('#tourRange').textContent=fmt(current().start)+'—'+fmt(current().end);$('#tourDuration').textContent=(current().end-current().start)+' 分钟 · 建议排班';
  $('#tourStops').innerHTML=current().stops.map((s,i)=>`<button class="tour-stop ${i===stage?'current':''} ${completed.has(i)?'done':''}" data-stop="${i}"><span class="stop-number">${completed.has(i)?'✓':String(i+1).padStart(2,'0')}</span><span><strong>${s.title}</strong><small>${fmt(s.start)}—${fmt(s.end)}</small></span></button>`).join('');
  for(const b of $('#tourStops').querySelectorAll('button'))b.onclick=()=>setStage(Number(b.dataset.stop));
  const labels={checkin:['领取游览手册'],craft:['选好纸色，蒙上灯身','安装鱼尾与灯柄','装入LED，点亮鱼灯'],sketch:['选择院落构图','画出粉墙黛瓦','完成并收入行囊'],lantern:['在回收水槽放入河灯','提灯加入广场灯队'],meal:['选择餐食并入席','上菜，完成长桌宴'],market:['挑选一份本地茶叶'],photo:['保存桥头观景照片'],farewell:['整理行囊，完成游览']};
  $('#tourAction').textContent=completed.has(stage)?'本段已完成':labels[stop.action][Math.min(activityStep,labels[stop.action].length-1)];$('#tourAction').disabled=!isHere||completed.has(stage);
  $('#tourChoices').hidden=!['craft','meal','sketch'].includes(stop.action)||!isHere;
  $('#tourChoices').innerHTML=stop.action==='craft'?'<label>鱼灯纸色<select id="tourChoice"><option value="red">朱砂红</option><option value="gold">麦穗金</option></select></label>':stop.action==='meal'?'<label>餐食偏好<select id="tourChoice"><option value="local">本地风味</option><option value="vegetarian">蔬食餐</option></select></label>':'<p>取景：院落门楼与灰青瓦檐</p>';
  const choice=$('#tourChoice');if(choice){choice.value=stop.action==='craft'?paperColor:mealChoice;choice.onchange=()=>{if(stop.action==='craft')paperColor=choice.value;else mealChoice=choice.value;drawProps();api.invalidate();};}
  $('#tourInventory').textContent=inventory.length?inventory.join(' · '):'还没有作品，先领取游览手册';$('#tourProgress').textContent=`${completed.size} / ${current().stops.length} 段体验完成`;
  $('#tourBudget').textContent=spent+' 元 · 模拟消费';
 }
 function update(dt){
  if(!visitor)return;uiElapsed+=dt;
  if(playing&&parade.length){paradeTime+=dt*.35;for(const p of parade){const a=p.a+paradeTime;p.person.position.copy(p.origin).add(new T.Vector3(Math.cos(a)*1.2,.18,Math.sin(a)*1.0));p.person.rotation.y=-a;p.mix.update(dt*.6);}}
  if(playing){
   if(path.length&&pathIndex<path.length){let distanceBudget=dt*2.4*speed;
    while(distanceBudget>0&&pathIndex<path.length){const target=path[pathIndex];v2.copy(target).sub(visitor.position);const distance=v2.length();if(distance<.00001){pathIndex++;continue;}visitor.rotation.y=Math.atan2(v2.x,v2.z);if(distance<=distanceBudget){visitor.position.copy(target);pathIndex++;distanceBudget-=distance;}else{visitor.position.addScaledVector(v2.normalize(),distanceBudget);distanceBudget=0;}}mixer.update(dt*Math.min(speed,3));
    visitor.position.y=walkY(visitor.position.x,visitor.position.z);halo.position.copy(visitor.position).add(new T.Vector3(0,.035,0));propGroup.position.copy(visitor.position).add(new T.Vector3(.65*Math.cos(visitor.rotation.y),0,-.65*Math.sin(visitor.rotation.y)));
    if(pathIndex>=path.length){arrived=destination;visited.add(arrived);path=[];updateRoute();playing=false;activeAction=current().stops[stage].action;drawProps();api.arrive?.(arrived);api.toast('已到达'+places.find(p=>p.id===arrived).name);renderUI();}
   }else{
    minute=Math.min(current().end,minute+dt*speed*.65);api.setTime(minute);
    if(completed.has(stage)&&minute>=current().stops[stage].end){if(stage<current().stops.length-1){stage++;go(current().stops[stage].id);}else{playing=false;stopped=true;api.toast('本次游览完成，作品已留在行囊');}}
    else if(!arrived||arrived!==current().stops[stage].id)go(current().stops[stage].id);
   }
  }
  if(following)api.follow(visitor.position,dt);
  if(uiElapsed>.35){uiElapsed=0;renderUI();}
 }
 function bindUI(){
  $('#tourPlay').onclick=()=>{if(!visitor)return;playing=!playing;if(playing&&(!arrived||arrived!==current().stops[stage].id))go(current().stops[stage].id);renderUI();api.invalidate();};
  $('#tourGo').onclick=()=>go(current().stops[stage].id);
  $('#tourNext').onclick=()=>{if(stage>=current().stops.length-1){api.toast('已到最后一站');return;}setStage(stage+1);};
  $('#tourAction').onclick=onActivity;
  $('#tourFollow').onclick=()=>{following=!following;renderUI();api.invalidate();};
  $('#tourSpeed').onchange=e=>{speed=Number(e.target.value);api.invalidate();};
  function resetProgress(){completed.clear();inventory=[];spent=0;activityStep=0;for(const p of parade)group.remove(p.person);parade=[];paradeTime=0;}
  $('#tourMode').onchange=e=>{mode=e.target.value;minute=current().start;stage=0;resetProgress();go(current().stops[0].id);renderUI();};
  $('#tourScrub').oninput=e=>{minute=Number(e.target.value);stage=current().stops.findIndex(s=>minute>=s.start&&minute<s.end);if(stage<0)stage=current().stops.length-1;playing=false;path=[];updateRoute();activityStep=0;activeAction=null;renderUI();api.setTime(minute);api.invalidate();};
  $('#tourReset').onclick=()=>{mode='afternoon';$('#tourMode').value=mode;minute=current().start;stage=0;resetProgress();go('gate');renderUI();};
 }
 return {bindWorld,bindUI,update,renderUI,go,get active(){return playing;},get minute(){return minute;},get visitor(){return visitor;},get obstacles(){return obs;},get state(){return{mode,stage,arrived,playing,inventory,completed:[...completed]};}};
};
