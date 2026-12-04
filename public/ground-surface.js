/* Local, code-authored surfaces inspired by Huizhou village yards. */
window.HuleGround={build(THREE,land,places,homes,palette){
 const canvas=document.createElement('canvas');canvas.width=2048;canvas.height=1792;
 const ctx=canvas.getContext('2d'),sx=canvas.width/56,sz=canvas.height/48;
 let seed=17481;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const X=x=>(x+28)*sx,Z=z=>(24-z)*sz,snow=!!palette.snow,autumn=palette.name==='金秋稻香';
 const colors={grass:snow?'#d5dbce':autumn?'#9b9f71':'#819169',soil:snow?'#c5c8b8':'#a49c82',stone:snow?'#d1d5ce':'#aaa99a',joint:snow?'#a9b3a4':'#717d66',moss:snow?'#b8c4b1':'#607950'};
 ctx.fillStyle=colors.grass;ctx.fillRect(0,0,canvas.width,canvas.height);
 for(let i=0;i<620;i++){ctx.fillStyle=i%3===0?colors.soil:colors.moss;ctx.globalAlpha=.025+random()*.06;ctx.beginPath();ctx.ellipse(random()*canvas.width,random()*canvas.height,20+random()*110,12+random()*70,random()*6.28,0,Math.PI*2);ctx.fill();}ctx.globalAlpha=1;
 function rect(x,z,w,d,color){ctx.fillStyle=color;ctx.fillRect(X(x-w/2),Z(z+d/2),w*sx,d*sz);}
 function court(x,z,w,d){
  rect(x,z,w,d,colors.soil);const left=x-w/2,top=z+d/2;
  for(let row=0;row<d/.16;row++)for(let col=0;col<w/.20;col++){
   const xx=left+col*.20+(row%2)*.09,zz=top-row*.16;if(xx>left+w-.08)continue;
   ctx.fillStyle=['#9d9f90','#b3b3a3','#8f9787','#c3bfac'][Math.floor(random()*4)];ctx.globalAlpha=snow?.42:.67;ctx.beginPath();ctx.ellipse(X(xx),Z(zz),2.1+random()*1.6,1.4+random()*1.1,random(),0,6.28);ctx.fill();
  }ctx.globalAlpha=1;ctx.strokeStyle=snow?'#bac5b9':'#8d9683';ctx.lineWidth=2;ctx.strokeRect(X(x-w/2),Z(z+d/2),w*sx,d*sz);
 }
 function flags(x,z,w,d){
  rect(x,z,w,d,colors.joint);
  for(let row=0;row<d/.48;row++)for(let col=0;col<w/.74;col++){
   const xx=x-w/2+col*.74,zz=z+d/2-row*.48,ww=Math.min(.70,x+w/2-xx-.025),dd=Math.min(.445,zz-(z-d/2)-.025);if(ww<=0||dd<=0)continue;
   ctx.fillStyle=(row+col)%5===0?'#bdb9a7':colors.stone;ctx.globalAlpha=snow?.55:.9;ctx.fillRect(X(xx+.02),Z(zz-.02),ww*sx,dd*sz);
  }ctx.globalAlpha=1;
 }
 for(const h of homes){const b=h.bounds,w=b.max.x-b.min.x,d=b.max.z-b.min.z,cx=(b.min.x+b.max.x)/2,cz=(b.min.z+b.max.z)/2;
  court(cx,cz,w+.65,d+.7);flags(cx,b.max.z+.65,w+.4,1.25);const side=cx<0?-1:1;flags((cx+side*24)/2,b.max.z+.6,Math.abs(cx-side*24)+.6,.65);
  rect(b.min.x-.17,cz,.15,d+.2,colors.moss);rect(b.max.x+.17,cz,.15,d+.2,colors.moss);
 }
 for(const p of places){if(p.id==='bridge')continue;const b=p.bounds;court(p.position.x,p.position.z,b.max.x-b.min.x+1,b.max.z-b.min.z+1);flags(p.entrance.x,p.entrance.z,b.max.x-b.min.x+.4,1.1);rect(b.min.x-.24,p.position.z,.18,b.max.z-b.min.z+.4,colors.moss);rect(b.max.x+.24,p.position.z,.18,b.max.z-b.min.z+.4,colors.moss);}
 // Each village cluster has a quiet outer hardscape band, with uneven moss edges.
 for(const side of [-1,1]){
  rect(side*24,-.5,1.7,44,colors.stone);
  for(let z=-22;z<22;z+=.46){ctx.globalAlpha=.2+random()*.25;rect(side*24.88,z,.13+random()*.19,.35,colors.moss);}ctx.globalAlpha=1;
 }
 for(const side of [-1,1])for(const z of [-9,5,12]){const x=side*26;rect(x,z,2.3,4.7,colors.soil);for(let row=0;row<5;row++){rect(x,z-1.9+row*.8,2,.4,snow?'#c7d1bd':'#7d8f63');rect(x,z-1.65+row*.8,2,.10,colors.moss);}}
 for(let z=-23.7;z<23.7;z+=.17)for(const side of [-1,1])rect(land.riverX(z)+side*(land.halfAt(z)+.43),z,.24+random()*.15,.19,colors.moss);
 const data=ctx.getImageData(0,0,canvas.width,canvas.height);for(let i=0;i<data.data.length;i+=4){const v=(random()-.5)*7;for(let k=0;k<3;k++)data.data[i+k]+=v;}ctx.putImageData(data,0,0);
 const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=2;
 for(const m of land.surfaceMaterials){m.map?.dispose();m.bumpMap=null;m.map=texture;m.color.set('#ffffff');m.needsUpdate=true;}
 document.body.dataset.ground=JSON.stringify({courtyards:homes.length+places.length-1,vegetableBorders:6,surface:'stone-pebble-moss-earth',atlas:[canvas.width,canvas.height]});return texture;
}};
