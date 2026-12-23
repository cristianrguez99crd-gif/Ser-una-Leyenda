/* Motor de Don Gabriel: personaje, mundo, posturas y dibujado. Necesita three.js r160 (THREE global).
   const E=Gabriel(renderer,ajustes); E.build(); E.apply(E.POSE.clase(t),dt,vista); E.draw(E.target(w,h),w,h) */
window.Gabriel=(R,S)=>{
const T=window.THREE,E={};
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;

const V=(x,y,z)=>new T.Vector3(x,y,z), clamp=(x,a,b)=>Math.min(b,Math.max(a,x)), {sin,cos,PI,sqrt,abs,pow,max}=Math;
const scene=new T.Scene(), cam=new T.PerspectiveCamera(38,1,.1,80);
const hemi=new T.HemisphereLight(0xffffff,0x8a7a70,1.4), key=new T.DirectionalLight(0xfff1d8,2.5), rim=new T.DirectionalLight(0x9fc4ff,1);
key.position.set(-3.5,8,7);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.bias=-.0006;key.shadow.normalBias=.03;
Object.assign(key.shadow.camera,{left:-5,right:5,top:7,bottom:-3,near:1,far:24});
rim.position.set(4,5,-5);scene.add(hemi,key,rim);

/* entorno de reflejos para el vinilo */
const envTex=(()=>{const s=new T.Scene();s.background=new T.Color(0x4a4038);
  const box=(x,y,z,w,h,i)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(i,i,i*.95),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};
  box(-4,6,5,4,3,9);box(5,3,4,1.5,5,5);box(0,8,-3,7,2,4);box(-6,1,-2,2,4,2);
  const p=new T.PMREMGenerator(R),t=p.fromScene(s,.03).texture;p.dispose();return t})();

/* ---------- materiales según estilo ---------- */
const INK='#2f5bff', time={value:0};
const ramp=new T.DataTexture(new Uint8Array([105,105,190,255]),4,1,T.RedFormat);ramp.minFilter=ramp.magFilter=T.NearestFilter;ramp.needsUpdate=true;
const ramp2=new T.DataTexture(new Uint8Array([172,172,255,255]),4,1,T.RedFormat);ramp2.minFilter=ramp2.magFilter=T.NearestFilter;ramp2.needsUpdate=true;
const mat=(color,o={})=>{
  const {gloss=0,map=null,side=T.FrontSide}=o, c=map?0xffffff:color;
  if(S.style==='ink')return new T.MeshBasicMaterial({color:map?0xffffff:(o.solid?INK:0x030305),map,side});
  if(o.glow)return new T.MeshBasicMaterial({color:c,side});
  if(S.style==='adv')return new T.MeshToonMaterial({color:c,map,side,gradientMap:ramp2});
  if(S.style==='comic')return new T.MeshToonMaterial({color:c,map,side,gradientMap:ramp});
  if(S.style==='vinyl')return new T.MeshPhysicalMaterial({color:c,map,side,roughness:gloss?.26:.6,clearcoat:gloss,clearcoatRoughness:.06,envMap:envTex,envMapIntensity:gloss?.75:.4});
  return new T.MeshPhongMaterial({color:c,map,side,flatShading:true,shininess:gloss?50:4,specular:gloss?0x777777:0x111111});
};
const outline=()=>new T.ShaderMaterial({side:T.BackSide,
  uniforms:{t:time,w:{value:S.style==='ink'?.019:S.style==='adv'?.017:.026},b:{value:S.style==='ink'?.014:0},c:{value:new T.Color(S.style==='ink'?INK:'#1b1210')}},
  vertexShader:`uniform float t,w,b;void main(){vec4 m=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);
   float k=floor(t*7.);float q=sin(m.x*7.+k*2.1)*sin(m.y*6.+k*3.7);m.xyz+=n*(w+b*q);m.xy+=b*.8*vec2(sin(m.y*5.+k),cos(m.x*5.+k*1.7));gl_Position=projectionMatrix*m;}`,
  fragmentShader:`uniform vec3 c;void main(){gl_FragColor=vec4(c,1.);}`});
const seg=n=>S.style==='retro'?max(5,Math.round(n*.22)):n;
let OL=null;
const mesh=(geo,m,parent,o={})=>{
  const x=new T.Mesh(geo,m);x.castShadow=!o.flat;x.receiveShadow=!o.flat;parent.add(x);
  if(OL&&!o.flat){const l=new T.Mesh(geo,OL);l.frustumCulled=false;x.add(l)}
  if(o.p)x.position.set(...o.p);if(o.s)x.scale.set(...o.s);if(o.r)x.rotation.set(...o.r);return x};
const tex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');draw(g,w,h,S.style==='ink');
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;if(S.style==='retro')t.magFilter=T.NearestFilter;return t};

/* tubo flexible que se recalcula en cada fotograma */
const tube=(n,rad,m,parent,o)=>{
  const k=seg(12),g=new T.BufferGeometry(),pos=new Float32Array((n+1)*(k+1)*3),nor=pos.slice(),ix=[];
  for(let i=0;i<n;i++)for(let j=0;j<k;j++){const a=i*(k+1)+j,b=a+k+1;ix.push(a,a+1,b,b,a+1,b+1)}
  g.setIndex(ix);g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(nor,3));
  const x=mesh(g,m,parent,o);x.frustumCulled=false;
  const t=V(),N=V(1,0,0),B=V(),d=V();
  x.set=f=>{const P=[];for(let i=0;i<=n;i++)P.push(f(i/n));
    N.set(.9,.1,.42);
    for(let i=0;i<=n;i++){
      t.subVectors(P[Math.min(n,i+1)],P[max(0,i-1)]).normalize();
      N.addScaledVector(t,-N.dot(t)).normalize();B.crossVectors(t,N);
      const r=typeof rad==='function'?rad(i/n):rad;
      for(let j=0;j<=k;j++){const a=j/k*PI*2,q=(i*(k+1)+j)*3;d.copy(N).multiplyScalar(cos(a)).addScaledVector(B,sin(a));
        nor[q]=d.x;nor[q+1]=d.y;nor[q+2]=d.z;pos[q]=P[i].x+d.x*r;pos[q+1]=P[i].y+d.y*r;pos[q+2]=P[i].z+d.z*r}}
    g.attributes.position.needsUpdate=g.attributes.normal.needsUpdate=true};
  return x};
const bez=(a,c,b)=>t=>V((1-t)**2*a.x+2*t*(1-t)*c.x+t*t*b.x,(1-t)**2*a.y+2*t*(1-t)*c.y+t*t*b.y,(1-t)**2*a.z+2*t*(1-t)*c.z+t*t*b.z);

/* ---------- cabeza de huevo ---------- */
const W=.98,H=1.27,D=.92, wide=p=>1+.15*p-.06*p*p;
const onHead=(th,az,k=1)=>{const y=cos(th),s=sin(th),w=wide(y);return V(s*sin(az)*W*w*k,y*H*k,s*cos(az)*D*w*k)};
const surf=(x,y,off=0)=>{const p=clamp(y/H,-.98,.98),w=wide(p),q=x/(W*w);return V(x,y,sqrt(max(.01,1-q*q-p*p))*D*w+off)};
const headNormal=v=>V(v.x/W**2,v.y/H**2,v.z/D**2).normalize();
const patch=(m,parent,th0,th1,a0,a1,off)=>{const g=new T.PlaneGeometry(1,1,14,8),p=g.attributes.position;
  for(let i=0;i<p.count;i++){const u=p.getX(i)*2,v=p.getY(i)*2,f=sqrt(1-min1(v*v)*.95);
    const q=onHead((th0+th1)/2-v*(th1-th0)/2,(a0+a1)/2+u*f*(a1-a0)/2,off);p.setXYZ(i,q.x,q.y,q.z)}
  return mesh(g,m,parent,{flat:1})};
const min1=x=>Math.min(1,x);

/* ---------- texturas propias ---------- */
const teethTex=()=>tex(512,128,(g,w,h,ink)=>{
  g.fillStyle=ink?'#030305':'#230a0d';g.fillRect(0,0,w,h);
  const n=9;for(const [y,q] of [[0,.4],[.6,.4]])for(let i=0;i<n;i++){
    g.fillStyle=ink?'#030305':(i%4===1?'#efdf9c':'#fbf3d2');g.strokeStyle=ink?INK:'#6b4a35';g.lineWidth=ink?7:5;
    g.beginPath();g.rect(i*w/n,y*h,w/n,q*h);g.fill();g.stroke()}
  if(ink){g.fillStyle=INK;g.fillRect(0,h*.4,w,h*.2)}});
const coverTex=()=>tex(256,340,(g,w,h,ink)=>{
  g.fillStyle=ink?'#030305':'#b3261e';g.fillRect(0,0,w,h);g.strokeStyle=g.fillStyle=ink?INK:'#ffd75a';
  g.lineWidth=7;g.strokeRect(16,16,w-32,h-32);g.textAlign='center';g.font='900 68px Georgia,serif';g.fillText('ÉTICA',w/2,120,w-56);
  g.lineWidth=8;g.beginPath();g.ellipse(w/2,212,54,34,0,0,7);g.stroke();g.beginPath();g.arc(w/2,212,15,0,7);g.fill();
  g.font='700 26px Georgia,serif';g.fillText('Tomo VII',w/2,300)});
const mugTex=()=>tex(512,256,(g,w,h,ink)=>{
  g.fillStyle=ink?'#030305':'#1c1f3f';g.fillRect(0,0,w,h);g.fillStyle=ink?INK:'#fff';
  for(let i=0;i<60;i++){const s=i%7===0?7:3;g.fillRect((i*137)%w,(i*71)%h,s,s)}
  for(const x of [128,384]){g.fillStyle=ink?'#030305':'#ff8a3c';g.strokeStyle=ink?INK:'#ffe08a';g.lineWidth=10;g.beginPath();g.arc(x,128,48,0,7);g.fill();if(ink)g.stroke();
    g.beginPath();g.ellipse(x,128,84,20,-.35,0,7);g.stroke()}});
const floorTex=()=>{const t=tex(256,256,(g,w,h,ink)=>{for(let i=0;i<4;i++){g.fillStyle=ink?'#030305':((i+(i>>1))%2?'#b8a27c':'#e6d5ac');g.fillRect((i%2)*128,(i>>1)*128,128,128);
    if(ink){g.strokeStyle='#142a80';g.lineWidth=4;g.strokeRect((i%2)*128,(i>>1)*128,128,128)}}});t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(4,32);return t};

/* ---------- mundo de fantasía (estilo aventura) ---------- */
const grassTex=()=>{const t=tex(256,256,(g,w,h)=>{g.fillStyle='#8fdc8a';g.fillRect(0,0,w,h);g.fillStyle='#ffe9b0';g.fillRect(w*.33,0,w*.34,h);
    g.fillStyle='#74c97c';for(let i=0;i<16;i++){const x=(i*67)%w;if(x>w*.27&&x<w*.7)continue;g.beginPath();g.ellipse(x,(i*101)%h,5,2.5,0,0,7);g.fill()}
    g.fillStyle='#f2d08c';for(let i=0;i<7;i++){g.beginPath();g.ellipse(w*.38+(i*37)%(w*.25),(i*83)%h,5,3,0,0,7);g.fill()}});t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(1,8);return t};
const meadow=mat=>{
  const s=OL;OL=outline();const m={a:mat('#ff9ec4'),b:mat('#c7a4f2'),c:mat('#ffe27a'),d:mat('#7fd6c2'),stem:mat('#fff3dc'),hill:mat('#7fd08a'),hill2:mat('#a9e0a0'),mt:mat('#cdb4ee'),book:mat('#f2857c'),page:mat('#fff8e0')};
  const F=C.floor;F.material.map.dispose();F.material.map=grassTex();F.scale.set(2.6,1,1);
  const ball=(r,k,x,y,z,p,sy=1)=>mesh(new T.SphereGeometry(r,24,18),k,p,{p:[x,y,z],s:[1,sy,1]});
  for(let i=0;i<MODS;i++){const g=new T.Group();g.userData.i=i;hall.add(g);
    for(const q of [-1,1]){const k=(i*2+(q>0?1:0))%6,x=q*(4.6+(i*7%5)*.55),z=q*1.2,c=[m.a,m.b,m.c,m.d][(i+(q>0?2:0))%4];
      if(k%3===0){mesh(new T.CylinderGeometry(.13,.2,3.2,14),m.stem,g,{p:[x,1.6,z]});ball(1.15,c,x,3.9,z,g)}
      else if(k%3===1){mesh(new T.CylinderGeometry(.12,.17,1.8,14),m.stem,g,{p:[x,.9,z]});for(let n=0;n<3;n++)ball(.95-n*.25,c,x,1.9+n*.85,z,g,.7)}
      else{mesh(new T.BoxGeometry(1.5,2.6,.5),m.book,g,{p:[x,.9,z],r:[.1,-q*.5,q*.22]});mesh(new T.BoxGeometry(1.4,2.66,.36),m.page,g,{p:[x,.93,z],r:[.1,-q*.5,q*.22]})}
      ball(.42,m.hill,q*3.3,.02,-q*1.6,g,.7);ball(.3,m.hill2,q*3.75,.02,-q*1.3,g,.8)}}
  for(const [x,z,r,k,y] of [[-15,-40,12,'hill',.6],[13,-44,14,'hill2',.55],[0,-54,15,'hill',.42],[-32,-48,17,'mt',1],[31,-52,16,'mt',1.1]])ball(r,m[k],x,-1,z,world,y);
  /* escuela-torre con forma de lápiz, al fondo */
  mesh(new T.CylinderGeometry(1.7,1.7,12,6),m.c,world,{p:[6,8,-40]});mesh(new T.ConeGeometry(1.9,3.6,6),m.stem,world,{p:[6,15.6,-40]});mesh(new T.ConeGeometry(.62,1.2,6),m.b,world,{p:[6,17,-39.9]});
  const w=new T.MeshBasicMaterial({color:'#ffffff',fog:false});
  for(const [x,y,z] of [[-13,15,-46],[12,19,-50],[-4,21,-52]])for(const [a,b,r] of [[-1.9,0,1.3],[0,.5,1.8],[2,0,1.4]]){const c=mesh(new T.SphereGeometry(r,20,14),w,world,{p:[x+a,y+b,z],s:[1,.75,.5],flat:1});c.material=w}
  OL=s};
const trunk=mat=>{const s=OL;OL=outline();
  mesh(new T.CylinderGeometry(.72,.95,7.5,28),mat('#e8a58f'),pillar,{p:[0,3.7,-.25]});
  for(const [y,r] of [[7.6,2],[8.6,1.6]])mesh(new T.SphereGeometry(r,26,18),mat('#ff9ec4'),pillar,{p:[r-1.2,y,-.3],s:[1,.7,1]});
  mesh(new T.TorusGeometry(.17,.035,8,20),mat('#b8705f'),pillar,{p:[.1,1.5,.62],r:[-.03,0,0],flat:1});OL=s};

/* ---------- construcción ---------- */
let world,C,hall,drops,pillar;
const STEP=6,MODS=9;
const build=()=>{
  if(world){scene.remove(world);world.traverse(o=>{o.geometry?.dispose();for(const m of o.material?[].concat(o.material):[]){m.map?.dispose();m.dispose()}})}
  world=new T.Group();scene.add(world);
  const ink=S.style==='ink',adv=S.style==='adv';OL=null;
  const COL={skin:'#f0ad84',skin2:'#c97c5c',cardi:'#8d2f4b',cuff:'#6d2038',shirt:'#fff4dc',tie:'#f2b01e',pants:'#36405f',shoe:'#5b3220'};
  if(adv)Object.assign(COL,{skin:'#ffc9a8',skin2:'#ee9a86',cardi:'#b46fc9',cuff:'#8a4fa3',shirt:'#fff8e6',tie:'#ffd84a',pants:'#5a78c8',shoe:'#6b4a8a'});
  scene.background=new T.Color(ink?'#000':adv?'#a5e3f0':'#33261f');scene.fog=ink?new T.Fog(0,8,44):adv?new T.Fog('#c9f0ee',16,60):new T.Fog('#33261f',14,46);

  /* pasillo */
  hall=new T.Group();world.add(hall);
  const edge=(m)=>{if(S.style==='comic'||ink){const l=new T.LineSegments(new T.EdgesGeometry(m.geometry,30),new T.LineBasicMaterial({color:ink?'#1c3cb8':'#1b1210'}));m.add(l)}return m};
  const M={low:mat('#2b8c84'),up:mat('#f3dfae'),lock:mat('#e2703a'),lock2:mat('#c9562b'),door:mat('#8a5a34'),ceil:mat('#d9cba4'),dark:mat('#2a2019'),lamp:mat('#fff7d6',{glow:1}),note:mat('#fffbe9')};
  const bx=(w,h,d,m,x,y,z,p)=>edge(mesh(new T.BoxGeometry(w,h,d),m,p,{p:[x,y,z]}));
  const fl=mesh(new T.PlaneGeometry(9,72),mat(0,{map:floorTex()}),world,{r:[-PI/2,0,0],p:[0,.0,-20]});fl.castShadow=false;C={floor:fl};
  if(adv)meadow(mat);else{
  for(let i=0;i<MODS;i++){const g=new T.Group();g.userData.i=i;hall.add(g);
    for(const s of [-1,1]){bx(.3,2.2,STEP,M.low,s*4.4,1.1,0,g);bx(.3,4.4,STEP,M.up,s*4.4,4.4,0,g)}
    bx(9,.2,STEP,M.ceil,0,6.6,0,g);bx(1.7,.12,2.6,M.lamp,0,6.45,0,g);
    for(let k=0;k<4;k++){const z=-2.1+k*.95;bx(.6,3.5,.9,k%2?M.lock:M.lock2,-4,1.75,z,g);bx(.05,.3,.08,M.dark,-3.68,1.9,z+.25,g);for(let q=0;q<3;q++)bx(.04,.05,.5,M.dark,-3.69,2.9+q*.14,z,g)}
    bx(.2,4,2,M.door,4.22,2,-.8,g);bx(.06,1,.9,M.dark,4.1,2.9,-.8,g);bx(.12,.12,.3,M.lamp,4.08,1.8,0,g);
    bx(.06,1.3,1.9,M.dark,4.2,3.1,1.8,g);bx(.05,.5,.4,M.note,4.15,3.3,1.4,g);bx(.05,.42,.5,M.note,4.15,2.9,2.1,g)}
  bx(9,7,.3,M.up,0,3.4,-44,world)}
  pillar=new T.Group();world.add(pillar);if(adv){trunk(mat)}else{bx(1.7,6.6,.8,M.low,0,3.3,0,pillar);bx(1.8,.35,.9,M.up,0,.17,0,pillar);bx(1.0,1.3,.04,M.note,.05,3.4,.42,pillar);
  for(let q=0;q<5;q++)bx(.7,.05,.02,M.dark,.05,3.8-q*.19,.45,pillar)}

  /* personaje */
  if(S.style==='comic'||ink||adv)OL=outline();
  const root=C.root=new T.Group();world.add(root);
  const skin=mat(COL.skin,{gloss:1}),skin2=mat(COL.skin2,{solid:1}),cardi=mat(COL.cardi),black=mat('#120d0c',{gloss:1,solid:1}),white=mat('#fffdf2',{gloss:1});
  const prof=[[.05,1.0],[.4,1.02],[.5,1.2],[.5,1.45],[.44,1.75],[.36,2.0],[.22,2.16],[.1,2.2]].map(p=>new T.Vector2(...p));
  const body=C.body=new T.Group();root.add(body);body.scale.z=.85;
  mesh(new T.LatheGeometry(prof,seg(36)),cardi,body);
  const big=prof.slice(1,7).map(p=>new T.Vector2(p.x*1.025+.004,p.y));
  mesh(new T.LatheGeometry(big,8,-.36,.72),mat(COL.shirt),body,{flat:1});
  const tie=new T.Shape();tie.moveTo(-.05,.0);tie.lineTo(.05,0);tie.lineTo(.12,-.68);tie.lineTo(0,-.84);tie.lineTo(-.12,-.68);
  mesh(new T.ExtrudeGeometry(tie,{depth:.03,bevelEnabled:false}),mat(COL.tie),body,{p:[0,2.02,.4],r:[-.2,0,0]});
  mesh(new T.SphereGeometry(.09,seg(16),seg(12)),mat(COL.tie),body,{p:[0,2.05,.37],s:[1,.8,.7]});
  for(const y of [1.3,1.55])mesh(new T.SphereGeometry(.035,seg(10),seg(8)),mat(COL.tie),body,{p:[.23,y,.46],flat:1});
  C.neck=tube(6,.11,skin,root);
  C.limb={};for(const k of ['la','ra'])C.limb[k]=tube(16,t=>adv?.085:.115-.03*t,cardi,root);
  for(const k of ['ll','rl'])C.limb[k]=tube(16,t=>adv?.09:.15-.045*t,mat(COL.pants),root);
  C.hand={};for(const k of ['la','ra']){const h=C.hand[k]=new T.Group();root.add(h);
    mesh(new T.CylinderGeometry(.1,.115,.1,seg(16)),mat(COL.shirt),h,{p:[0,.02,0]});
    mesh(new T.SphereGeometry(.13,seg(18),seg(12)),skin,h,{p:[0,-.12,0],s:[1,1.05,.7]});
    const sd=k==='la'?-1:1;
    [-1,0,1].forEach(i=>mesh(new T.CapsuleGeometry(.036,.17,4,seg(10)),skin,h,{p:[i*.082,-.29,.03],r:[-.3,0,i*.2]}));
    mesh(new T.CapsuleGeometry(.038,.1,4,seg(10)),skin,h,{p:[sd*.14,-.14,.04],r:[-.3,0,sd*.9]})}
  C.foot={};for(const k of ['ll','rl']){const f=C.foot[k]=new T.Group();root.add(f);mesh(new T.SphereGeometry(.2,seg(20),seg(14)),mat(COL.shoe,{gloss:.8}),f,{p:[0,.0,.16],s:[.85,.62,1.75]})}

  const head=C.head=new T.Group();root.add(head);const hd=C.hd=new T.Group();head.add(hd);hd.position.y=1.12;
  const hg=new T.SphereGeometry(1,seg(56),seg(44)),hp=hg.attributes.position;
  for(let i=0;i<hp.count;i++){const y=hp.getY(i),w=wide(y);hp.setXYZ(i,hp.getX(i)*W*w,y*H,hp.getZ(i)*D*w)}
  hg.computeVertexNormals();mesh(hg,skin,hd);
  for(const s of [-1,1]){mesh(new T.SphereGeometry(.2,seg(18),seg(14)),skin,hd,{p:[s*.99,-.05,-.05],s:[.45,1.15,.8],r:[0,0,-s*.18]});
    mesh(new T.TorusGeometry(.1,.018,6,seg(16),4),skin2,hd,{p:[s*1.06,-.05,.06],r:[0,s*.7,1],flat:1})}
  if(S.style==='comic'||ink||adv){const g=ink?new T.MeshBasicMaterial({color:'#7e9bff'}):new T.MeshBasicMaterial({color:'#fff'});
    patch(g,hd,.34,.62,-.95,-.2,1.012);patch(g,hd,.5,.6,.0,.16,1.012)}
  C.eye=[-1,1].map(s=>{const e=new T.Group();hd.add(e);e.userData.s=s;
    mesh(new T.SphereGeometry(1,seg(32),seg(24)),white,e);
    const l=e.userData.look=new T.Group();e.add(l);
    if(!ink&&!adv){mesh(new T.SphereGeometry(1.012,seg(26),6,0,PI*2,0,.44),mat('#7fa03a',{gloss:1}),l,{r:[PI/2,0,0],flat:1})}
    mesh(new T.SphereGeometry(1.026,seg(26),6,0,PI*2,0,ink?.36:adv?.3:.25),black,l,{r:[PI/2,0,0],flat:1});
    if(!ink)mesh(new T.SphereGeometry(1.04,10,4,0,PI*2,0,.09),new T.MeshBasicMaterial({color:'#fff'}),l,{r:[PI/2-.2,-.0,-.0],flat:1}).rotation.z=.2;
    e.userData.up=mesh(new T.SphereGeometry(1.07,seg(28),seg(14),0,PI*2,0,PI/2),skin,e);
    e.userData.dn=mesh(new T.SphereGeometry(1.06,seg(28),seg(14),0,PI*2,PI/2,PI/2),skin,e);return e});
  mesh(new T.SphereGeometry(.066,seg(18),seg(12)),mat(adv?'#8a4a3a':'#5a2c1e',{solid:1}),hd,{p:surf(0,.93,.012).toArray(),s:[1,1,.75],flat:1}); /* lunar */
  C.brow=[-1,1].map(s=>tube(8,t=>.02+.035*sin(PI*t),mat('#4b3428',{solid:1}),hd,{flat:1}));
  C.bag=[-1,1].map(s=>tube(8,t=>.004+.016*sin(PI*t),skin2,hd,{flat:1}));
  C.cheek=[-1,1].map(s=>tube(8,t=>.004+.018*sin(PI*t),skin2,hd,{flat:1}));
  /* boca: rejilla sobre la superficie de la cara */
  const nx=26,ny=12,mg=new T.BufferGeometry(),mp=new Float32Array((nx+1)*(ny+1)*3),mn=mp.slice(),mu=new Float32Array((nx+1)*(ny+1)*2),mi=[];
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+nx+1;mi.push(a,b,a+1,b,b+1,a+1)}
  mg.setIndex(mi);[['position',mp,3],['normal',mn,3],['uv',mu,2]].forEach(([k,a,n])=>mg.setAttribute(k,new T.BufferAttribute(a,n)));
  const mm=mesh(mg,mat(0,{map:teethTex(),gloss:1}),hd,{flat:1});mm.frustumCulled=false;
  const lipM=mat('#7a2530',{solid:1,gloss:1});C.lip=[0,1].map(()=>tube(24,t=>.012+.018*sin(PI*t),lipM,hd,{flat:1}));
  C.mouth=(sm,op)=>{const w=.6*pow(sm,.7),yc=-.47;
    const top=u=>yc-.05+.21*sm*u*u,bot=u=>top(u)-(.36+.1*sm+.24*op)*pow(max(0,1-u*u),.62);
    for(let j=0;j<=ny;j++){const a=.5-.27*op,b=.5+.27*op;let t,v;
      if(j<=5){t=a*j/5;v=.4*j/5}else if(j===6){t=.5;v=.5}else{t=b+(1-b)*(j-7)/5;v=.6+.4*(j-7)/5}
      for(let i=0;i<=nx;i++){const u=i/nx*2-1,y=top(u)+(bot(u)-top(u))*t,p=surf(u*w,y,.022+.03*sin(PI*t)*(1-u*u)),n=headNormal(p),q=j*(nx+1)+i;
        mp.set([p.x,p.y,p.z],q*3);mn.set([n.x,n.y,n.z],q*3);mu[q*2]=i/nx;mu[q*2+1]=1-v}}
    for(const k of ['position','normal','uv'])mg.attributes[k].needsUpdate=true;
    C.lip[0].set(t=>{const u=t*2-1;return surf(u*w*1.03,top(u),.03)});C.lip[1].set(t=>{const u=t*2-1;return surf(u*w*1.03,bot(u),.03)});
    C.cheek.forEach((c,i)=>{const s=i?1:-1;c.set(t=>surf(s*(w+.06+.07*sin(PI*t)),top(1)+.15-.34*t,.004))})};

  /* taza */
  const mug=C.mug=new T.Group();root.add(mug);
  mesh(new T.CylinderGeometry(.24,.22,.5,seg(32),1,true),mat(0,{map:mugTex(),gloss:1,side:ink?T.FrontSide:T.DoubleSide}),mug);
  mesh(new T.CylinderGeometry(.215,.215,.02,seg(24)),mat('#3b1f12',{gloss:1}),mug,{p:[0,.17,0],flat:1});
  mesh(new T.CylinderGeometry(.22,.22,.02,seg(24)),mat('#1c1f3f'),mug,{p:[0,-.25,0]});
  mesh(new T.TorusGeometry(.14,.036,8,seg(24)),mat('#ff8a3c',{gloss:1}),mug,{p:[.31,0,0],s:[.8,1.1,1]});
  /* libro */
  const book=C.book=new T.Group();root.add(book);C.half=[-1,1].map(s=>{const h=new T.Group();book.add(h);
    const cov=mat('#b3261e'),face=mat(0,{map:coverTex()});
    mesh(new T.BoxGeometry(.86,1.16,.05),[cov,cov,cov,cov,face,cov],h,{p:[s*.43,0,.0]});
    mesh(new T.BoxGeometry(.8,1.08,.13),mat('#fbf0cf'),h,{p:[s*.41,0,-.09]});return h});
  C.spine=mesh(new T.CylinderGeometry(.06,.06,1.16,seg(12)),mat('#8e1b15'),book);

  /* bocadillo de mortadela */
  const sn=C.snack=new T.Group();root.add(sn);const bread=mat('#e3a34f'),crumb=mat('#fff0cc'),mort=mat('#f58fa3'),
    mortF=mat(0,{map:tex(128,128,(g,w,h,ink)=>{g.fillStyle=ink?'#030305':'#f9a5b4';g.fillRect(0,0,w,h);for(let i=0;i<22;i++){g.fillStyle=ink?INK:i%4?'#fff1ee':'#86b04e';g.beginPath();g.arc((i*47)%w,(i*83)%h,i%4?6:5,0,7);g.fill()}})});
  for(const q of [1,-1]){mesh(new T.CapsuleGeometry(.17,.42,8,seg(20)),bread,sn,{p:[0,q*.1,0],r:[0,0,PI/2],s:[.62,1,1]});mesh(new T.BoxGeometry(.5,.03,.33),crumb,sn,{p:[0,q*.05,0],flat:1})}
  for(let i=0;i<4;i++)mesh(new T.CylinderGeometry(.18,.18,.028,seg(24)),[mort,mortF,mortF],sn,{p:[-.24+i*.16,.012*(i%2?1:-1),.1],r:[.32+.12*(i%2),0,(i%2?.1:-.1)]});

  /* sudor */
  const dg=new T.SphereGeometry(1,seg(14),seg(12)),dp=dg.attributes.position;
  for(let i=0;i<dp.count;i++){const y=dp.getY(i);if(y>0){const k=1-.75*y*y;dp.setXYZ(i,dp.getX(i)*k,y*1.7,dp.getZ(i)*k)}}dg.computeVertexNormals();
  const dm=S.style==='vinyl'?new T.MeshPhysicalMaterial({color:'#dff4ff',roughness:.02,transparent:true,opacity:.72,clearcoat:1,envMap:envTex,envMapIntensity:1.6}):mat('#8fdcff',{gloss:1});
  drops=Array.from({length:26},(_,i)=>{const m=mesh(dg,dm,i<15?hd:root);m.castShadow=false;const r=n=>{const x=sin(i*12.9898+n*78.233)*43758.5;return x-Math.floor(x)};
    m.userData={i,r,ph:r(1),sp:.1+.12*r(2),az:(r(3)*2-1)*1.5,sz:.03+.028*r(4)};return m});
  E.onBuild?.(world,{mesh,tube,bez,mat,V,T});
  R.shadowMap.enabled=!ink;
};

/* ---------- escenas ---------- */
const smooth=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const base=()=>({root:[0,0,0],rot:[0,0,0],bob:[0],hr:[0,0,0],lh:[.95,1.75,.75],rh:[-.95,1.3,.3],le:[.98,1.25,.1],re:[-1,1.5,-.1],lf:[.3,.12,0],rf:[-.3,.12,0],ft:[0,0],
  mug:[0,0,0],bp:[0,0,0],br:[0,0,0],bo:[1.5],look:[0,0],lid:[0],low:[0],brow:[0],open:[0],sm:[1],cam:[.6,3.0,9.6],tgt:[0,3.3,0],pil:[7],light:[1]});
const POSE={
 clase(t){const p=base(),c=t%9,sip=smooth(4.6,5.4,c)*(1-smooth(6.9,7.6,c)),peek=smooth(2.6,2.9,c)*(1-smooth(4.2,4.5,c));
  p.bob=[sin(t*1.7)*.02];p.rh=[-.62,1.72,1.0];p.re=[-1.05,1.45,.3];p.bp=[.12,.42,.16];p.br=[-.42,.18,.04];p.bo=[.38];
  p.lh=[.98-.42*sip,1.8+.98*sip,.85+.45*sip];p.le=[1.1+.25*sip,1.35+.1*sip,.35];p.mug=[-.75*sip,-.2,.5*sip];
  p.hr=[.13-.15*peek-.2*sip,-.1+.14*peek,.03*sin(t*.8)];p.look=[-.12+.16*sin(t*2.4)*(1-peek)*(1-sip),-.5*(1-peek)*(1-sip)];p.lid=[.35*(1-peek)+.25*sip];p.brow=[.5*peek];p.sm=[.82+.3*peek];return p},
 merienda(t){const p=base(),c=t%5,b=smooth(.5,1.1,c)*(1-smooth(1.8,2.3,c)),ch=smooth(1.9,2.2,c)*(1-smooth(4.3,4.6,c));
  p.bob=[sin(t*1.7)*.02];p.rh=[-.95+.43*b,1.85+.86*b,1.0+.36*b];p.re=[-1.15-.1*b,1.4,.35];p.lh=[1.0,1.75,.85];p.le=[1.1,1.35,.35];
  p.hr=[.1*b,-.08+.06*sin(t*.8),.05*sin(t*1.1)];p.look=[-.1*(1-b),-.45*(1-ch)*(1-b)-.35*b];p.lid=[.45*ch+.1];p.brow=[.6*ch];p.sm=[.95-.1*ch];
  p.open=[.75*b*(1-smooth(1.25,1.45,c))+.16*ch*(.5+.5*sin(t*13))];return p},
 acecha(t){const p=base(),c=t%8,z=smooth(0,6,c);
  p.root=[1.5,0,-.35];p.rot=[0,-.1,.36+.03*sin(t*.9)];p.hr=[.06,-.08,.1+.2*smooth(3,3.5,c)];p.pil=[1.95];
  p.rh=[.42,1.95,1.62];p.re=[-.75,1.35,1.5];p.lh=[.8,1.7,.3];p.look=[-.02+.02*sin(t*9),-.02];p.lid=[-.1];p.low=[.2];p.brow=[-.7];p.sm=[1.02+.24*z];p.open=[.12*smooth(5,6,c)];
  p.cam=[-.5,2.5,9.6-2.1*z];p.tgt=[.2,3.35,0];const f=c>2.6&&c<3.2?(sin(t*60)>0?.35:1):1;p.light=[(S.style==='adv'?.75:.55)*f];p.bp=[0,-.4,-.4];p.br=[0,-PI/2,0];return p},
 persigue(t){const p=base(),w=t*11,s=sin(w),c=t%2.6,up=1-smooth(1.55,1.68,c)+smooth(2.05,2.5,c);
  p.bob=[abs(cos(w))*.2];p.rot=[.17,0,s*.05];p.hr=[-.12,s*.06,-s*.09];
  p.lf=[.24,.14+max(0,cos(w))*.6,s*.95];p.rf=[-.24,.14+max(0,-cos(w))*.6,-s*.95];p.ft=[max(0,cos(w))*.7-.1,max(0,-cos(w))*.7-.1];
  p.rh=[-1.42+.75*(1-up),1.9+1.6*up,.45+1.15*(1-up)];p.re=[-1.35,1.6,.2];p.bp=[-.04,.5*up,.45*(1-up)+.05];p.br=[-.35+1.75*(1-up),-PI/2+.35,.12];
  p.lh=[1.15,1.9+s*.12,.75];p.le=[1.15,1.3,.1];p.mug=[.2*s,0,-.25*s];p.look=[0,-.05];p.lid=[-.15];p.brow=[-1];p.open=[.5+.3*sin(t*7)];p.sm=[1.18];
  p.cam=[.5+.05*sin(t*23),1.75+.05*sin(t*31),8.6];p.tgt=[-.2,3.35,0];return p},
 sermon(t){const p=base(),g=sin(t*2.1),h=smooth(-.3,.5,g),talk=t%5<4.1?1:0;
  p.bob=[abs(sin(t*4.2))*.05*talk];p.rot=[0,.1*sin(t*1.05),.05*g];p.hr=[-.06+.07*sin(t*4.2)*talk,.2*sin(t*1.05),.13*g];
  p.lh=[1.1+.3*h,1.75+1.0*h,.8-.1*h];p.le=[1.25,1.3,.3];p.mug=[0,.3,-.3*h];
  p.rh=[-1.05-.25*(1-h),1.55+.9*(1-h),.75];p.re=[-1.3,1.35,.1];p.bp=[-.1,.3,.1];p.br=[-.1,-PI/2+.3,.3*g];
  p.look=[.18*sin(t*1.05),.05];p.lid=[.12-.3*h];p.brow=[.9*g];p.open=[talk*(.15+.55*abs(sin(t*8.3)*sin(t*3.1)))];p.sm=[.95];p.cam=[-1.5,2.7,9.6];return p}};

/* ---------- posproceso ---------- */
const target=(w,h)=>{const low=S.style==='retro';return new T.WebGLRenderTarget(low?max(2,250*w/h|0):w,low?250:h,{type:T.HalfFloatType,samples:low?0:4,minFilter:low?T.NearestFilter:T.LinearFilter,magFilter:low?T.NearestFilter:T.LinearFilter})};
const post=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{m:{value:null},mode:{value:0},res:{value:new T.Vector2()},px:{value:1}},
 vertexShader:`varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`uniform sampler2D m;uniform int mode;uniform vec2 res;uniform float px;varying vec2 u;
 float by(vec2 p){p=mod(floor(p),4.);float a=mod(p.x,2.),b=mod(p.y,2.),c=floor(p.x/2.),d=floor(p.y/2.);return (4.*(2.*a+3.*b-4.*a*b)+(2.*c+3.*d-4.*c*d))/16.;}
 vec3 srgb(vec3 c){c=max(c,0.);return mix(12.92*c,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));}
 void main(){vec3 c=texture2D(m,u).rgb;
  if(mode==1){c*=1.3;c=c*(1.0+c*.12)/(1.0+c*.12);c=srgb(min(c,1.));float l=dot(c,vec3(.3,.59,.11));vec2 p=mat2(.707,-.707,.707,.707)*gl_FragCoord.xy/(4.6*px);float r=length(fract(p)-.5);
    float k=smoothstep(.62,.12,l)*.5;c*=mix(1.,.72,1.-smoothstep(k-.09,k+.09,r));c=mix(vec3(dot(c,vec3(.33))),c,1.14);}
  else if(mode==0){c*=1.45;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=srgb(min(c,1.));vec2 q=u-.5;c*=1.-dot(q,q)*.75;}
  else if(mode==4){c=c*(1.0+c*.05)/(1.0+c*.12);c=srgb(min(c,1.));}
  else if(mode==3){c=srgb(min(c*1.35,1.));vec2 p=u*res;c=floor(c*15.+by(p))/15.;}
  else c=srgb(c);
  gl_FragColor=vec4(c,1.);}`});
const quad=new T.Scene(),qc=new T.OrthographicCamera(-1,1,1,-1,0,1);{const q=new T.Mesh(new T.PlaneGeometry(2,2),post);q.frustumCulled=false;quad.add(q)}
/* ---------- bucle ---------- */
/* v: estado de una vista {cur,t,run,speed,chase,yaw,pitch,zoom,aspect,mugAt,sky,fog}. Cada viñeta tiene la suya. */
const inv=new T.Quaternion(), eul=new T.Euler();
const apply=(goal,dt,v)=>{
  const t=v.t,chase=v.chase,k=v.cur?1-Math.exp(-dt*(chase?26:11)):1;
  if(!v.cur)v.cur=goal;else for(const n in goal)goal[n].forEach((x,i)=>v.cur[n][i]+=(x-v.cur[n][i])*k);
  const p=v.cur,{root,body,head,hd}=C;
  root.position.set(...p.root);root.rotation.set(...p.rot);const b=p.bob[0];
  body.position.y=b;pillar.position.set(p.pil[0],0,.55);pillar.visible=p.pil[0]<5;
  const up=(a)=>V(a[0],a[1]+b,a[2]);
  C.neck.set(q=>V(0,2.08+b+q*.4,0));
  head.position.set(0,2.32+b,0);head.rotation.set(...p.hr);hd.scale.setScalar(S.head);hd.position.y=1.12*S.head;
  const down=V(0,-1,0),d=V();
  for(const [n,sh,e,h] of [['la',V(.36,1.98+b,0),up(p.le),up(p.lh)],['ra',V(-.36,1.98+b,0),up(p.re),up(p.rh)]]){
    C.limb[n].set(bez(sh,e,h));C.hand[n].position.copy(h);d.subVectors(h,e).normalize();C.hand[n].quaternion.setFromUnitVectors(down,d)}
  for(const [n,s,f,i] of [['ll',1,p.lf,0],['rl',-1,p.rf,1]]){const hip=V(s*.2,1.12+b,0),ft=V(f[0],f[1]+.06,f[2]);
    C.limb[n].set(bez(hip,V(s*.42,(hip.y+ft.y)/2+.12,max(hip.z,ft.z)+.22),ft));C.foot[n].position.set(f[0],f[1],f[2]);C.foot[n].rotation.set(p.ft[i],s*.22,0)}
  const la=C.hand.la,ra=C.hand.ra,g1=V(0,-.16,0).applyQuaternion(la.quaternion),g2=V(0,-.16,0).applyQuaternion(ra.quaternion);
  C.mug.position.copy(la.position).add(g1).add(V(-.3*cos(p.mug[2]),.02-.3*sin(p.mug[2]),.05));C.mug.rotation.set(...p.mug);
  C.book.position.copy(ra.position).add(g2).add(V(...p.bp));C.book.rotation.set(...p.br);C.book.visible=!v.noBook&&!v.snack;C.snack.visible=!!v.snack;C.snack.position.copy(ra.position).add(g2).add(V(.2,.06,.14));C.snack.rotation.set(.3,.25,.1);
  if(v.mugAt){const [x,y,z,rx=0,ry=0,rz=0]=v.mugAt;root.updateMatrixWorld();C.mug.position.copy(root.worldToLocal(V(x,y,z)));C.mug.quaternion.setFromEuler(eul.set(rx,ry,rz)).premultiply(inv.copy(root.quaternion).invert())}
 C.half[0].rotation.y=-p.bo[0];C.half[1].rotation.y=p.bo[0];const th=.15*sin(p.bo[0]);C.half[0].position.x=-th;C.half[1].position.x=th;C.spine.scale.x=1+th*17;
  const bl=t%3.7<.13||(t%7.4>3.95&&t%7.4<4.06)?1:0,ES=S.eyes;
  C.eye.forEach(e=>{const s=e.userData.s,x=s*.375,y=.27,q=surf(x,y);e.position.set(x*(.9+.1*ES),y,q.z-.1+.07*(ES-1));e.scale.set(.285*ES,.41*ES,.29*ES);e.rotation.z=-s*.05;
    e.userData.look.rotation.set(-p.look[1]*.9,p.look[0]-s*.06,0);
    const l=bl?1:clamp(p.lid[0],-.3,S.style==='ink'?-.1:1);e.userData.up.rotation.x=-.98+l*1.02;e.userData.dn.rotation.x=.98-(bl?.98:p.low[0]*1.1)});
  C.brow.forEach((m,i)=>{const s=i?1:-1,a=p.brow[0];m.set(q=>surf(s*(.14+.5*q),.27+.43*ES+.1+.07*sin(PI*q)+(a<0?-a*(q-.5)*.26:a*.1*(i?1.4:.5)),.03))});
  C.bag.forEach((m,i)=>{const s=i?1:-1;m.set(q=>{const a=(q-.5)*1.9;return surf(s*.375+sin(a)*.3*ES,.27-cos(a)*.46*ES,.008)})});
  C.mouth(S.smile*p.sm[0],clamp(p.open[0],0,1));
  /* sudor */
  const n=S.sweat;
  drops.forEach(m=>{const u=m.userData,on=u.i<15?u.i/15<n:(chase&&(u.i-15)/11<n);m.visible=!!on;if(!on)return;
    if(u.i<15){const f=(u.ph+t*u.sp*(.5+n))%1,th=.42+1.75*pow(f,1.4),fz=max(.001,Math.min(f*8,(1-f)*8,1)),az=u.az+(u.az>0?.12:-.12)*f,q=onHead(th,az,1.015);
      m.position.copy(q);m.scale.setScalar(u.sz*fz*(.8+.7*n));m.rotation.set(0,az,0);
      if(q.z>.3&&abs(q.x)<.72&&q.y<.75&&q.y>-1.05)m.position.z-=.3}
    else{const f=(u.ph*3+t*1.5)%1,a=u.r(5)*PI*2;m.position.set(cos(a)*(.7+1.5*f),4.2+sin(a)*.4+1.6*f-2.6*f*f,.2-2.2*f+sin(a)*.4);m.scale.setScalar(u.sz*1.7*(1-f*.6));m.rotation.z=-cos(a)*(.6+f)}});
  /* pasillo, cámara y luz */
  if(chase)v.run=(v.run||0)+dt*9.5;const run=v.run||0;
  if(v.sky){scene.background.set(v.sky);scene.fog.color.set(v.fog||v.sky)}
  hall.children.forEach(g=>{const L=STEP*MODS;g.position.z=9-((((g.userData.i*STEP-(-run))%L)+L)%L)+0});
  C.floor.material.map.offset.y=(run/ (72/32))%1;
  const L=p.light[0];key.intensity=2.5*L*(S.style==='vinyl'?.85:1);hemi.intensity=(S.style==='vinyl'?.75:1.5)*(.35+.65*L);rim.intensity=1+1.6*(1-L);
  const fit=v.fit||max(1.04,.8/v.aspect),tg=V(...p.tgt),o=V(...p.cam).sub(tg).multiplyScalar(fit*(v.zoom||1)),sp=new T.Spherical().setFromVector3(o);
  cam.aspect=v.aspect;cam.updateProjectionMatrix();sp.theta+=v.yaw||0;sp.phi=clamp(sp.phi+(v.pitch||0),.5,1.75);cam.position.setFromSpherical(sp).add(tg);cam.position.y=max(.35,cam.position.y);
  cam.position.x=clamp(cam.position.x,-3.5,3.9);cam.lookAt(tg);
};
const MODE={adv:4,comic:1,vinyl:0,ink:2,retro:3};
const draw=(rt,w,h,dpr=1)=>{R.setRenderTarget(rt);R.render(scene,cam);R.setRenderTarget(null);R.setViewport(0,0,w/dpr,h/dpr);
  const u=post.uniforms;u.m.value=rt.texture;u.mode.value=MODE[S.style];u.res.value.set(rt.width,rt.height);u.px.value=dpr;R.render(quad,qc)};
return Object.assign(E,{build,apply,draw,target,time,POSE,base,smooth,T,V});
};
