const $=s=>document.querySelector(s),T=THREE,V=T.Vector3;
const R=new T.WebGLRenderer({canvas:$('#c'),antialias:true});
R.setPixelRatio(Math.min(devicePixelRatio,1.5));R.shadowMap.enabled=true;
const cam=new T.PerspectiveCamera(65,1,.1,1200),scene=new T.Scene(),gar=new T.Scene();
scene.background=new T.Color();scene.fog=new T.Fog(0,80,600);gar.background=new T.Color(0x14262f);
function size(){R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
addEventListener('resize',size);size();
const M=(c,o)=>new T.MeshStandardMaterial(Object.assign({color:c,roughness:.8},o));
const BOX=new T.BoxGeometry(1,1,1);
function mesh(g,m,x,y,z,p){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o}
const box=(m,w,h,d,x,y,z,p)=>{const o=mesh(BOX,m,x,y,z,p);o.scale.set(w,h,d);return o};
const sun=new T.DirectionalLight(0xffffff,1),amb=new T.HemisphereLight(0xcfe6ff,0x6b5a40,.6);
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-60,right:60,top:60,bottom:-60,far:300});
scene.add(sun,sun.target,amb);
const ground=mesh(new T.PlaneGeometry(4000,4000),M(0x8a8f55),0,-.05,0,scene);ground.rotation.x=-Math.PI/2;

/* Shahar */
const mats={road:M(0x34373b),walk:M(0xb5aa98),line:M(0xeeeedd),white:M(0xeee6d4),ochre:M(0xd3a86a),brick:M(0xb8734f),gate:M(0x1f6f9f),win:M(0x26435a,{emissive:0xffb347,emissiveIntensity:0}),roof:M(0x9c4a32),dome:M(0x1796a8,{metalness:.5,roughness:.3}),trunk:M(0x6b4a2b),leaf:M(0x477a32),pole:M(0x555a60),lamp:M(0xfff1c0,{emissive:0xffd27a,emissiveIntensity:0}),red:M(0xc0392b),green:M(0x2e8b57)};
mats.water=M(0x2b6f9e,{metalness:.5,roughness:.2});
Object.assign(mats,{sand:M(0xcfa66c),tile:M(0x12839c,{metalness:.35,roughness:.3}),dk:M(0x1b2a33),wood:M(0x7a4a24),tin:M(0x8d9aa0,{metalness:.6,roughness:.45})});
const shape=(p,d)=>{const s=new T.Shape();s.moveTo(...p[0]);p.slice(1).forEach(q=>q.length>2?s.quadraticCurveTo(...q):s.lineTo(...q));return new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}).translate(0,0,-d/2)};
const extraGeo={gable:shape([[-.5,0],[.5,0],[0,1]],1),arch:shape([[-.5,0],[.5,0],[.5,.6],[.45,.85,0,1],[-.45,.85,-.5,.6]],1),minaret:new T.CylinderGeometry(.36,.5,1,14),
  onion:new T.LatheGeometry([[.42,0],[.52,.18],[.5,.38],[.36,.58],[.15,.74],[.04,.86],[0,1]].map(p=>new T.Vector2(...p)),24)};
function masjid(x,z,r){
  const c=Math.cos(r),s=Math.sin(r),at=(k,lx,y,lz,w,h,d)=>add(k,x+lx*c+lz*s,y,z-lx*s+lz*c,w,h,d,r);
  at('sand',0,3,-1,18,6,11);for(let i=-8.5;i<=8.5;i+=1.4)at('sand',i,6.3,4.3,.7,.6,.4);
  at('sand',0,5,5,7.5,10,1.6);at('tile',0,10.2,5,8,.6,1.9);at('tile@arch',0,0,5.85,5.4,8.8,.1);at('white@arch',0,0,5.93,4.6,8.2,.1);at('dk@arch',0,0,6,3.8,7.4,.1);at('wood',0,1.6,6.1,1.8,3.2,.1);
  for(const i of[-7,-5,5,7]){at('tile@arch',i,0,4.55,1.6,3.8,.1);at('dk@arch',i,0,4.62,1.1,3.3,.1)}
  at('white',0,6.9,-2,7,1.8,7);at('tile',0,7.9,-2,7.3,.4,7.3);at('tile@onion',0,8,-2,8,7,8);at('pole',0,15.6,-2,.12,1.6,.12);
  for(const i of[-10.5,10.5]){at('sand@minaret',i,8,4,2.6,16,2.6);for(const y of[5,10,15])at('tile',i,y,4,2.5,.5,2.5);at('white',i,17,4,2.4,2,2.4);at('tile@onion',i,18,4,2.6,2.8,2.6);at('pole',i,21.2,4,.08,1,.08)}
  solids.push({x,z,hw:11,hd:7,r});
}
const geos={...extraGeo,roof:new T.ConeGeometry(.707,1,4).rotateY(Math.PI/4),dome:new T.SphereGeometry(.5,16,10,0,7,0,1.6),leaf:new T.IcosahedronGeometry(.5,1)};
let extra,street='',live=false,lim=800,city,bins,nodes,edges,solids,places,dest=null,route=[];
const add=(k,x,y,z,w,h,d,r=0)=>(bins[k]=bins[k]||[]).push([x,y,z,w,h,d,r]);
let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const node=(x,z)=>nodes.push({x,z,n:[]})-1;
function link(a,b,w=10){if(a===b)return;edges.push([a,b,w]);nodes[a].n.push(b);nodes[b].n.push(a)}
function house(x,z,w,d,r){
  const h=3+rnd()*1.5,wall=['white','ochre','brick'][rnd()*3|0],c=Math.cos(r),s=Math.sin(r);
  const at=(k,lx,y,lz,a,b,e)=>add(k,x+lx*c+lz*s,y,z-lx*s+lz*c,a,b,e,r);
  at(wall,0,h/2,0,w,h,d);at(['tin','tin','roof','green'][rnd()*4|0]+'@gable',0,h,0,w+1,1.8,d+.6);
  for(const side of[-1,1]){at('white',side*(w/2+.02),.35,0,.1,.7,d);at('wood',side*(w/2+.05),1.55,0,.15,3.1,3.2);at('gate',side*(w/2+.1),1.4,0,.15,2.8,2.6);at('dk',side*(w/2+.19),1.4,0,.05,2.8,.08);for(const q of[-1.8,1.8])at('sand',side*(w/2+.1),1.8,q,.5,3.6,.5);
    for(const o of[-.3,.3])at('win',side*(w/2+.03),1.8,o*d,.1,1.2,1.2)}
  solids.push({x,z,hw:w/2,hd:d/2,r});
}
function prop(x,z,...keys){props.push({x,z,parts:keys.map(k=>[k,bins[k].length-1])})}
function tree(x,z){add('trunk',x,1.2,z,.35,2.4,.35);add('leaf',x,3.3,z,2.8,3.2,2.8);prop(x,z,'trunk','leaf')}
function landmark(x,z,type,name){
  places.push({x,z,n:name});
  if(type==='mosque')masjid(x,z,0);
  else if(type==='bazaar'){for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++){const a=x+i*7,b=z+j*9;add((i+j)%2?'red':'green',a,3,b,5,.3,4);add('pole',a,1.5,b,.2,3,.2);add('ochre',a,.6,b+1,4,1.2,1.2)}}
  else{add('white',x,4,z,28,8,11);add('roof',x,9,z,30,2,13);for(let i=-12;i<=12;i+=4)for(const y of[2,5.5])add('win',x+i,y,z+5.55,2,1.8,.1);solids.push({x,z,hw:14,hd:5.5,r:0})}
}
function demo(){
  nodes=[];edges=[];solids=[];places=[];const G=[];
  for(let i=0;i<7;i++){G[i]=[];for(let j=0;j<7;j++)G[i][j]=node((i-3)*90+(rnd()-.5)*16,(j-3)*90+(rnd()-.5)*16)}
  for(let i=0;i<7;i++)for(let j=0;j<7;j++){if(i<6)link(G[i][j],G[i+1][j],j===3?16:9);if(j<6)link(G[i][j],G[i][j+1],i===3?16:9)}
  const N=node(20,-750),S=node(-30,750),W=node(-750,40),E=node(750,-20);
  link(G[3][0],N,14);link(G[3][6],S,14);link(G[0][3],W,14);link(G[6][3],E,14);
  const ring=[N,node(750,-750),E,node(750,750),S,node(-750,750),W,node(-750,-750)];
  ring.forEach((a,i)=>link(a,ring[(i+1)%8],12));
}
const special={'1,1':['mosque','Masjid'],'3,2':['bazaar','Bozor'],'4,4':['school','Maktab']};
function build(fromOSM){
  if(city)scene.remove(city);city=new T.Group();scene.add(city);bins={};dest=null;route=[];props=[];meshes={};
  lim=live?1e7:Math.max(...nodes.map(n=>Math.max(Math.abs(n.x),Math.abs(n.z))))+30;
  for(const[a,b,w]of edges){
    const A=nodes[a],B=nodes[b],dx=B.x-A.x,dz=B.z-A.z,L=Math.hypot(dx,dz),r=Math.atan2(dx,dz),mx=(A.x+B.x)/2,mz=(A.z+B.z)/2,px=Math.cos(r),pz=-Math.sin(r);
    add('road',mx,.01+rnd()*.008,mz,w,.02,L+w*.7,r);
    for(let t=8;t<L-6;t+=8)add('line',A.x+dx*t/L,.035,A.z+dz*t/L,.2,.01,3,r);
    for(const s of[-1,1]){
      if(L>30)add('walk',mx+px*s*(w/2+1.5),.04,mz+pz*s*(w/2+1.5),2.4,.08,L-w-6,r);
      for(let t=22;t<L-18;t+=18){
        const x=A.x+dx*t/L,z=A.z+dz*t/L,o=s*(w/2+3);
        tree(x+px*o,z+pz*o);
        const cell=Math.floor((x+px*s*30)/90+3)+','+Math.floor((z+pz*s*30)/90+3);
        if(!fromOSM&&Math.abs(x)<290&&Math.abs(z)<290&&!special[cell])house(x+px*s*(w/2+10),z+pz*s*(w/2+10),9,13+rnd()*3,r);
      }
      for(let t=20;t<Math.min(L,400);t+=45){const o=s*(w/2+1),x=A.x+dx*t/L+px*o,z=A.z+dz*t/L+pz*o;add('pole',x,3,z,.18,6,.18);add('lamp',x,6,z,.6,.25,.6);prop(x,z,'pole','lamp')}
    }
  }
  if(live&&extra){for(const t of extra.trees)tree(t.x,t.z);
    for(const[a,b]of extra.water){const dx=b.x-a.x,dz=b.z-a.z;add('water',(a.x+b.x)/2,.02,(a.z+b.z)/2,6,.02,Math.hypot(dx,dz)+2,Math.atan2(dx,dz))}
    for(const p of extra.pois){places.push(p);if(p.mosque){masjid(p.x,p.z,p.r||0)}else{add('pole',p.x,1.5,p.z,.15,3,.15);add(p.school?'green':'red',p.x,3.2,p.z,2.4,.8,.2)}}}
  if(live&&$('#fill').checked){let count=0;const gap=(x,z)=>edges.every(([a,b,w])=>{const A=nodes[a],B=nodes[b],dx=B.x-A.x,dz=B.z-A.z,k=Math.max(0,Math.min(1,((x-A.x)*dx+(z-A.z)*dz)/(dx*dx+dz*dz||1)));return Math.hypot(A.x+dx*k-x,A.z+dz*k-z)>w/2+6});
    for(const[a,b,w]of edges){if(w>9)continue;const A=nodes[a],B=nodes[b],dx=B.x-A.x,dz=B.z-A.z,L=Math.hypot(dx,dz),r=Math.atan2(dx,dz);
      for(let t=7;t<L;t+=15)for(const s of[-1,1]){const o=s*(w/2+8),x=A.x+dx*t/L+Math.cos(r)*o,z=A.z+dz*t/L-Math.sin(r)*o;
        if(count<500&&Math.hypot(x,z)<450&&solids.every(q=>Math.hypot(q.x-x,q.z-z)>13+Math.max(q.hw,q.hd)*.5)&&gap(x,z)){house(x,z,8,12,r);count++}}}}
  if(!fromOSM){for(const k in special){const[i,j]=k.split(',').map(Number);landmark((i-2.5)*90,(j-2.5)*90,...special[k])}
    for(let i=0;i<900;i++){const x=rnd()*1400-700,z=rnd()*1400-700;if((Math.abs(x)>330||Math.abs(z)>330)&&Math.abs(x)>60&&Math.abs(z)>60)tree(x,z)}}
  else for(const b of solids)house(b.x,b.z,b.hw*2,b.hd*2,0),solids.pop();
  for(const[type,name,i]of live?[]:[['fuel','Yoqilg‘i shoxobchasi',Math.floor(nodes.length*.3)],['fix','Avtoservis',Math.floor(nodes.length*.7)],['park','Avtoturargoh',Math.floor(nodes.length*.5)]]){
    const n=nodes[i];places.push({x:n.x,z:n.z,n:name,type});
    add(type==='fuel'?'red':type==='fix'?'gate':'green',n.x+9,4,n.z+9,6,.6,6);add('pole',n.x+9,2,n.z+9,.4,4,.4)}
  const d=new T.Object3D();
  for(const k in bins){const[mk,gk]=k.split('@'),m=new T.InstancedMesh(geos[gk||mk]||BOX,mats[mk],bins[k].length);
    bins[k].forEach(([x,y,z,w,h,l,r],i)=>{d.position.set(x,y,z);d.scale.set(w,h,l);d.rotation.y=r;d.updateMatrix();m.setMatrixAt(i,d.matrix)});
    m.receiveShadow=true;m.castShadow=!['road','line','walk','win'].includes(k);m.frustumCulled=false;meshes[k]=m;city.add(m)}
  spawn();
}

/* Mashina */
const TYPES=[[1.9,4.5,.65,2.2,.65,-.3],[1.95,4.3,.55,1.6,.5,-.5],[2,4.6,.85,2.7,.8,-.5],[1.8,4,.8,3.4,1,-.25]];
const glass=M(0x7fa8bd,{transparent:true,opacity:.4,metalness:.8,roughness:.1}),dark=M(0x14161a);
function makeCar(type,color,rimColor){
  const[w,L,h,cl,ch,cz]=TYPES[type],g=new T.Group(),body=new T.Group();g.add(body);
  const paint=M(color,{metalness:.6,roughness:.25}),rim=M(rimColor,{metalness:.9,roughness:.2});
  const head=M(0xffffff,{emissive:0xfff2cc,emissiveIntensity:0}),brake=M(0x770000,{emissive:0xff0000,emissiveIntensity:0});
  const ind=[0,1].map(()=>M(0xcc7700,{emissive:0xff9900,emissiveIntensity:0}));
  const top=.35+h,front=cz+cl/2,hl=L/2-front;
  box(dark,w-.1,.2,L,0,.45,0,body);
  box(paint,w,h,L/2+cz-cl/2,0,.35+h/2,(cz-cl/2-L/2)/2,body);
  const hood=new T.Group();hood.position.set(0,top,front);body.add(hood);box(paint,w,.08,hl,0,0,hl/2,hood);
  box(M(0x6d7178,{metalness:.8}),w*.55,.35,hl*.6,0,top-.3,front+hl/2,body);
  for(let i=-1;i<=1;i++)box(M(0xaa2222),.2,.12,hl*.5,i*.28,top-.1,front+hl/2,body);
  box(paint,w,h*.7,.15,0,.35+h*.35,L/2-.07,body);
  const roof=new T.Group();body.add(roof);box(paint,w*.9,.08,cl*.8,0,top+ch,cz-.1,roof);
  for(const z of[front-.1,cz-cl/2+.1])box(glass,w*.88,ch,.05,0,top+ch/2,z,roof).castShadow=false;
  for(const s of[-1,1])for(const z of[front-.15,cz-cl/2+.1])box(paint,.08,ch,.1,s*w*.44,top+ch/2,z,roof);
  const doors=[-1,1].map(s=>{const p=new T.Group();p.position.set(s*w/2,0,front);body.add(p);box(paint,.08,h,cl,0,.35+h/2,-cl/2,p);p.userData.s=s;return p});
  for(const s of[-.42,.42]){box(M(0x5a3d2b),.55,.18,.55,s,.7,cz-.3,body);box(M(0x5a3d2b),.55,.75,.15,s,1.05,cz-.62,body)}
  box(dark,w*.92,.22,.35,0,top,front-.25,body);
  const sw=mesh(new T.TorusGeometry(.19,.03,8,24),dark,.42,top+.1,front-.5,body);
  const wheels=[];for(const z of[L*.32,-L*.32])for(const s of[-1,1]){const p=new T.Group(),spin=new T.Group();p.position.set(s*w/2,.38,z);p.add(spin);g.add(p);
    mesh(new T.CylinderGeometry(.38,.38,.28,20).rotateZ(Math.PI/2),dark,0,0,0,spin);
    mesh(new T.CylinderGeometry(.24,.24,.3,12).rotateZ(Math.PI/2),rim,0,0,0,spin);box(dark,.32,.07,.44,0,0,0,spin);wheels.push({p,spin,front:z>0})}
  for(const s of[-1,1]){box(head,.4,.16,.06,s*w*.32,top-.2,L/2+.02,body);box(brake,.4,.16,.06,s*w*.32,top-.2,-L/2-.02,body);
    for(const z of[-1,1])box(ind[s>0?0:1],.14,.14,.08,s*w*.47,top-.2,z*(L/2+.02),body)}
  g.userData={body,roof,doors,hood,sw,wheels,head,brake,ind,cz,ch,top,L};return g;
}
let car,open=false,hoodUp=false,orbit=.8,pitch=.3;
const beam=new T.SpotLight(0xfff0d0,0,90,.55,.5);
const P={x:4,z:0,a:0,v:0,steer:0,gear:1,fuel:100,hp:100,y:0,vy:0};
function rebuild(){const parent=car?car.parent:scene;if(car)parent.remove(car);car=makeCar(+$('#body').value,$('#paint').value,$('#rim').value);car.add(beam,beam.target);beam.position.set(0,1,2);beam.target.position.set(0,0,20);parent.add(car)}

/* Trafik va piyodalar */
let ai=[],peds=[],lights=[],flyers=[],props=[],meshes={};
const rndEdge=()=>{const[a,b,w]=edges[rnd()*edges.length|0];return{a,b,w,t:rnd()}};
const lampM=[0,1].map(()=>[0xff2200,0xffbb00,0x00ff55].map(c=>M(0x222222,{emissive:c,emissiveIntensity:0})));
const phase=ax=>{const t=(performance.now()/1000+(ax?10:0))%20;return t<7?2:t<10?1:0};
const cyl=(a,b,h)=>new T.CylinderGeometry(a,b,h,10),ball=new T.SphereGeometry(.17,16,12),cap=new T.SphereGeometry(.185,16,8,0,7,0,1.4);
function person(i){
  const m=new T.Group(),woman=i%2,cloth=M([0x8b1e3f,0x1f7a8c,0x2f3b52,0xe3a63b,0x3f6b45][i%5]),skin=M(0xc98f6a),black=M(0x17130f),pants=M(0x2b2b33);
  mesh(cyl(.2,woman?.32:.18,woman?.9:.65),cloth,0,woman?1.02:1.2,0,m);mesh(cyl(.06,.06,.12),skin,0,1.57,0,m);mesh(ball,skin,0,1.74,0,m);
  mesh(cap,woman?cloth:black,0,1.76,-.01,m);for(const s of[-.06,.06])box(black,.03,.025,.02,s,1.76,.165,m);
  const limb=(x,y,len,r,mat,end)=>{const p=new T.Group();p.position.set(x,y,0);m.add(p);mesh(cyl(r,r*.75,len),mat,0,-len/2,0,p);box(end,r*1.6,.09,end===skin?r*1.6:.24,0,-len,end===skin?0:.05,p);return p};
  m.userData.limbs=[limb(-.1,.9,.85,.085,pants,black),limb(.1,.9,.85,.085,pants,black),limb(.27,1.47,.65,.06,cloth,skin),limb(-.27,1.47,.65,.06,cloth,skin)];
  return m;
}
function launch(m,done){const vx=Math.sin(P.a)*P.v,vz=Math.cos(P.a)*P.v,k=()=>Math.random()*8-4;
  flyers.push({m,done,t:5,v:new V(vx+k(),Math.abs(P.v)*.45+4,vz+k()),s:new V(k(),k(),k())})}
function fly(dt){flyers=flyers.filter(f=>{const p=f.m.position;f.v.y-=16*dt;p.addScaledVector(f.v,dt);
  if(p.y<.2){p.y=.2;f.v.y*=-.35;f.v.x*=.7;f.v.z*=.7;f.s.multiplyScalar(.7)}
  f.m.rotation.x+=f.s.x*dt;f.m.rotation.y+=f.s.y*dt;f.m.rotation.z+=f.s.z*dt;
  if((f.t-=dt)>0)return true;f.done();return false})}
function crash(){
  const sp=Math.abs(P.v),dist=p=>Math.hypot(p.x-P.x,p.z-P.z);
  for(const o of[...ai,...peds]){const isCar=ai.includes(o);if(o.dead||dist(o.m.position)>(isCar?2.8:1.8))continue;
    if(sp<2){if(isCar)P.v*=-.3;continue}
    o.dead=true;launch(o.m,()=>{Object.assign(o,rndEdge());o.dead=false;o.m.rotation.set(0,0,0)});
    if(isCar){P.hp=Math.max(0,P.hp-sp*.5);if(sp>8&&!P.y)P.vy=sp*.25;P.v*=.5}}
  if(sp<3)return;
  for(const p of props){if(p.gone||dist(p)>1.7)continue;p.gone=true;const g=new T.Group(),mx=new T.Matrix4(),zero=new T.Matrix4().makeScale(0,0,0);g.position.set(p.x,0,p.z);
    for(const[k,i]of p.parts){const s=meshes[k],c=new T.Mesh(s.geometry,s.material);s.getMatrixAt(i,mx);mx.decompose(c.position,c.quaternion,c.scale);c.position.x-=p.x;c.position.z-=p.z;g.add(c);s.setMatrixAt(i,zero);s.instanceMatrix.needsUpdate=true}
    city.add(g);launch(g,()=>city.remove(g));P.hp=Math.max(0,P.hp-3);P.v*=.75}
}
function spawn(){
  for(const o of[...ai,...peds,...lights])scene.remove(o.m);ai=[];peds=[];lights=[];flyers=[];
  const e=rndEdge;
  for(let i=0;i<30;i++){const bus=i%8===0,m=makeCar(bus?3:i%3,['#d33','#eee','#246','#888','#e3a63b'][i%5],'#999999');if(bus)m.scale.set(1.3,1.4,2);scene.add(m);ai.push({...e(),m,s:8+rnd()*5})}
  for(let i=0;i<45;i++){const m=person(i);scene.add(m);peds.push({...e(),m,s:1+rnd()*.5})}
  nodes.forEach((n,i)=>{if((live?!n.s:n.n.length<4)||lights.length>25)return;const m=new T.Group();for(const[dx,dz]of[[0,1],[0,-1],[1,0],[-1,0]]){const h=new T.Group();h.position.set((-dx-dz)*8.5,0,(-dz+dx)*8.5);h.rotation.y=Math.atan2(-dx,-dz);m.add(h);box(mats.pole,.18,4,.18,0,2,0,h);box(dark,.55,1.5,.35,0,4.6,0,h);
      lampM[dz?1:0].forEach((mat,j)=>{mesh(ball,mat,0,5.05-j*.45,.17,h);box(dark,.46,.05,.3,0,5.26-j*.45,.3,h)})}
    m.position.set(n.x,0,n.z);scene.add(m);lights.push({m,i})});
  P.x=nodes[24%nodes.length].x;P.z=nodes[24%nodes.length].z;P.v=0;
}
function move(o,dt,side,isCar){
  const A=nodes[o.a],B=nodes[o.b],dx=B.x-A.x,dz=B.z-A.z,L=Math.hypot(dx,dz)||1,ux=dx/L,uz=dz/L;
  const x=A.x+dx*o.t-uz*side,z=A.z+dz*o.t+ux*side;
  let s=o.s;
  if(isCar){const px=P.x-x,pz=P.z-z,f=px*ux+pz*uz;
    if(f>0&&f<12&&Math.abs(px*uz-pz*ux)<2.5)s=0;
    const left=L*(1-o.t);if(left<14&&left>8&&lights.some(l=>l.i===o.b)&&phase(+(Math.abs(uz)>Math.abs(ux)))!==2)s=0}
  o.t+=s*dt/L;
  if(o.t>=1){let c=nodes[o.b].n.filter(n=>n!==o.a);if(!c.length)c=[o.a];o.a=o.b;o.b=c[rnd()*c.length|0];o.t=0}
  o.m.position.set(x,0,z);o.m.rotation.y=Math.atan2(ux,uz);
}

/* Xarita va marshrut */
const near=(x,z)=>nodes.reduce((b,n,i)=>Math.hypot(n.x-x,n.z-z)<Math.hypot(nodes[b].x-x,nodes[b].z-z)?i:b,0);
function findRoute(){
  if(!dest)return;const s=near(P.x,P.z),g=near(dest.x,dest.z),d=[],prev=[],open=new Set([s]),done=new Set();d[s]=0;
  while(open.size){let u;for(const i of open)if(u===undefined||d[i]<d[u])u=i;open.delete(u);done.add(u);if(u===g)break;
    for(const v of nodes[u].n){const c=d[u]+Math.hypot(nodes[u].x-nodes[v].x,nodes[u].z-nodes[v].z);if(!done.has(v)&&!(c>=d[v])){d[v]=c;prev[v]=u;open.add(v)}}}
  route=[];for(let u=g;u!==undefined;u=prev[u])route.push(nodes[u]);
}
let view={s:1,x:0,z:0};
function draw(cv,scale,cx,cz,names){
  const c=cv.getContext('2d'),W=cv.width,X=x=>W/2+(x-cx)*scale,Y=z=>W/2+(z-cz)*scale;
  c.fillStyle='#24402f';c.fillRect(0,0,W,W);c.lineCap='round';
  const line=(pts,col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();pts.forEach((p,i)=>c[i?'lineTo':'moveTo'](X(p.x),Y(p.z)));c.stroke()};
  for(const[a,b,w]of edges)line([nodes[a],nodes[b]],'#d8d2c4',Math.max(1.5,w*scale*.6));
  if(route.length)line(route,'#ff5a36',4);
  c.font='13px sans-serif';
  for(const p of places){c.fillStyle='#e3a63b';c.fillRect(X(p.x)-4,Y(p.z)-4,8,8);if(names){c.fillStyle='#fff';c.fillText(p.n,X(p.x)+7,Y(p.z)+4)}}
  if(dest){c.fillStyle='#ff5a36';c.beginPath();c.arc(X(dest.x),Y(dest.z),7,0,7);c.fill()}
  c.save();c.translate(X(P.x),Y(P.z));c.rotate(Math.PI-P.a);c.fillStyle='#39c6ff';c.beginPath();c.moveTo(0,-9);c.lineTo(6,7);c.lineTo(-6,7);c.fill();c.restore();
}
function bigMap(){const r=live?900:Math.max(...nodes.map(n=>Math.max(Math.abs(n.x),Math.abs(n.z))))+40;view={s:300/r,x:0,z:0};draw($('#map'),view.s,0,0,true)}
$('#map').onclick=e=>{const b=e.target.getBoundingClientRect(),k=600/b.width;dest={x:((e.clientX-b.left)*k-300)/view.s,z:((e.clientY-b.top)*k-300)/view.s};findRoute();bigMap()};

$('#osm').onchange=async e=>{
  const f=e.target.files[0];if(!f)return;
  const x=new DOMParser().parseFromString(await f.text(),'text/xml'),N={},ways=[...x.querySelectorAll('way')];
  const all=[...x.querySelectorAll('node')];if(!all.length||!ways.length)return alert('Bu faylda ko‘chalar topilmadi. OpenStreetMap .osm faylini tanlang.');
  const la=all.reduce((s,n)=>s+ +n.getAttribute('lat'),0)/all.length,lo=all.reduce((s,n)=>s+ +n.getAttribute('lon'),0)/all.length;
  for(const n of all)N[n.getAttribute('id')]={x:(n.getAttribute('lon')-lo)*111320*Math.cos(la*Math.PI/180),z:-(n.getAttribute('lat')-la)*110540};
  const old=[nodes,edges,solids,places];nodes=[];edges=[];solids=[];places=[];const id={};
  for(const w of ways){
    const tag={};w.querySelectorAll('tag').forEach(t=>tag[t.getAttribute('k')]=t.getAttribute('v'));
    const pts=[...w.querySelectorAll('nd')].map(d=>d.getAttribute('ref')).filter(r=>N[r]);if(pts.length<2)continue;
    if(tag.highway&&!/foot|path|steps|cycle/.test(tag.highway)){pts.forEach((r,i)=>{if(!(r in id))id[r]=node(N[r].x,N[r].z);if(i)link(id[pts[i-1]],id[r],/primary|trunk|secondary/.test(tag.highway)?13:8)})}
    else if(tag.building){const xs=pts.map(r=>N[r].x),zs=pts.map(r=>N[r].z),a=Math.min(...xs),b=Math.max(...xs),c=Math.min(...zs),d=Math.max(...zs);
      solids.push({x:(a+b)/2,z:(c+d)/2,hw:(b-a)/2,hd:(d-c)/2,r:0});if(tag.name)places.push({x:(a+b)/2,z:(c+d)/2,n:tag.name})}
  }
  if(!edges.length){[nodes,edges,solids,places]=old;return alert('Faylda avtomobil yo‘llari yo‘q.')}
  live=false;build(true);show('map');
};

/* Boshqaruv */
let state='menu',cockpit=false,lamp=false,blink=0,audio,osc,vol;
const keys={};
function sound(){if(audio)return audio.resume();try{audio=new AudioContext();osc=audio.createOscillator();osc.type='sawtooth';const f=audio.createBiquadFilter();f.frequency.value=400;vol=audio.createGain();vol.gain.value=0;osc.connect(f);f.connect(vol);vol.connect(audio.destination);osc.start()}catch(e){audio=null}}
function show(s){state=s;for(const id of['menu','garage','settings','hud'])$('#'+id).hidden=id!==(s==='drive'?'hud':s);$('#bigmap').hidden=s!=='map';
  (s==='garage'?gar:scene).add(car);if(s==='map')bigMap()}
function press(k){if(k==='KeyC')cockpit=!cockpit;if(k==='KeyL')lamp=!lamp;if(k==='KeyZ')blink=blink===1?0:1;if(k==='KeyX')blink=blink===2?0:2;
  if($('#trans').value==='m'){if(k==='KeyE')P.gear=Math.min(5,P.gear+1);if(k==='KeyQ')P.gear=Math.max(-1,P.gear-1)}
  if(k==='KeyM')show('map')}
addEventListener('keydown',e=>{if(e.target.matches('select,input'))return;keys[e.code]=true;if(!e.repeat&&state==='drive')press(e.code);if(e.code==='Escape')show('menu')});
addEventListener('keyup',e=>keys[e.code]=false);
document.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{sound();const a=b.dataset.a;show(a==='start'?'drive':a)});
document.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>press(b.dataset.k));
document.querySelectorAll('[data-h]').forEach(b=>{b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys[b.dataset.h]=true};b.onpointerup=b.onpointercancel=()=>keys[b.dataset.h]=false});
for(const id of['body','paint','rim'])$('#'+id).oninput=rebuild;
$('#doors').onclick=()=>{open=!open;$('#doors').textContent=open?'Eshiklarni yopish':'Eshiklarni ochish'};
$('#hood').onclick=()=>{hoodUp=!hoodUp;$('#hood').textContent=hoodUp?'Kapotni yopish':'Kapotni ochish'};
$('#trans').onchange=()=>P.gear=1;
let drag;$('#c').onpointerdown=e=>drag=[e.clientX,e.clientY];addEventListener('pointerup',()=>drag=null);
addEventListener('pointermove',e=>{if(!drag||state!=='garage')return;orbit-=(e.clientX-drag[0])*.01;pitch=Math.max(.05,Math.min(1.2,pitch+(e.clientY-drag[1])*.005));drag=[e.clientX,e.clientY]});

/* Garaj */
mesh(new T.CylinderGeometry(5,5,.1,48),M(0x2b4652,{metalness:.5,roughness:.3}),0,-.06,0,gar);
const gl=new T.DirectionalLight(0xffffff,.9);gl.position.set(4,8,5);gar.add(gl,new T.HemisphereLight(0xffffff,0x223344,.8));

/* Yog‘in */
const pg=new T.BufferGeometry(),pa=new Float32Array(9000);for(let i=0;i<9000;i++)pa[i]=Math.random()*(i%3===1?25:60)-(i%3===1?0:30);
pg.setAttribute('position',new T.BufferAttribute(pa,3));const rain=new T.Points(pg,new T.PointsMaterial({color:0xcfe3ff,size:.08}));scene.add(rain);

function drive(dt){
  const man=$('#trans').value==='m',gas=keys.KeyW||keys.ArrowUp,brk=keys.KeyS||keys.ArrowDown,hand=keys.Space,wet=$('#weather').value;
  const grip=wet==='qor'?.45:wet==='yomg‘ir'?.7:1,power=P.fuel>0&&P.hp>0;
  let throttle=0,braking=hand;
  if(man){if(brk)braking=true;if(gas&&power&&P.gear){const max=P.gear<0?8:[12,21,31,42,55][P.gear-1],sp=Math.abs(P.v),min=P.gear>1?[0,4,10,18,28][P.gear-1]:0;if(sp<max)throttle=Math.sign(P.gear)*(P.gear<0?4:9-P.gear)*(sp<min?.25:1)}}
  else{if(gas){if(P.v<-.5)braking=true;else if(power)throttle=7*(1-Math.max(0,P.v)/55)}else if(brk){if(P.v>.5)braking=true;else if(power)throttle=P.v>-8?-4:0}
    P.gear=P.v<-.5?-1:1+[12,21,31,42].filter(s=>P.v>s).length}
  const before=P.v;P.v+=throttle*grip*dt;
  const drag=.4+Math.abs(P.v)*.012+(braking?14*grip:0);
  P.v=Math.abs(P.v)<=drag*dt&&!throttle?0:P.v-Math.sign(P.v)*drag*dt;
  const turn=(keys.KeyA||keys.ArrowLeft?1:0)-(keys.KeyD||keys.ArrowRight?1:0);
  P.steer+=(turn*.55/(1+Math.abs(P.v)*.05)-P.steer)*Math.min(1,dt*6*grip);
  const yaw=Math.max(-1.6*grip,Math.min(1.6*grip,P.v*Math.tan(P.steer)/2.8));P.a+=yaw*dt;
  const x=P.x+Math.sin(P.a)*P.v*dt,z=P.z+Math.cos(P.a)*P.v*dt,L=car.userData.L/2;
  const hit=[-L,L].some(o=>{const hx=x+Math.sin(P.a)*o,hz=z+Math.cos(P.a)*o;return solids.some(s=>{const dx=hx-s.x,dz=hz-s.z,c=Math.cos(s.r),n=Math.sin(s.r);return Math.abs(dx*c-dz*n)<s.hw+.7&&Math.abs(dx*n+dz*c)<s.hd+.7})});
  if(hit){const f=Math.abs(P.v);if(f>6&&!P.y)P.vy=f*.3;P.hp=Math.max(0,P.hp-f*.6);P.v*=-.35}else{P.x=x;P.z=z}
  const out=Math.abs(P.x)>lim||Math.abs(P.z)>lim;
  if(out){P.x=Math.max(-lim,Math.min(lim,P.x));P.z=Math.max(-lim,Math.min(lim,P.z));P.v*=.9}
  crash();P.vy-=18*dt;P.y=Math.max(0,P.y+P.vy*dt);if(!P.y)P.vy=0;
  P.fuel=Math.max(0,P.fuel-(Math.abs(P.v)*.004+.01)*dt);
  let msg=!P.fuel?'Yoqilg‘i tugadi':!P.hp?'Mashina buzildi':'';
  for(const p of places)if(Math.hypot(p.x-P.x,p.z-P.z)<14){msg=p.n;if(Math.abs(P.v)<1){if(p.type==='fuel')P.fuel=Math.min(100,P.fuel+20*dt);if(p.type==='fix')P.hp=Math.min(100,P.hp+20*dt)}}
  if(out)msg='Xarita chegarasi. Orqaga buriling';
  msg=msg||(live?street:'');if(note)msg=note;
  if(!P.fuel||!P.hp){msg+='. Sozlash uchun R tugmasi yoki tormozni bosing';if(keys.KeyR||brk){P.fuel=P.hp=100}}
  if(dest&&Math.hypot(dest.x-P.x,dest.z-P.z)<18){dest=null;route=[];msg='Manzilga yetib keldingiz'}
  const u=car.userData;car.position.set(P.x,P.y,P.z);car.rotation.y=P.a;car.rotation.z=Math.sin(P.y)*.25;
  u.body.rotation.x+=(-(P.v-before)/Math.max(dt,.001)*.004-u.body.rotation.x)*dt*5;
  u.body.rotation.z+=(yaw*P.v*.003-u.body.rotation.z)*dt*5;
  u.sw.rotation.z=-P.steer*5;$('#wheel').style.transform=`rotate(${-P.steer*200}deg)`;
  for(const w of u.wheels){w.spin.rotation.x+=P.v*dt/.38;if(w.front)w.p.rotation.y=P.steer}
  u.brake.emissiveIntensity=braking?2:lamp?.5:0;
  $('#spd').textContent=Math.round(Math.abs(P.v)*3.6);$('#gear').textContent=P.gear<0?'R':P.gear||'N';$('#fuel').value=P.fuel;$('#hp').value=P.hp;$('#msg').textContent=msg;
}
const day=new T.Color(0x87bfe8),night=new T.Color(0x07101f),dusk=new T.Color(0xf08a4b),grey=new T.Color(0x8b959c);
function env(dt){
  const t=$('#time'),h=(+t.value+dt/40)%24;if(state==='drive')t.value=h;
  const w=$('#weather').value,el=Math.sin((h-6)/12*Math.PI),light=Math.max(0,Math.min(1,el*2+.2)),bad=w!=='ochiq';
  const sky=scene.background.copy(night).lerp(bad?grey:day,light);if(!bad)sky.lerp(dusk,Math.max(0,1-Math.abs(el)*4)*.7);
  scene.fog.color.copy(sky);scene.fog.near=w==='tuman'?5:80;scene.fog.far=w==='tuman'?90:bad?350:700;
  sun.intensity=light*(bad?.35:1);amb.intensity=.15+light*.55;
  sun.position.set(P.x+Math.cos((h-6)/12*Math.PI)*80,Math.max(10,el*100),P.z+40);sun.target.position.set(P.x,0,P.z);
  const dk=light<.45;mats.lamp.emissiveIntensity=dk?2:0;mats.win.emissiveIntensity=dk?.8:0;
  mats.road.roughness=w==='yomg‘ir'?.15:.85;mats.road.metalness=w==='yomg‘ir'?.55:0;
  ground.material.color.set(w==='qor'?0xe8edf2:0x8a8f55);
  rain.visible=w==='yomg‘ir'||w==='qor';
  if(rain.visible){const s=w==='qor'?2:20;for(let i=1;i<9000;i+=3){pa[i]-=s*dt;if(pa[i]<0)pa[i]+=25}pg.attributes.position.needsUpdate=true;rain.position.set(P.x,0,P.z);rain.material.size=w==='qor'?.18:.08}
  const on=lamp||dk,u=car.userData;beam.intensity=on?2:0;u.head.emissiveIntensity=on?1.5:0;
  const flash=performance.now()%800<400?2:0;u.ind[0].emissiveIntensity=blink===1?flash:0;u.ind[1].emissiveIntensity=blink===2?flash:0;
}
let last=performance.now(),tick=0;
function loop(now){
  requestAnimationFrame(loop);const dt=Math.min(.05,(now-last)/1000);last=now;
  const u=car.userData,g=state==='garage';
  for(const d of u.doors)d.rotation.y+=((g&&open?-d.userData.s*1.1:0)-d.rotation.y)*dt*5;
  u.hood.rotation.x+=((g&&hoodUp?-.9:0)-u.hood.rotation.x)*dt*5;
  u.roof.visible=!(cockpit&&state==='drive');
  if(vol){const on=state==='drive'&&$('#sound').checked;vol.gain.value=on?.05:0;osc.frequency.value=45+(Math.abs(P.v)%11)*9+P.gear*6}
  if(g){car.position.set(0,0,0);car.rotation.set(0,0,0);const r=cam.aspect<1?13:8;
    cam.position.set(Math.sin(orbit)*r*Math.cos(pitch),.8+r*Math.sin(pitch),Math.cos(orbit)*r*Math.cos(pitch));cam.lookAt(0,.8,0);R.render(gar,cam);return}
  if(state==='drive'){drive(dt);for(const o of ai)if(!o.dead)move(o,dt,2.3,true);
    for(const o of peds)if(!o.dead){move(o,dt,o.w/2+1.5);const k=Math.sin(now*.005*o.s)*.55;o.m.userData.limbs.forEach((l,i)=>l.rotation.x=i%2?-k:k)}
    fly(dt);
    if((tick+=dt)>2){tick=0;findRoute();if(live){let best=20;street='';for(const[a,b,,n]of edges){const A=nodes[a],B=nodes[b],dx=B.x-A.x,dz=B.z-A.z,k=Math.max(0,Math.min(1,((P.x-A.x)*dx+(P.z-A.z)*dz)/(dx*dx+dz*dz||1))),d=Math.hypot(A.x+dx*k-P.x,A.z+dz*k-P.z);if(d<best){best=d;street=n||''}}realClock()}if(live&&!busy&&Math.hypot(P.x,P.z)>350)loadArea(...toGeo(P.x,P.z))}draw($('#mini'),.7,P.x,P.z)}
  else{car.position.set(P.x,0,P.z);car.rotation.y=P.a}
  lampM.forEach((set,ax)=>set.forEach((m,j)=>m.emissiveIntensity=[0,1,2][j]===phase(ax)?2:0));
  env(dt);
  const s=Math.sin(P.a),c=Math.cos(P.a);
  if(cockpit&&state==='drive'){const y=P.y+u.top+u.ch*.65,z=u.cz-.3;cam.position.set(P.x+s*z+c*.42,y,P.z+c*z-s*.42);cam.lookAt(cam.position.x+s*10,y-1,cam.position.z+c*10)}
  else{cam.position.lerp(new V(P.x-s*9,4+P.y,P.z-c*9),Math.min(1,dt*6));cam.lookAt(P.x+s*3,1,P.z+c*3)}
  R.render(scene,cam);
}
/* Haqiqiy xarita: OpenStreetMap, hudud haydash davomida yuklanadi */
const QORASUV=[40.7222,72.8872];let O=QORASUV,busy=false,note='';
const toXZ=(la,lo,o=O)=>({x:(lo-o[1])*111320*Math.cos(o[0]*Math.PI/180),z:-(la-o[0])*110540});
const toGeo=(x,z)=>[O[0]-z/110540,O[1]+x/(111320*Math.cos(O[0]*Math.PI/180))];
async function loadArea(lat,lon,jump){
  if(busy)return;busy=true;note='Xarita yuklanmoqda…';
  try{
    const a=`${lat},${lon}`,q=`[out:json][timeout:25];way[highway~"^(motorway|trunk|primary|secondary|tertiary|unclassified|residential|service|living_street)(_link)?$"](around:700,${a});out geom;way[building](around:450,${a});out geom 900;node[amenity=fuel](around:900,${a});out;node[highway=traffic_signals](around:700,${a});node[natural=tree](around:450,${a});way[waterway](around:700,${a});way[amenity=place_of_worship](around:900,${a});node[amenity=place_of_worship](around:900,${a});out geom;node[amenity](around:600,${a});node[shop](around:600,${a});out 300;`;
    let data;for(const url of['https://overpass-api.de/api/interpreter','https://overpass.kumi.systems/api/interpreter']){
      try{const r=await fetch(url,{method:'POST',body:new URLSearchParams({data:q})});if(r.ok){data=await r.json();break}}catch(e){}}
    if(!data)throw 0;
    const els=data.elements,roads=els.filter(w=>w.tags&&w.tags.highway&&w.geometry);
    if(!roads.length){note='Bu joyda avtomobil yo‘li topilmadi';return}
    const car0=toGeo(P.x,P.z),goal=dest&&toGeo(dest.x,dest.z),v=jump?0:P.v,o=[lat,lon];
    nodes=[];edges=[];solids=[];places=[];const id={},fuel=[];
    for(const w of roads)w.geometry.forEach((g,i)=>{const k=w.nodes[i];if(!(k in id)){const p=toXZ(g.lat,g.lon,o);id[k]=node(p.x,p.z)}
      if(i)link(id[w.nodes[i-1]],id[k],/motorway|trunk|primary|secondary/.test(w.tags.highway)?13:8);if(i&&edges.length)edges[edges.length-1][3]=w.tags.name});
    extra={trees:[],water:[],pois:[]};const seen=new Set();
    const face=(x,z)=>{const n=nodes[near(x,z)];return Math.atan2(n.x-x,n.z-z)};
    for(const w of els){const t=w.tags||{};if(!(t.amenity==='place_of_worship'||t.building==='mosque')||seen.has(w.id))continue;seen.add(w.id);
      const g=w.geometry||[w],p=g.map(q=>toXZ(q.lat,q.lon,o)),x=p.reduce((s,q)=>s+q.x,0)/p.length,z=p.reduce((s,q)=>s+q.z,0)/p.length;
      extra.pois.push({x,z,n:t.name||'Masjid',mosque:true,r:face(x,z)})}
    for(const w of els){
      if(seen.has(w.id))continue;
      if(w.tags&&w.tags.building&&w.geometry){const p=w.geometry.map(g=>toXZ(g.lat,g.lon,o)),xs=p.map(q=>q.x),zs=p.map(q=>q.z),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs),b={x:(x0+x1)/2,z:(z0+z1)/2,hw:(x1-x0)/2,hd:(z1-z0)/2,r:0};
        solids.push(b);if(w.tags.name)places.push({x:b.x,z:b.z,n:w.tags.name})}
      if(w.type==='node')fuel.push({...toXZ(w.lat,w.lon,o),n:'Yoqilg‘i shoxobchasi',type:'fuel'})}
    for(const w of els){const t=w.tags||{};
      if(t.highway==='traffic_signals'&&w.id in id)nodes[id[w.id]].s=true;
      else if(t.natural==='tree')extra.trees.push(toXZ(w.lat,w.lon,o));
      else if(t.waterway&&w.geometry)w.geometry.forEach((g,i)=>{if(i){const p=w.geometry[i-1];extra.water.push([toXZ(p.lat,p.lon,o),toXZ(g.lat,g.lon,o)])}});
      else if(w.type==='node'&&t.name&&(t.shop||t.amenity)&&t.amenity!=='fuel'&&t.amenity!=='place_of_worship')extra.pois.push({...toXZ(w.lat,w.lon,o),n:t.name,school:t.amenity==='school'})}
    O=o;live=true;build(true);realSky(lat,lon);
    for(const f of fuel){places.push(f);box(mats.red,6,.6,6,f.x,4,f.z,city)}
    const p=jump?nodes[near(0,0)]:toXZ(...car0);P.x=p.x;P.z=p.z;P.v=v;
    if(goal&&!jump){dest=toXZ(...goal);findRoute()}
    note='';homePlace();
    $('#mosque').innerHTML=places.map((p,i)=>p.mosque?`<option value="${i}"></option>`:'').join('')||'<option value="">Masjid topilmadi</option>';
    for(const q of $('#mosque').options)if(q.value)q.textContent=places[q.value].n+', '+Math.round(Math.hypot(places[q.value].x-P.x,places[q.value].z-P.z))+' m';
  }catch(e){note='Haqiqiy xarita yuklanmadi. Internetni tekshiring va yuklab olingan index.html faylini Chrome’da oching'}
  finally{setTimeout(()=>busy=false,8000)}
}
let offset=18000,skyAt=0;
function realClock(){if($('#real').checked)$('#time').value=((Date.now()/1000+offset)%86400)/3600}
async function realSky(la,lo){
  if(!$('#real').checked||Date.now()-skyAt<6e5&&Math.hypot(la-realSky.la,lo-realSky.lo)<.1)return;
  try{const j=await(await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${la}&longitude=${lo}&current=weather_code&timezone=auto`)).json(),c=j.current.weather_code;
    offset=j.utc_offset_seconds;skyAt=Date.now();realSky.la=la;realSky.lo=lo;
    $('#weather').value=c<2?'ochiq':c<4?'bulutli':c<50?'tuman':c>=71&&c<=77||c===85||c===86?'qor':'yomg‘ir';realClock()}catch(e){}
}
let home=null;try{home=JSON.parse(localStorage.getItem('uy'))}catch(e){}
function homePlace(){places=places.filter(p=>p.type!=='home');if(home&&live)places.push({...toXZ(...home),n:'Mening uyim',type:'home'})}
$('#toMosque').onclick=()=>{const m=places[$('#mosque').value];if(!$('#mosque').value||!m)return alert('Bu hududda xaritada masjid belgilanmagan.');const n=nodes[near(m.x,m.z)];P.x=n.x;P.z=n.z;P.v=0;P.a=Math.atan2(m.x-n.x,m.z-n.z);show('drive')};
$('#setHome').onclick=()=>{if(!live)return alert('Avval haqiqiy xarita yuklansin.');home=toGeo(...(dest?[dest.x,dest.z]:[P.x,P.z]));try{localStorage.setItem('uy',JSON.stringify(home))}catch(e){}homePlace();dest=null;route=[];bigMap();alert('Uyingiz saqlandi.')};
$('#goHome').onclick=()=>{if(!home||!live)return alert('Avval xaritada uyingizni bosib, “Uyim shu yerda” tugmasini bosing.');dest=toXZ(...home);findRoute();show('drive')};
async function find(go){
  const t=$('#q').value.trim();if(!t)return;
  if(busy)return alert('Xarita hali yuklanmoqda, bir necha soniyadan keyin urinib ko‘ring.');
  let m=t.match(/!3d(-?[\d.]+)!4d(-?[\d.]+)/)||t.match(/(-?\d{1,2}\.\d+)[,\s]+(-?\d{1,3}\.\d+)/),g=m&&[+m[1],+m[2]];
  if(!g)try{const j=await(await fetch('https://photon.komoot.io/api/?limit=1&q='+encodeURIComponent(t))).json(),c=j.features[0].geometry.coordinates;g=[c[1],c[0]]}catch(e){return alert('Joy topilmadi. Nomini boshqacha yozing yoki koordinatani kiriting.')}
  if(go){await loadArea(g[0],g[1],true);show('drive')}
  else if(live){dest=toXZ(...g);findRoute();show('drive')}
  else alert('Yo‘l ko‘rsatish uchun avval haqiqiy xarita yuklanishi kerak.');
}
$('#go').onclick=()=>find(true);$('#way').onclick=()=>find(false);
demo();rebuild();build(false);requestAnimationFrame(loop);loadArea(...QORASUV,true);
