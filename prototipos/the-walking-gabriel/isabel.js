/* Isabel: pija, bigotuda y casi sin gravedad. Isabel(E,X) rellena X.isa; X.isa.pose(q,t) la coloca. */
window.Isabel=(E,X)=>{
const {sin,cos,abs,max,min,PI,sqrt}=Math,{T,V}=E,antes=E.onBuild;
/* salto lunar: sube, se queda colgada y cae despacio. Devuelve altura, velocidad y pies */
E.saltito=(t,P=1.7,h=1.4)=>{const n=Math.floor(t/P),u=t/P-n,y=h*Math.pow(sin(PI*u),.85),v=cos(PI*u),a=Math.pow(sin(PI*u),.5),s=n%2?1:-1,
  A=[s*.16,.1+.5*a,-.42*a],B=[-s*.16,.1-.12*a,.12*a];return{y,fl:-v*a,lf:s>0?A:B,rf:s>0?B:A,sq:max(0,1-min(u,1-u)*14),n,u}};
E.onBuild=(world,h)=>{antes?.(world,h);const {mesh,tube,bez,mat}=h;
  const skin=mat('#f3bf95'),skin2=mat('#ea9f7f'),pelo=mat('#ffe07a'),raiz=mat('#6b4632'),vello=mat('#3b2a24'),rosa=mat('#ff6fb5'),rosa2=mat('#ffd0e6'),blanco=mat('#fffdf4'),negro=mat('#241a1e'),oro=mat('#ffcf3a'),labio=mat('#e8357f'),sombra=mat('#8fb4ff');
  const g=new T.Group(),b=new T.Group(),hd=new T.Group();world.add(g);g.add(b);b.add(hd);const o={g};
  const L=(p,m,par,s,op)=>mesh(new T.LatheGeometry(p.map(a=>new T.Vector2(...a)),s||30),m,par,op);
  L([[.0,1.02],[.3,1.03],[.33,1.3],[.3,1.55],[.33,1.75],[.2,1.92],[.0,1.94]],rosa,b);
  L([[0,.8],[.3,.72],[.54,.7],[.52,.74],[.3,1.12]],rosa2,b);
  mesh(new T.TorusGeometry(.32,.035,8,30),oro,b,{p:[0,1.13,0],r:[PI/2,0,0]});
  for(let i=0;i<9;i++){const a=(i/8-.5)*2.3;mesh(new T.SphereGeometry(.05,12,10),blanco,b,{p:[sin(a)*.25,1.86-.09*cos(a),cos(a)*.27],flat:1})}
  mesh(new T.CylinderGeometry(.1,.11,.34,16),skin,b,{p:[0,2.02,0]});
  /* cabeza: mandíbula ancha y frente estrecha */
  const A=.68,B=.8,C=.62,W=p=>1-.17*p,su=(x,y,k=0)=>{const p=max(-.97,min(.97,y/B)),q=x/(A*W(p));return V(x,y,sqrt(max(.02,1-q*q-p*p))*C*W(p)+k)};
  const hgm=new T.SphereGeometry(1,48,36),hp=hgm.attributes.position;for(let i=0;i<hp.count;i++){const y=hp.getY(i),w=W(y);hp.setXYZ(i,hp.getX(i)*A*w,y*B,hp.getZ(i)*C*w)}hgm.computeVertexNormals();mesh(hgm,skin,hd);
  for(const s of [-1,1]){mesh(new T.SphereGeometry(.12,16,12),skin,hd,{p:[s*.69,-.08,0],s:[.5,1.1,.8]});mesh(new T.TorusGeometry(.12,.025,8,22),oro,hd,{p:[s*.76,-.34,.02],r:[0,.5*s,0]})
    mesh(new T.SphereGeometry(.13,16,12),mat('#ff9d93'),hd,{p:su(s*.44,-.22,-.03).toArray(),s:[1,.6,.35],flat:1})}
  /* melena rubia de bote con raíces oscuras */
  mesh(new T.SphereGeometry(.76,34,24,0,PI*2,0,1.42),pelo,hd,{p:[0,.12,-.1],r:[-.42,0,0],s:[1,1.06,.98]});
  mesh(new T.SphereGeometry(.775,30,8,0,PI*2,0,.42),raiz,hd,{p:[0,.13,-.1],r:[-.1,0,0],s:[1,1.06,.98],flat:1});
  mesh(new T.SphereGeometry(.66,28,20),pelo,hd,{p:[0,-.05,-.36],s:[1.05,1.15,.7]});
  o.mech=[-1,1].flatMap(s=>[0,1,2].map(i=>({s,i,m:tube(14,t=>.17*(1-.72*t*t)-.01*i,pelo,hd)})));
  /* gafas de sol en la cabeza */
  for(const s of [-1,1])mesh(new T.SphereGeometry(.2,22,14),negro,hd,{p:[s*.23,.72,.4],r:[-.75,0,0],s:[1,.8,.22]});mesh(new T.CapsuleGeometry(.025,.12,4,8),oro,hd,{p:[0,.73,.44],r:[0,0,PI/2]});
  /* ojos juntos, sombra azul y pestañones */
  o.eye=[-1,1].map(s=>{const e=new T.Group();hd.add(e);e.position.copy(su(s*.235,.2,-.02));mesh(new T.SphereGeometry(1,24,18),blanco,e);e.scale.set(.185,.2,.12);
    const p=mesh(new T.SphereGeometry(.42,16,12),negro,e,{s:[1,1.1,.5],flat:1}),br=mesh(new T.SphereGeometry(.12,10,8),blanco,e,{flat:1}),lid=new T.Group();e.add(lid);
    mesh(new T.SphereGeometry(1.1,24,14,0,PI*2,0,PI/2),sombra,lid);for(let i=0;i<4;i++){const a=s*(-.35+i*.42);mesh(new T.ConeGeometry(.1,.75,6),negro,lid,{p:[sin(a)*1.12,.14,cos(a)*1.12+.2],r:[1.0,0,-a*.9],flat:1})}
    return{p,br,lid,s}});
  o.brow=[-1,1].map(s=>tube(8,t=>.025+.035*sin(PI*t),vello,hd,{flat:1}));
  /* narizota torcida */
  mesh(new T.SphereGeometry(.15,22,16),skin2,hd,{p:[.02,-.05,.7],r:[.35,0,.12],s:[.95,1.35,1.5]});
  /* bigote con pelillos sueltos */
  for(const s of [-1,1]){const t=tube(12,t=>.02+.062*sin(PI*Math.pow(t,.6)),vello,hd);t.set(t=>su(s*(.02+.4*t),-.3-.05*sin(PI*t)+.1*t*t,.05-.03*t))
    for(let i=0;i<6;i++){const x=s*(.05+i*.062),p=su(x,-.37+.012*i,.045);mesh(new T.ConeGeometry(.013,.1,5),vello,hd,{p:p.toArray(),r:[PI,0,s*(.15+i*.1)],flat:1})}}
  /* morritos y paleta */
  o.lip=mesh(new T.SphereGeometry(1,26,18),labio,hd,{p:su(0,-.5,-.0).toArray()});o.bo=mesh(new T.SphereGeometry(1,22,16),negro,hd,{p:su(0,-.5,.05).toArray(),flat:1});
  o.di=mesh(new T.BoxGeometry(.075,.085,.03),blanco,hd,{p:su(.05,-.47,.12).toArray(),r:[0,0,-.12],flat:1});
  /* brazos peludos */
  o.arm=[-1,1].map(s=>({s,up:tube(8,t=>.12-.01*t+.03*t*t,rosa,b),dn:tube(12,t=>.075-.015*t,skin,b),pel:Array.from({length:30},()=>mesh(new T.ConeGeometry(.012,.13,5),vello,b,{flat:1})),h:(()=>{const m=new T.Group();b.add(m);mesh(new T.SphereGeometry(.095,16,12),skin,m,{p:[0,-.07,0]});
     [-1,0,1].forEach(i=>{mesh(new T.CapsuleGeometry(.026,.11,4,8),skin,m,{p:[i*.058,-.2,.01],r:[0,0,i*.22]});mesh(new T.SphereGeometry(.027,10,8),labio,m,{p:[i*.076,-.275,.015],s:[.95,1.4,.9],flat:1})});return m})()}));
  const bag=o.bag=new T.Group();b.add(bag);mesh(new T.BoxGeometry(.36,.27,.14),labio,bag,{p:[0,-.36,0]});mesh(new T.TorusGeometry(.13,.02,8,20,PI),oro,bag,{p:[0,-.22,0],s:[1,1.7,1]});mesh(new T.SphereGeometry(.035,10,8),oro,bag,{p:[0,-.33,.08],flat:1});
  o.leg=[0,1].map(()=>tube(14,.075,blanco,b));o.foot=[0,1].map(()=>{const f=new T.Group();b.add(f);mesh(new T.SphereGeometry(.13,18,12),rosa,f,{p:[0,.03,.06],s:[.85,.75,1.55]});mesh(new T.CylinderGeometry(.1,.12,.1,16),blanco,f,{p:[0,-.07,.05],s:[.95,1,1.6]});return f});
  /* su propio bocadillo (robado) */
  const sn=o.sn=new T.Group();b.add(sn);for(const q of [1,-1])mesh(new T.CapsuleGeometry(.17,.42,8,18),mat('#e3a34f'),sn,{p:[0,q*.1,0],r:[0,0,PI/2],s:[.62,1,1]});for(let i=0;i<4;i++)mesh(new T.CylinderGeometry(.18,.18,.03,22),mat('#f8a0b1'),sn,{p:[-.24+i*.16,.012*(i%2?1:-1),.1],r:[.32+.12*(i%2),0,0]});
  /* q: x,y,z,ry,rx,rz,sq, hr[3], lh,rh,le,re,lf,rf, open,lid,brow,look, fl(-1 cae..1 sube invertido), snack */
  const up=V(0,1,0),dn=V(0,-1,0),d=V(),n1=V(),n2=V();
  o.pose=(q,t)=>{g.visible=true;g.position.set(q.x||0,q.y||0,q.z||0);g.rotation.set(0,q.ry||0,0);b.rotation.set(q.rx||0,0,q.rz||0);const sq=q.sq||0;b.scale.set(1+.1*sq,1-.14*sq,1+.1*sq);
    const hr=q.hr||[0,0,0],fl=q.fl||0;hd.position.set(0,2.72,.03);hd.rotation.set(...hr);
    o.mech.forEach(({s,i,m})=>{const y0=.25-.1*i,ex=s*(.72+.12*i+.38*max(0,fl)),ey=-1.12+.12*i+1.0*fl*(1-.12*i)+.05*sin(t*3+i),ez=-.3+.17*i-.1*abs(fl);m.set(bez(V(s*.56,y0,-.3+.15*i),V(s*(1.0+.15*max(0,fl)),-.25+.35*fl,-.28+.17*i),V(ex,ey,ez)))});
    const lo=q.look||[0,0],bl=t%2.9<.1;o.eye.forEach(e=>{const x=lo[0]*.5,y=lo[1]*.5;e.p.position.set(x,y,sqrt(max(.1,1-x*x-y*y))*.86);e.br.position.set(x-.14,y+.16,1.02);e.lid.rotation.x=-.75+1.05*(bl?1.35:q.lid??.45)});
    o.brow.forEach((m,i)=>{const s=i?1:-1,a=(q.brow||0)*(i?1.5:.6);m.set(k=>su(s*(.09+.34*k),.47+.09*sin(PI*k)+.12*a*k,.02))});
    const op=q.open||0;o.lip.scale.set(.17+.03*op,.075+.085*op,.09);o.bo.scale.set(.115+.02*op,.012+.075*op,.07);o.di.position.y=-.475+.02*op;
    [[q.lh||[.62,1.05,.2],q.le,.33],[q.rh||[-.62,1.05,.2],q.re,-.33]].forEach(([H,el,sx],i)=>{const a=o.arm[i?0:1],s=i?-1:1,A0=V(sx,1.72,0),H1=V(...H),c=el?V(...el):V((sx+H[0])/2+s*.28,min(1.72,H[1])-.18,H[2]*.4),f=bez(A0,c,H1);
      a.up.set(k=>f(k*.5));a.dn.set(k=>f(.44+k*.56));a.h.position.copy(H1);d.subVectors(H1,f(.85)).normalize();a.h.quaternion.setFromUnitVectors(dn,d);
      a.pel.forEach((m,j)=>{const k=.53+.42*(j/29),p=f(k);d.subVectors(f(min(1,k+.03)),f(k-.03)).normalize();n1.set(.3,.2,1).addScaledVector(d,-d.dot(n1)).normalize();n2.crossVectors(d,n1);const w=j*2.4,r=n1.clone().multiplyScalar(cos(w)).addScaledVector(n2,sin(w));m.position.copy(p).addScaledVector(r,.1);m.quaternion.setFromUnitVectors(up,r.addScaledVector(d,.55).normalize())});
      if(!i){o.bag.position.copy(f(.72));o.bag.rotation.z=.25*sin(t*2.6)+.5*fl}else{o.sn.position.copy(H1).add(V(.2,.08,.12));o.sn.rotation.set(.3,.25,.1)}});
    o.sn.visible=!!q.snack;
    [q.lf||[.16,.1,0],q.rf||[-.16,.1,0]].forEach((F,i)=>{const s=i?-1:1,a=V(s*.16,.98,0),c=V(...F);o.leg[i].set(bez(a,V(s*.2,(a.y+c.y)/2+.05,max(a.z,c.z)+.18+.5*max(0,c.y-.1)),c));o.foot[i].position.copy(c).add(V(0,.03,.02));o.foot[i].rotation.x=c.y>.12?.9*min(1,(c.y-.1)*2.4):c.y<.08?.55:0})};
  X.isa=o};
};
