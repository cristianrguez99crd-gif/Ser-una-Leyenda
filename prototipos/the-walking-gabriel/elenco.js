/* Alumnos (lápiz y goma) y atrezo. Elenco(E,X) rellena X al construir el mundo de Gabriel(). */
window.Elenco=(E,X)=>{
const {sin,cos,abs,max,min,PI}=Math,{T,V}=E;
/* ---------- alumnos y atrezo ---------- */
E.onBuild=(world,{mesh,tube,bez,mat})=>{
  const dark=mat('#2a1a1c'),mouthM=mat('#7a2338'),tongue=mat('#ff8fa0'),cover=mat('#3f9fd0'),page=mat('#fff8e0');
  const kid=(k,skin,limb)=>{const g=new T.Group(),b=new T.Group();world.add(g);g.add(b);const lm=mat(limb),o={g,b};
    if(k==='goma'){const sh=new T.Shape(),w=.44,h=.52,r=.16;sh.moveTo(-w+r,-h);sh.lineTo(w-r,-h);sh.quadraticCurveTo(w,-h,w,-h+r);sh.lineTo(w,h-r);sh.quadraticCurveTo(w,h,w-r,h);sh.lineTo(-w+r,h);sh.quadraticCurveTo(-w,h,-w,h-r);sh.lineTo(-w,-h+r);sh.quadraticCurveTo(-w,-h,-w+r,-h);
      mesh(new T.ExtrudeGeometry(sh,{depth:.34,bevelSize:.06,bevelThickness:.06,bevelSegments:4,curveSegments:10}),mat(skin),b,{p:[0,1.02,-.17]});
      mesh(new T.BoxGeometry(1.06,.42,.52),mat('#5aa9e6'),b,{p:[0,.68,0]});o.top=1.6;o.f=.25;o.fy=1.2}
    else{mesh(new T.CylinderGeometry(.33,.33,1.25,6),mat(skin),b,{p:[0,1.2,0],r:[0,PI/6,0]});mesh(new T.CylinderGeometry(.12,.33,.42,6),mat('#ffe3bd'),b,{p:[0,2.03,0],r:[0,PI/6,0]});mesh(new T.ConeGeometry(.125,.2,6),dark,b,{p:[0,2.33,0],r:[0,PI/6,0]});
      mesh(new T.CylinderGeometry(.35,.35,.14,18),mat('#c9d3da'),b,{p:[0,.6,0]});mesh(new T.CylinderGeometry(.33,.3,.2,18),mat('#ff9ec4'),b,{p:[0,.44,0]});o.top=2.3;o.f=.31;o.fy=1.4}
    o.eye=[-1,1].map(s=>mesh(new T.SphereGeometry(.052,14,10),dark,b,{p:[s*.155,o.fy,o.f],s:[1,1.3,.6],flat:1}));
    o.brow=[-1,1].map(s=>mesh(new T.CapsuleGeometry(.016,.1,3,8),dark,b,{p:[s*.16,o.fy+.15,o.f+.01],r:[0,0,PI/2],flat:1}));
    o.m=mesh(new T.SphereGeometry(.13,20,14),mouthM,b,{p:[0,o.fy-.2,o.f-.01],flat:1});o.tg=mesh(new T.SphereGeometry(.07,14,10),tongue,b,{p:[0,o.fy-.25,o.f+.015],flat:1});
    o.arm=[0,1].map(()=>tube(12,.05,lm,g));o.leg=[0,1].map(()=>tube(12,.055,lm,g));
    o.hand=[0,1].map(()=>mesh(new T.SphereGeometry(.095,16,12),lm,g));o.foot=[0,1].map(()=>mesh(new T.SphereGeometry(.13,16,12),mat('#6b4a8a'),g,{s:[.85,.6,1.4]}));
    o.bump=mesh(new T.SphereGeometry(.2,20,14),mat('#ff7d8d'),b,{p:[k==='goma'?.12:0,o.top+(k==='goma'?.08:.02),0],s:[1,1.15,1]});
    o.stars=[0,1,2].map(()=>mesh(new T.OctahedronGeometry(.085),mat('#ffe14d'),g));
    const bk=o.book=new T.Group();g.add(bk);for(const s of [-1,1]){mesh(new T.BoxGeometry(.42,.55,.04),cover,bk,{p:[s*.2,0,s?.04:0],r:[0,s*.35,0]});mesh(new T.BoxGeometry(.38,.5,.05),page,bk,{p:[s*.2,0,-.01],r:[0,s*.35,0]})}
    /* q: x,z,y,ry,rx,rz, lh,rh,lf,rf, open, brow, eyes, book, hurt */
    o.pose=(q,t)=>{g.position.set(q.x,q.y||0,q.z);g.rotation.set(0,q.ry||0,0);b.rotation.set(q.rx||0,0,q.rz||0);
      const pt=(x,y,z)=>V(x,y,z).applyEuler(b.rotation),P=a=>V(...a);
      [q.rh,q.lh].forEach((h,i)=>{const s=i?1:-1,a=pt(s*(k==='goma'?.47:.31),.98,.05),c=P(h);o.arm[i].set(bez(a,V((a.x+c.x)/2+s*.22,min(a.y,c.y)-.12,(a.z+c.z)/2),c));o.hand[i].position.copy(c)});
      [q.rf||[-.2,.08,.05],q.lf||[.2,.08,.05]].forEach((h,i)=>{const s=i?1:-1,a=pt(s*.17,.42,0),c=P(h);o.leg[i].set(bez(a,V(s*.3,(a.y+c.y)/2+.08,max(a.z,c.z)+.12),c));o.foot[i].position.set(c.x,c.y,c.z+.06)});
      const e=q.eyes||1,bl=t%3.1<.12?.12:1;o.eye.forEach(m=>m.scale.set(e,1.3*e*bl,.6));o.brow.forEach((m,i)=>{m.position.y=o.fy+.12+.06*e;m.rotation.z=PI/2+(i?-1:1)*(q.brow||0)});
      const op=q.open||0;o.m.scale.set(.75+.25*op,.12+1.05*op,.35);o.tg.visible=op>.35;o.tg.position.y=o.fy-.2-.06*op;o.tg.scale.set(1,.6*op,.4);
      o.bump.visible=!!q.hurt;o.stars.forEach((m,i)=>{m.visible=!!q.hurt;const a=t*2.6+i*2.09;m.position.set(cos(a)*.5,o.top+.38+.05*sin(a*2),sin(a)*.4);m.rotation.y=t*3});
      bk.visible=!!q.book;if(q.book){bk.position.set(0,.72,.62);bk.rotation.set(-.5,0,0)}};
    return o};
  X.goma=kid('goma','#fff3f0','#ff9ec4');X.lapiz=kid('lapiz','#ffd84a','#f0a93a');
  const st=X.stump=new T.Group();world.add(st);mesh(new T.CylinderGeometry(.5,.62,1.15,26),mat('#c98a6b'),st,{p:[0,.57,0]});mesh(new T.CylinderGeometry(.46,.46,.03,26),mat('#ffe0b0'),st,{p:[0,1.16,0],flat:1});mesh(new T.TorusGeometry(.26,.018,6,26),mat('#c98a6b'),st,{p:[0,1.18,0],r:[PI/2,0,0],flat:1});
  const bu=X.bush=new T.Group();world.add(bu);for(const [x,y,r] of [[-.62,.3,.55],[.05,.42,.72],[.78,.3,.58]])mesh(new T.SphereGeometry(r,24,18),mat('#6cc98a'),bu,{p:[x,y,0],s:[1,.95,.7]});
  for(const [x,y] of [[-.5,.5],[.15,.75],[.8,.45],[.35,.2]])mesh(new T.SphereGeometry(.07,12,10),mat('#ff9ec4'),bu,{p:[x,y,.45],s:[1,1,.6],flat:1});
};
};
