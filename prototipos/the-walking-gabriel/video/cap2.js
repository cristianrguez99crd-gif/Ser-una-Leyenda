/* Planos del capítulo 2. Mismo formato que PL en video.html; "encima" dibuja rótulos sobre la imagen. */
window.Cap2=({E,X,v,P,fuera,atrezo,lerp,smooth,POSE,txt,pop,W,H,g})=>{
const {sin,cos,abs,max,min,PI,exp}=Math,D=i=>P.frases.find(f=>f.id===i)?.d||0,I=q=>X.isa.pose(q,q.t??0);
const lejos={root:[0,-60,0]},aire=t=>({lh:[.8,1.5+.1*sin(t*2),.15],le:[.7,1.15,.1],rh:[-.78,1.75+.12*sin(t*2+1),.2],re:[-.7,1.2,.1]});
const estrella=(x,y,r,a)=>{const c=g();c.save();c.translate(x*W,y*H);c.rotate(a);c.beginPath();for(let i=0;i<8;i++){const k=(i%2?.26:1)*r*W;c.lineTo(cos(i*PI/4)*k,sin(i*PI/4)*k)}c.closePath();c.fillStyle='#fff';c.strokeStyle='#1b1210';c.lineWidth=.007*W;c.stroke();c.fill();c.restore()};
const brillos=(q,L)=>L.forEach(([x,y,r,o])=>{const k=q-o;if(k>0&&k<1.1)estrella(x,y,r*sin(PI*min(1,k/1.1)),k*1.2)});
const PL={
 isa_entra(q,d,m){fuera();v.sky='#ffc4e1';v.fog='#ffe0ee';const k=smooth(0,2.3,q),h=E.saltito(q+.1,.9,1.5*(1-smooth(2.3,2.8,q))),fin=1.35+D('i1'),p=smooth(fin-.1,fin+.25,q);
  I({t:q+.4,z:-9+9.6*k,x:.9*sin(q*1.4)*(1-k),y:h.y,fl:h.fl*(1-p)+.55*sin(min(1,max(0,(q-fin)/.8))*PI),sq:h.sq*(1-p),lf:h.lf,rf:h.rf,...(p>.02?{lh:[.62+.05*p,1.15,.25],rh:[lerp(-.78,-.62,p),lerp(1.75,2.5,p),lerp(.2,.35,p)],re:[-1.15,1.75,.1]}:aire(q)),hr:[-.08-.08*p,.12*sin(q*2)*(1-p)-.25*p,.05+.14*p],open:m('isabel'),lid:.5,brow:.7*p+.2,look:[0,0]});
  return Object.assign(POSE.sermon(0),lejos,{cam:[.2,2.1,lerp(10.2,7.6,p)],tgt:[0,lerp(2.9,2.5,p),.5]})},
 isa_flota(q,d,m){fuera();const h=E.saltito(q+1.2,1.7,1.7),y=h.y/1.7,p=POSE.clase(.5);
  I({t:q,x:1.08,z:.6,ry:-.35,y:h.y,fl:h.fl,sq:h.sq,lf:h.lf,rf:h.rf,...aire(q),hr:[-.1,.1,.08],open:m('isabel'),lid:.5,brow:.6,look:[-.5,-.1]});
  return Object.assign(p,{root:[-.85,0,0],rot:[0,.22,0],hr:[.12-.3*y,.2,.02],lh:[.62,1.72,1],le:[1.05,1.45,.3],mug:[0,-9,0],lid:[.2-.4*y],brow:[-.5],look:[.4,-.45+.8*y],sm:[.72],open:[m('gabriel')*.7],cam:[.1,3,12.2],tgt:[.05,3.1,0]})},
 isa_mote(q,d,m){fuera();atrezo([0,-9,0],[.1,0,3.1]);X.lapiz.g.visible=X.goma.g.visible=true;
  X.lapiz.pose({x:-.45,z:2.2,y:-.1-.7*(1-smooth(0,.35,q)),ry:.1,lh:[.45,1.7,.3],rh:[-.42,1.1,.4],open:m('lapiz'),brow:.5,eyes:1.4},q);X.goma.pose({x:.75,z:2.2,y:-.05-.7*(1-smooth(.15,.5,q)),ry:-.15,lh:[.5,1.15,.4],rh:[-.4,1.2,.45],open:.45,brow:.5,eyes:1.5},q+1);
  const k=q/d;I({t:q+.3,x:lerp(-3.4,.6,k),z:-3.4,ry:.7,y:1.3+1.3*sin(PI*(.15+.7*k)),fl:.4-.8*k,lf:[.16,.6,-.4],rf:[-.16,0,.1],...aire(q),hr:[-.1,.2,0],lid:.5,look:[.4,-.5]});
  return Object.assign(POSE.sermon(0),lejos,{cam:[.1,2.2,11],tgt:[.1,2.7,1]})},
 isa_monisima(q,d,m){fuera();v.sky='#ffb3d9';v.fog='#ffd6ea';const t0=.4,s=smooth(.4+D('i3')*.45,.4+D('i3')*.7,q);
  I({t:q+.4,y:.12*sin(q*1.8),fl:.18*sin(q*1.8)+.3*s*sin(max(0,q-1.2)*3),lh:[.62,1.15,.25],rh:[lerp(-.62,-.34+.04*sin(q*7)*s,s),lerp(1.3,2.28,s),lerp(.3,.86,s)],re:[-.95,1.45,.55],hr:[-.04-.1*s,.22-.4*s,.12*s],open:m('isabel'),lid:lerp(.15,.62,s),brow:lerp(-.3,1,s),look:[0,.05]});
  return Object.assign(POSE.sermon(0),lejos,{cam:[.15,2.75,5.4-.5*smooth(0,d,q)],tgt:[0,2.72,.3]})},
 isa_corre(q,d,m){fuera();v.chase=1;v.sky='#ffc98f';v.fog='#ffe3ba';const gol=d-.7,t=q+2.6*3+1.66-gol,p=POSE.persigue(t),h=E.saltito(q+1.5*4-((gol-.72)%1.5),1.5,1.75),f=exp(-max(0,q-gol)*6)*(q>=gol?1:0);
  I({t:q,x:.95+.15*sin(q*1.1),z:1.7,ry:.05,y:h.y+.1,fl:h.fl,sq:h.sq,lf:h.lf,rf:h.rf,...aire(q),hr:[-.12,-.12,.1],open:m('isabel'),lid:.55,brow:.6,look:[-.2,0]});
  return Object.assign(p,{root:[-1.0,0,-.7+.5*smooth(0,d,q)],hr:[-.12-.12*h.y/1.75,.2,-.06],look:[.3,.1+.25*h.y/1.75],open:[max(.12,m('gabriel')*.95)],mug:[0,0,0],cam:[.3+.05*sin(q*23)+.16*f*sin(q*90),1.9+.05*sin(q*31)+.16*f*cos(q*80),12.6],tgt:[0,3.1,0]})},
 isa_robo(q,d,m){fuera();const r=.75+D('i5')+.45,a=smooth(0,.7,q),b=smooth(r-.35,r,q),u=smooth(r+.05,r+1.1,q),tiene=q>=r;v.snack=!tiene;v.noBook=1;
  I({t:q+.2,x:lerp(1.12,.75,b*(1-u)),z:lerp(.7,1.15,b),ry:-.4*(1-u),y:lerp(3.2,.12,a)+.08*sin(q*2)*(1-u)+5.2*u*u,fl:lerp(.9,.1,a)-.8*u,lf:[.16,.1+.5*u,-.4*u],rf:[-.16,.05,.1*u],lh:[.62,1.15,.25],
    rh:tiene?[-.5,2.1,.6]:[lerp(-.62,-1.05,b),lerp(1.3,1.95,b),lerp(.35,.55,b)],hr:[-.1,.05,.06],open:m('isabel'),lid:.5,brow:.7,look:tiene?[0,0]:[-.5,-.35],snack:tiene});
  const c=smooth(r+.1,r+.3,q);return Object.assign(POSE.sermon(0),{root:[-.8,0,0],rot:[0,.2,0],bob:[c*abs(sin(q*11))*.09],hr:[-.05-.28*c,.18,.03],lh:[1,1.75-.0*c,.85],le:[1.1,1.35,.35],mug:[0,-.2,0],rh:[lerp(.05,-.25,c),lerp(2.0,2.6,c),lerp(1.2,.9,c)],re:[-1,1.35,.8],
    look:[.42,lerp(-.2,.35,c)],lid:[lerp(.25,-.25,c)],brow:[lerp(.4,-1,c)],sm:[lerp(.8,1.0,c)],open:[m('gabriel')*.9],cam:[.1,3,12],tgt:[.05,3.1,0]})},
 isa_final(q,d,m){fuera();const c=smooth(0,.35,q)*(1-smooth(.5,.8,q)),ch=smooth(.5,.7,q)*(1-smooth(1.3,1.5,q)),w=smooth(1.9,2.3,q);
  I({t:q>2.3&&q<2.7?.05:q*.3+.5,x:.35,y:4.6+.14*sin(q*1.6),z:1,ry:-.1,fl:.3+.12*sin(q*1.6),lf:[.16,.55,-.4],rf:[-.16,.02,.12],lh:[.62,1.15,.25],rh:[lerp(-.72,-.22,c),lerp(1.75,2.12,c),lerp(.45,.82,c)],re:[-.95,1.35,.5],hr:[-.08-.06*w,.1,.12*w],open:max(m('isabel')*.9,.8*c*(1-smooth(.3,.42,q)),.2*ch*(.5+.5*sin(q*15))),lid:.45,brow:.3+.7*w,look:[0,-.05],snack:1});
  v.noBook=1;v.mugAt=[0,-50,0];return Object.assign(POSE.sermon(0),{root:[-1.15,0,-2.6],hr:[-.42,.2,0],look:[.25,.55],lid:[-.3],brow:[-1],open:[.15],sm:[.8],lh:[.9,2.5,.6],rh:[-.9,2.6,.6],mug:[0,-9,0],cam:[.2,5.7,10.2],tgt:[.0,6.35,.5]})}};
PL.isa_entra.encima=(q)=>{const f=1.35+D('i1')+.05,k=q-f;if(k<0)return;if(k<.08){const c=g();c.fillStyle='rgba(255,255,255,.75)';c.fillRect(0,0,W,H)}
  txt('Isabel',.5,.15,.25,'#ff8fd0',.034,-.05,pop(k),'#7a2fb0');txt('Se cree guapísima',.5,.235,.088,'#fffdf4',.02,-.05,pop(k-.45));brillos(k,[[.15,.32,.06,.1],[.86,.36,.075,.3],[.2,.6,.05,.6],[.85,.62,.05,.9]])};
PL.isa_monisima.encima=q=>brillos(q-(.4+D('i3')-.35),[[.17,.3,.09,0],[.84,.36,.07,.15],[.76,.66,.06,.35],[.2,.62,.05,.5]]);
PL.isa_final.encima=q=>{txt('Continuará…',.5,.13,.14,'#ff8fd0',.026,-.04,pop(q-2.75),'#7a2fb0');brillos(q-2.35,[[.62,.4,.06,0]])};
return PL};
