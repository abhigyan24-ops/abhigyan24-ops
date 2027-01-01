struct U { eye:vec4f, right:vec4f, up:vec4f, fwd:vec4f, sun:vec4f, moon:vec4f, size:vec4f, misc:vec4f, misc2:vec4f };
// eye.w focal; right.w samples; sun.w unused; size: w,h,y0,rows ; misc: loop phase 0..1, mist, exposure, star angle ; misc2: snowline, night lights, quality, moonlight
@group(0) @binding(0) var<uniform> u:U;
@group(0) @binding(1) var<storage,read> H:array<f32>;
@group(0) @binding(2) var<storage,read> B:array<f32>;
@group(0) @binding(3) var<storage,read> S:array<f32>;
@group(0) @binding(4) var<storage,read_write> img:array<vec4f>;
const N=2048; const M=32.294; const TAU=6.2831853;
fn h1(p:vec2f)->f32{ var q=fract(vec3f(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
fn h2(p:vec2f)->vec2f{ var q=fract(vec3f(p.xyx)*vec3f(.1031,.1030,.0973)); q+=dot(q,q.yzx+33.33); return fract((q.xx+q.yz)*q.zy); }
fn vn(p:vec2f)->f32{ let i=floor(p); let f=fract(p); let w=f*f*f*(f*(f*6.-15.)+10.); return mix(mix(h1(i),h1(i+vec2f(1,0)),w.x),mix(h1(i+vec2f(0,1)),h1(i+vec2f(1,1)),w.x),w.y); }
fn fbm(p0:vec2f,o:i32)->f32{ var p=p0; var a=.5; var s=0.; for(var i=0;i<o;i++){ s+=a*vn(p); p=mat2x2f(1.6,1.2,-1.2,1.6)*p+vec2f(17.3,9.1); a*=.5; } return s; }
fn idx(i:vec2i)->i32{ let c=clamp(i,vec2i(0),vec2i(N-1)); return c.y*N+c.x; }
fn bil(p:vec2f)->f32{ let q=p/M; let i=vec2i(floor(q)); let f=fract(q); return mix(mix(H[idx(i)],H[idx(i+vec2i(1,0))],f.x),mix(H[idx(i+vec2i(0,1))],H[idx(i+vec2i(1,1))],f.x),f.y); }
fn bw(f:f32)->vec4f{ let a=1.-f; return vec4f(a*a*a,3.*f*f*f-6.*f*f+4.,-3.*f*f*f+3.*f*f+3.*f+1.,f*f*f)/6.; }
// smooth ground: cubic B-spline over the measured heights
fn cub(p:vec2f)->f32{ let q=p/M; let i=vec2i(floor(q)); let f=fract(q); let wx=bw(f.x); let wy=bw(f.y); var s=0.;
  for(var b=0;b<4;b++){ let r=vec4f(H[idx(i+vec2i(-1,b-1))],H[idx(i+vec2i(0,b-1))],H[idx(i+vec2i(1,b-1))],H[idx(i+vec2i(2,b-1))]); s+=wy[b]*dot(r,wx); } return s; }
fn rb(p:vec2f)->f32{ let q=p/M; let i=vec2i(floor(q)); let f=fract(q); return mix(mix(B[idx(i)],B[idx(i+vec2i(1,0))],f.x),mix(B[idx(i+vec2i(0,1))],B[idx(i+vec2i(1,1))],f.x),f.y); }
fn rs(p:vec2f)->f32{ let q=p/M; let i=vec2i(floor(q)); let f=fract(q); return mix(mix(S[idx(i)],S[idx(i+vec2i(1,0))],f.x),mix(S[idx(i+vec2i(0,1))],S[idx(i+vec2i(1,1))],f.x),f.y); }
fn wob(p:vec2f)->vec2f{ return p+vec2f(vn(p*.006)-.5,vn(p*.006+40.)-.5)*90.+vec2f(vn(p*.03)-.5,vn(p*.03+9.)-.5)*16.; }
fn slopeAt(p:vec2f)->f32{ let e=40.; return length(vec2f(bil(p+vec2f(e,0))-bil(p-vec2f(e,0)),bil(p+vec2f(0,e))-bil(p-vec2f(0,e))))/(2.*e); }
fn rough(p:vec2f,sl:f32,o:i32)->f32{ // crags on steep ground, soft lumps on the flat
  var q=p*.011; var a=1.; var s=0.; for(var i=0;i<o;i++){ let n=1.-abs(2.*vn(q)-1.); s+=a*(n*n-.35); q=mat2x2f(1.6,1.2,-1.2,1.6)*q+vec2f(3.1,7.7); a*=.47; }
  return s*clamp(sl*26.-3.,1.,30.); }
fn forest(p:vec2f,h:f32,sl:f32)->f32{ let n=fbm(p*.0016,3); let line=3450.+(n-.45)*700.; let open=smoothstep(.27,.40,fbm(p*.0042+7.,4)+clamp((h-2150.)/900.,0.,.22)-clamp((h-3050.)/2500.,0.,.3)); let river=smoothstep(60.,130.,rb(p)); 
  return smoothstep(line+50.,line-120.,h)*(1.-smoothstep(1.55,2.1,sl+(n-.45)*.8))*open*river; }
struct Tree{ h:f32, id:f32, top:f32 };
fn trees(p:vec2f,den:f32)->Tree{ var t=Tree(0.,0.,0.); if(den<.05){return t;} let c=11.; let g=floor(p/c);
  for(var j=-1;j<=1;j++){ for(var i=-1;i<=1;i++){ let k=g+vec2f(f32(i),f32(j)); let r=h2(k); let rr=h2(k+71.7); if(rr.x>den*1.05){continue;} let q=(k+.15+.7*r)*c; let d=length(p-q); let hh=mix(13.,30.,rr.y*rr.y)*mix(.55,1.,den); let w=hh*.2+1.2; if(d<w){ let v=hh*(1.-d/w); let th=v*.92+min(v,2.)*.0; if(th>t.h){ t.h=th; t.id=r.x; t.top=1.-d/w; } } } } return t; }
struct G{ h:f32, sl:f32, f:f32, riv:f32, tr:Tree };
fn ground(p:vec2f,t:f32,o:i32)->G{ var g:G; let b=cub(p); g.sl=slopeAt(p); let wp=wob(p); let wide=40.+16.*smoothstep(3200.,1900.,b); let d=rb(wp)-wide; let d2=rs(wp)-4.; g.riv=min(d,d2+3.); let calm=smoothstep(0.,90.,min(d,d2*2.));
  g.h=b+rough(p,g.sl,o)*mix(.12,1.,calm)-4.*(1.-smoothstep(-2.,10.,g.riv)); g.f=forest(p,b,g.sl)*smoothstep(5.,26.,g.riv); g.tr=Tree(0.,0.,0.); if(t<9000.){ g.tr=trees(p,g.f); g.tr.h*=smoothstep(9000.,6500.,t); } g.h+=g.tr.h; return g; }
fn march(ro:vec3f,rd:vec3f,tmax:f32)->f32{ var t=8.; var pt=t; for(var i=0;i<900;i++){ let p=ro+rd*t; if(p.y>6600.&&rd.y>0.){return -1.;} if(t>tmax){return -1.;}
    let lo=p.y-bil(p.xz); var d=lo; if(lo<130.){ d=p.y-ground(p.xz,t,select(5,3,t>7000.)).h; if(d<t*.0006){ var a=pt; var b=t; for(var k=0;k<7;k++){ let m=(a+b)*.5; let q=ro+rd*m; if(q.y<ground(q.xz,t,select(5,3,t>7000.)).h){b=m;}else{a=m;} } return b; } d=min(d*.34,40.+t*.01); } else { d=(lo-90.)*.42; }
    pt=t; t+=max(d,.25+t*.0007); } return t; }
fn shade(ro:vec3f,rd:vec3f,k:f32)->f32{ if(rd.y<-.02){return 0.;} var t=45.; var r=1.; for(var i=0;i<110;i++){ let p=ro+rd*t; if(p.y>6500.){break;} let d=p.y-bil(p.xz); r=min(r,.5+.5*k*d/t); if(r<.0){return 0.;} t+=clamp(d*.5,18.+t*.012,900.); if(t>32000.){break;} } r=clamp(r,0.,1.); return r*r*(3.-2.*r); }
fn nearShade(ro:vec3f,rd:vec3f,t0:f32)->f32{ var t=2.5; var r=1.; for(var i=0;i<22;i++){ let p=ro+rd*t; let d=p.y-ground(p.xz,t0,2).h; if(d<0.){return .0;} r=min(r,9.*d/t+.15); t+=clamp(d*.6,1.6,9.); if(t>90.){break;} } return clamp(r,0.,1.); }
fn sunTint(y:f32)->vec3f{ let m=1./(max(y,-.02)+.035); return exp(-vec3f(.016,.066,.175)*m)*smoothstep(-.035,.03,y); }
fn air0(rd:vec3f,sun:vec3f)->vec3f{ let y=max(rd.y,0.); let hi=smoothstep(-.1,.22,sun.y); let glow=smoothstep(-.3,-.02,sun.y)*(1.-smoothstep(.1,.42,sun.y)); let tw=smoothstep(-.34,-.05,sun.y);
  var c=mix(vec3f(.0011,.0022,.0060),vec3f(.030,.055,.14),tw); c=mix(c,vec3f(.13,.3,.72),hi);
  let hz=mix(mix(vec3f(.0030,.0050,.0105),vec3f(.10,.13,.24),tw),vec3f(.56,.70,.86),hi); c=mix(c,hz,exp(-y*5.2));
  let az=dot(normalize(rd.xz+1e-5),normalize(sun.xz+1e-5))*.5+.5; c+=glow*exp(-y*7.5)*mix(vec3f(.085,.090,.13),vec3f(1.1,.58,.15),az*az*az); c+=glow*exp(-abs(y-.17)*9.)*(1.-az)*vec3f(.075,.050,.060);
  return c; }
fn sky(rd:vec3f,sun:vec3f)->vec3f{ let mu=max(dot(rd,sun),0.); return air0(rd,sun)+sunTint(sun.y)*(pow(mu,9.)*.16+pow(mu,90.)*.5+pow(mu,1500.)*9.); }
fn stars(rd:vec3f)->vec3f{ let la=.5627; let pole=vec3f(0.,sin(la),-cos(la)); let e1=vec3f(1,0,0); let e2=cross(pole,e1); let a=u.misc.w; let x=dot(rd,e1); let y=dot(rd,e2); let v=vec3f(x*cos(a)-y*sin(a),x*sin(a)+y*cos(a),dot(rd,pole)); var s=vec3f(0.);
  for(var l=0;l<2;l++){ let sc=select(85.,190.,l==1); let ab=abs(v); var f:vec2f; var id=0.; if(ab.z>ab.x&&ab.z>ab.y){f=v.xy/ab.z;id=1.+sign(v.z);}else if(ab.x>ab.y){f=v.yz/ab.x;id=5.+sign(v.x);}else{f=v.xz/ab.y;id=9.+sign(v.y);} let q=f*sc+id*311.; let c=floor(q); let r=h2(c); let r2=h1(c+5.5); let d=length(fract(q)-.2-.6*r); let b=pow(r2,select(34.,30.,l==1))*select(2.6,1.0,l==1); s+=mix(vec3f(1.,.82,.62),vec3f(.72,.84,1.),r.x)*b*exp(-d*d*select(190.,80.,l==1)); }
  let bn=normalize(vec3f(.62,.55,.28)); let bu=normalize(cross(bn,vec3f(0.,0.,1.))); let bv=cross(bn,bu); let y2=dot(v,bn); let q=vec2f(atan2(dot(v,bv),dot(v,bu))*7.,y2*8.); let w2=vec2f(fbm(q*.9,4),fbm(q*.9+20.,4))-.45; let cloud=fbm(q*vec2f(.8,1.3)+w2*1.4,6); let lane=smoothstep(.44,.60,fbm(q*vec2f(.9,1.7)+w2*2.2+7.,6))*exp(-y2*y2*70.); let glow2=exp(-y2*y2*38.)*smoothstep(.22,.78,cloud); s+=mix(vec3f(.016,.020,.034),vec3f(.021,.025,.036),exp(-y2*y2*160.))*glow2*(1.-.88*lane)*1.5; return s; }
fn loopN(p:vec2f,v:vec2f,o:i32)->f32{ let f=u.misc.x; return mix(fbm(p+v*f,o),fbm(p+v*(f-1.),o),f)*1.; }
fn clouds(rd:vec3f,sun:vec3f,base:vec3f)->vec3f{ if(rd.y<.015){return base;} let q=rd.xz/(rd.y+.09); let w=vec2f(loopN(q*.5+3.,vec2f(.6,.2),3),loopN(q*.5+9.,vec2f(.5,.3),3)); var d=loopN(q*vec2f(.62,1.15)+w*1.5,vec2f(1.7,.45),6); d=smoothstep(.47,.83,d)*smoothstep(.015,.14,rd.y)*.85;
  let lit=sunTint(sun.y+.05); let day=smoothstep(-.12,.2,sun.y); let col=lit*1.15*(.5+.5*pow(max(dot(rd,sun),0.),3.))+mix(vec3f(.0022,.0034,.0065),vec3f(.42,.5,.62),day); return mix(base,col,d*mix(.35,.8,day)); }
fn h3(p:vec3f)->f32{ var q=fract(p*.1031); q+=dot(q,q.zyx+31.32); return fract((q.x+q.y)*q.z); }
fn vn3(p:vec3f)->f32{ let i=floor(p); let f=fract(p); let w=f*f*(3.-2.*f); let a=mix(mix(h3(i),h3(i+vec3f(1,0,0)),w.x),mix(h3(i+vec3f(0,1,0)),h3(i+vec3f(1,1,0)),w.x),w.y); let b=mix(mix(h3(i+vec3f(0,0,1)),h3(i+vec3f(1,0,1)),w.x),mix(h3(i+vec3f(0,1,1)),h3(i+vec3f(1,1,1)),w.x),w.y); return mix(a,b,w.z); }
fn puff(p:vec3f,o:i32)->f32{ var q=p; var a=.5; var s=0.; for(var i=0;i<o;i++){ s+=a*vn3(q); q=q*2.07+vec3f(3.7,1.3,8.1); a*=.5; } return s; }
// heaps of cloud that hang around the summits; they drift and come round again
const LOW=4750.; const TOP=6500.;
fn heap(p:vec3f,o:i32)->f32{ let y=(p.y-LOW)/(TOP-LOW); if(y<0.||y>1.){return 0.;} let f=u.misc.x; let q=p*vec3f(.00042,.00062,.00042); let v=vec3f(1.9,0.,-.8); let cover=u.sun.w;
  var d=0.; if(f<.995){ d+=(1.-f)*puff(q+v*f,o); } if(f>.005){ d+=f*puff(q+v*(f-1.),o); } let k=1./sqrt(f*f+(1.-f)*(1.-f)); d=(d-.47)*k+.47;
  let shape=smoothstep(0.,.16,y)*(1.-smoothstep(.35,1.,y)); return clamp((d-mix(.66,.44,cover)-.16*(1.-shape))*10.,0.,1.)*smoothstep(0.,.08,y); }
fn cshadow(p:vec3f,sun:vec3f)->f32{ if(sun.y<.06){return 1.;} let q=p+sun*((5300.-p.y)/sun.y); return 1.-.72*smoothstep(.05,.7,heap(q,3))*smoothstep(.06,.25,sun.y); }
fn heaps(ro:vec3f,rd:vec3f,far:f32,col:vec3f,sun:vec3f,day:f32,px:vec2f)->vec3f{ var a=8.; var b=min(far,30000.); if(rd.y>.0005){ a=max(a,(LOW-ro.y)/rd.y); b=min(b,(TOP-ro.y)/rd.y); } else { return col; } if(a>=b){return col;}
  var tr=1.; var add=vec3f(0.); let K=30; let j=h1(px*1.37+3.); let dt=(b-a)/f32(K); let mu=max(dot(rd,sun),0.); let moon=normalize(u.moon.xyz);
  let base=mix(vec3f(.0040,.0060,.0115),vec3f(.34,.42,.55),day)+vec3f(.085,.085,.11)*smoothstep(-.25,0.,sun.y)*(1.-day); let high=smoothstep(.16,-.02,sun.y); let ty=sun.y+.045+.05*high; let warm=exp(-vec3f(.016,.066,.175)/(max(ty,.014)+.035))*smoothstep(-.05,.04,ty)*mix(vec3f(1.),vec3f(1.05,.90,.95),high);
  for(var i=0;i<K;i++){ let t=a+(f32(i)+j)*dt; let p=ro+rd*t; let d=heap(p,6); if(d>.01){ let s1=heap(p+sun*190.,3); let s2=heap(p+sun*520.,3); let dark=exp(-(d*.5+s1*1.3+s2*1.3)*1.15); let y=(p.y-LOW)/(TOP-LOW); let al=1.-exp(-d*dt*.0042);
      let L=warm*(1.95*dark+.9*pow(mu,10.)*dark)+base*(.62+.75*y)+vec3f(.040,.055,.088)*u.misc2.w*exp(-heap(p+moon*300.,3)*1.6); let fog=1.-exp(-t*.000022); add+=tr*al*mix(L,col,fog); tr*=1.-al; if(tr<.02){break;} } }
  return col*tr+add; }
fn camoCol(g:G,p:vec3f,n:vec3f,t:f32)->vec4f{ // colour, and how much it mirrors the sky
  let a=fbm(p.xz*.02,4); let b=fbm(p.xz*.0031+5.,4); var rock=mix(vec3f(.115,.105,.10),vec3f(.25,.225,.20),a); let strata=vn(vec2f(p.y*.035+b*6.,b*3.)); rock*=.58+.5*strata;
  var grass=mix(vec3f(.080,.088,.035),vec3f(.165,.125,.055),smoothstep(.3,.65,b+(p.y-2500.)*.00018)); grass*=.75+.5*a; rock*=mix(.5,1.,smoothstep(2900.,3600.,p.y)); var c=mix(grass,rock,smoothstep(.66,.50,n.y)); c=mix(c,rock*1.05,smoothstep(3500.,4000.,p.y+500.*(a-.5)));
  // fields and villages on the flat valley floor
  let flat0=smoothstep(.26,.10,g.sl)*smoothstep(2700.,2450.,p.y)*smoothstep(25.,60.,g.riv); let cell=floor((p.xz+20.*vec2f(vn(p.xz*.01),vn(p.xz*.01+8.)))/vec2f(46.,30.)); let fr=h1(cell); c=mix(c,mix(vec3f(.075,.105,.032),vec3f(.15,.13,.055),fr)*(.8+.4*a),flat0*.75);
  if(g.f>.02){ let far=smoothstep(4500.,8000.,t); var tc=mix(vec3f(.011,.030,.014),vec3f(.030,.058,.022),g.tr.id); tc=mix(tc*.55,tc*1.25,g.tr.top); let speck=vn(p.xz*.09)*vn(p.xz*.031+3.); tc=mix(tc,vec3f(.014,.032,.016)*(.55+2.1*speck),far); let on=select(smoothstep(.15,.5,g.f)*.93,1.,g.tr.h>.6); c=mix(c,tc,mix(on,smoothstep(.1,.4,g.f),far)); if(far<.5&&g.tr.h<=.6){ c=mix(c,vec3f(.045,.042,.02),.6*g.f); } }
  let sn=u.misc2.x+(b-.5)*900.+(a-.5)*260.; let keep=smoothstep(.50,.74,n.y+.0001*(p.y-4200.)+.16*(a-.5)); var w=smoothstep(sn-60.,sn+190.,p.y)*keep; if(g.tr.h>.6){ w*=smoothstep(.25,.85,g.tr.top)*.5; } if(g.f>.1&&t>4500.){ w*=mix(1.,.42,smoothstep(.1,.5,g.f)*smoothstep(4500.,8000.,t)); } c=mix(c,vec3f(.60,.65,.74),w);
  var refl=0.; let bank=smoothstep(16.,2.,g.riv); c=mix(c,vec3f(.30,.285,.26)*(.55+.8*vn(p.xz*.35)),bank*(1.-w*.6)*smoothstep(.5,.3,g.sl)); if(g.riv<0.){ let foam=smoothstep(.60,.85,loopN(p.xz*vec2f(.11,.05),vec2f(0.,-3.),4)+g.sl*.45); c=mix(vec3f(.03,.17,.19),vec3f(.55,.64,.66),foam*.7); refl=.5*(1.-foam); } return vec4f(c,refl); }
fn lamps(p:vec3f,g:G)->vec3f{ let q=p.xz/17.; let c=floor(q); let r=h2(c+3.); let d=length(fract(q)-.25-.5*r)*17.; let town=smoothstep(.43,.64,fbm(p.xz*.0021+2.,3)); let on=step(.80-.28*town,h1(c+19.))*smoothstep(.34,.14,g.sl)*smoothstep(2900.,2500.,p.y)*smoothstep(1100.,200.,rb(p.xz))*smoothstep(8.,24.,g.riv); return mix(vec3f(1.,.56,.20),vec3f(1.,.82,.55),r.y)*on*(exp(-d*d*.22)*7.+exp(-d*.25)*.22); }
fn render(px:vec2f)->vec3f{ let ro=u.eye.xyz; let q=(px-.5*u.size.xy)/u.size.y; let rd=normalize(u.fwd.xyz*u.eye.w+u.right.xyz*q.x-u.up.xyz*q.y); let sun=normalize(u.sun.xyz); let moon=normalize(u.moon.xyz); let ml=u.misc2.w; let day=smoothstep(-.1,.25,sun.y);
  let t=march(ro,rd,52000.); var col:vec3f; var dist=60000.; let sk=sky(rd,sun);
  if(t<0.){ col=sk; let dark=1.-smoothstep(-.24,-.07,sun.y); if(dark>0.){ col+=stars(rd)*dark*smoothstep(.0,.16,rd.y)*(1.-.35*ml); } col=clouds(rd,sun,col); let md=dot(rd,moon); col+=vec3f(.9,.93,1.)*ml*(smoothstep(.99994,.99996,md)*1.2+pow(max(md,0.),700.)*.04); }
  else { dist=t; let p=ro+rd*t; let o=select(6,4,t>9000.); let g=ground(p.xz,t,o); let e=max(.35,t*.0009); let hx=ground(p.xz+vec2f(e,0.),t,o).h-ground(p.xz-vec2f(e,0.),t,o).h; let hz=ground(p.xz+vec2f(0.,e),t,o).h-ground(p.xz-vec2f(0.,e),t,o).h; var n=normalize(vec3f(-hx,2.*e,-hz)); let soft=normalize(vec3f(-(bil(p.xz+vec2f(70.,0.))-bil(p.xz-vec2f(70.,0.))),140.,-(bil(p.xz+vec2f(0.,70.))-bil(p.xz-vec2f(0.,70.)))));
    if(g.tr.h>.6){ n=normalize(mix(n,soft,.45)); } let m=camoCol(g,p,normalize(mix(n,soft,.35)),t); var sh=0.; if(sun.y>-.06){ sh=shade(p+soft*14.,sun,26.); if(t<5000.&&sh>.01){ sh*=mix(nearShade(p+n*.8,sun,t),1.,smoothstep(3200.,5000.,t)); } }
    let ao=clamp(.55+.45*soft.y,0.,1.)*mix(1.,.45+.55*g.tr.top,step(.6,g.tr.h)); let amb=mix(vec3f(.0035,.0060,.0125),vec3f(.17,.26,.42),day)+vec3f(.10,.105,.15)*smoothstep(-.25,0.,sun.y)*(1.-day)*.75; let bounce=vec3f(.10,.085,.06)*day*sunTint(sun.y);
    sh*=cshadow(p,sun); var L=sunTint(sun.y)*3.1*max(dot(n,sun),0.)*sh+amb*ao*(.6+.4*n.y)*1.25+bounce*max(dot(n,normalize(vec3f(-sun.x,.1,-sun.z))),0.); if(ml>.01&&moon.y>.0){ L+=vec3f(.042,.058,.092)*ml*max(dot(n,moon),0.)*shade(p+soft*14.,moon,20.); }
    col=m.rgb*L; if(m.a>0.){ let r=reflect(rd,normalize(vec3f((vn(p.xz*.4)-.5)*.14,1.,(vn(p.xz*.4+5.)-.5)*.14))); col+=m.a*sky(vec3f(r.x,abs(r.y),r.z),sun)*(.12+.7*pow(1.-max(-rd.y,0.),4.)); }
    col+=lamps(p,g)*u.misc2.y*select(1.,.0,g.tr.h>3.); }
  // air: blue haze with distance, and mist that lies in the valley
  let far=min(dist,46000.); let air=1.-exp(-far*.0000265*exp(-max(ro.y+rd.y*far*.5-2200.,0.)/5200.)); let hzc=air0(normalize(vec3f(rd.x,max(rd.y,.0)+.035,rd.z)),sun)+sunTint(sun.y)*pow(max(dot(rd,sun),0.),9.)*.2; let low=smoothstep(.45,.12,sun.y)*smoothstep(4200.,2600.,ro.y+rd.y*far); let hz2=mix(hzc,vec3f(dot(hzc,vec3f(.3,.5,.2)))*vec3f(.72,.86,1.22),low*.75)*(1.-.45*low); col=mix(col,hz2*mix(vec3f(.8,.9,1.05),vec3f(1.),.4),air*.9);
  col=heaps(ro,rd,dist,col,sun,day,px);
  let mist=u.misc.y; if(mist>.005){ var tr=1.; var add=vec3f(0.); let K=26; let j=h1(px+17.); let lim=min(far,13000.); for(var i=0;i<K;i++){ let s=(f32(i)+j)/f32(K); let tt=lim*s*s; let dt=lim*2.*s/f32(K)+1.; let p=ro+rd*tt; let hg=bil(p.xz); let over=p.y-hg; if(over<0.){break;} let top=p.y-2440.-rb(p.xz)*.03; let wis=loopN(p.xz*.00085+vec2f(p.y*.0016,0.),vec2f(.5,1.1),4); let den=mist*.0042*exp(-max(top,0.)/110.)*smoothstep(.33,.62,wis)*smoothstep(0.,60.,over); if(den>1e-6){ let a=1.-exp(-den*dt); let lit=select(0.,shade(p,sun,10.),sun.y>-.05); let c=sunTint(sun.y)*(.75+1.5*pow(max(dot(rd,sun),0.),5.))*lit+mix(vec3f(.005,.008,.015),vec3f(.28,.36,.48),day)+vec3f(.075,.080,.11)*smoothstep(-.25,0.,sun.y)*(1.-day); add+=tr*a*c; tr*=1.-a; } } col=col*tr+add; }
  return col; }
fn tone(c0:vec3f)->vec3f{ let c=c0*u.misc.z; let x=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14); return pow(clamp(x,vec3f(0.),vec3f(1.)),vec3f(1./2.2)); }
@compute @workgroup_size(8,8) fn main(@builtin(global_invocation_id) id:vec3u){ let w=u32(u.size.x); if(id.x>=w||id.y>=u32(u.size.w)){return;} let y=id.y+u32(u.size.z); let n=i32(u.right.w); var c=vec3f(0.); for(var i=0;i<n;i++){ let o=fract(vec2f(.5+f32(i)*.7548777,.5+f32(i)*.5698403)); c+=tone(render(vec2f(f32(id.x),f32(y))+o)); } img[y*w+id.x]=vec4f(c/f32(n),1.); }
