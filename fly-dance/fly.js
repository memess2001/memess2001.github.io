(function(){
'use strict';
var D=window.DANCE;
function dec(s,T){var b=atob(s),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer);}
var NG=D.glos.length, NB=D.nb, N=D.n;
var POS=dec(D.pos,Float32Array), ROLE=dec(D.role,Uint8Array), GLO=dec(D.glo,Uint8Array),
    PART=dec(D.part,Uint8Array), SIDE=dec(D.side,Uint8Array), ACT=dec(D.act,Uint8Array),
    TOT=dec(D.tot,Uint16Array);
var MNi=[];for(var i=0;i<N;i++)if(ROLE[i]===5)MNi.push(i);

/* ---------- 运动通道：9 个部位 × 左右 ---------- */
var NC=18;
var RAW=new Float32Array(NG*NB*NC);
for(var g=0;g<NG;g++)for(var t=0;t<NB;t++){var o=(g*NB+t)*N,c0=(g*NB+t)*NC;
  for(var k=0;k<MNi.length;k++){var i=MNi[k],v=ACT[o+i];if(v)RAW[c0+PART[i]*2+SIDE[i]]+=v;}}
/* 共同成分 / 残差 */
var MEAN=new Float32Array(NB*NC);
for(var t=0;t<NB;t++)for(var c=0;c<NC;c++){var s=0;for(var g=0;g<NG;g++)s+=RAW[(g*NB+t)*NC+c];MEAN[t*NC+c]=s/NG;}
var RES=new Float32Array(NG*NB*NC),rc=0,cc=0;
for(var g=0;g<NG;g++)for(var t=0;t<NB;t++)for(var c=0;c<NC;c++){
  var d=RAW[(g*NB+t)*NC+c]-MEAN[t*NC+c];RES[(g*NB+t)*NC+c]=d;rc+=d*d;cc+=MEAN[t*NC+c]*MEAN[t*NC+c];}
var GAIN=Math.sqrt(cc*NG/Math.max(rc,1e-9));
var RMAX=0,CMAX=0;for(var q=0;q<RAW.length;q++){if(RAW[q]>RMAX)RMAX=RAW[q];var m=Math.abs(RES[q]);if(m>CMAX)CMAX=m;}

/* 每个嗅小球的运动神经元总向量（用于账本相关） */
function vec(g,resid){var v=new Float32Array(MNi.length);
  for(var t=0;t<NB;t++){var o=(g*NB+t)*N;for(var k=0;k<MNi.length;k++)v[k]+=ACT[o+MNi[k]];}
  return v;}
var VEC=[],VMEAN=new Float32Array(MNi.length);
for(var g=0;g<NG;g++){var v=vec(g);var s=0;for(var k=0;k<v.length;k++)s+=v[k];
  if(s>0)for(var k2=0;k2<v.length;k2++)v[k2]/=s; VEC.push(v);
  for(var k3=0;k3<v.length;k3++)VMEAN[k3]+=v[k3]/NG;}
var MOVES=[];
for(var g=0;g<NG;g++){var s2=0;for(var t=0;t<NB;t++)for(var c=0;c<NC;c++)s2+=RAW[(g*NB+t)*NC+c];
  MOVES.push(s2>=50);}
var VRES=VEC.map(function(v){var r=new Float32Array(v.length);
  for(var k=0;k<v.length;k++)r[k]=v[k]-VMEAN[k];return r;});
function corr(a,b){var n=a.length,ma=0,mb=0;for(var i=0;i<n;i++){ma+=a[i];mb+=b[i];}ma/=n;mb/=n;
  var sa=0,sb=0,sab=0;for(var i2=0;i2<n;i2++){var x=a[i2]-ma,y=b[i2]-mb;sa+=x*x;sb+=y*y;sab+=x*y;}
  return (sa<=0||sb<=0)?0:sab/Math.sqrt(sa*sb);}

/* ---------- 状态 ---------- */
var WINGY=[];
for(var g=0;g<NG;g++){var dn2=0,tt2=0;
  for(var t=0;t<NB;t++){var b0=(g*NB+t)*NC;
    dn2+=RAW[b0]+RAW[b0+1];                       /* 只看下扑肌 DLMn */
    for(var c=0;c<NC;c++)tt2+=RAW[b0+c];}
  WINGY.push(tt2>50&&dn2/tt2>0.05);}
var st={g:-1,t:0,playing:false,resid:false,played:[],last:0,found2:false};
var $=function(s){return document.getElementById(s);};

/* ---------- 三维 ---------- */
var W=$('gl'),renderer,scene,cam,fly,wingL,wingR,legs=[],head,abd=[],clock=0;
function mat(c,o){return new THREE.MeshPhongMaterial({color:c,shininess:o===undefined?18:o,flatShading:false});}
function seg(len,r1,r2,m){var g=new THREE.CylinderGeometry(r2,r1,len,7);g.translate(0,-len/2,0);
  return new THREE.Mesh(g,m);}
function initGL(){
  renderer=new THREE.WebGLRenderer({canvas:W,antialias:true,alpha:false});
  renderer.setClearColor(0x070a10,1);
  scene=new THREE.Scene(); scene.fog=new THREE.FogExp2(0x070a10,0.115);
  cam=new THREE.PerspectiveCamera(32,4/3,0.1,60);
  cam.position.set(2.35,1.42,4.85); cam.lookAt(0,-0.10,0);
  scene.add(new THREE.AmbientLight(0x2a3444,1.0));
  var key=new THREE.DirectionalLight(0xffe3b8,1.15); key.position.set(2.2,3.4,2.6); scene.add(key);
  var rim=new THREE.DirectionalLight(0x5fd8d0,0.75); rim.position.set(-2.6,1.0,-2.4); scene.add(rim);
  var und=new THREE.DirectionalLight(0x3a4a66,0.4); und.position.set(0,-2,1); scene.add(und);
  /* 箱底与格栅 */
  var fl=new THREE.Mesh(new THREE.CircleGeometry(2.46,48),
    new THREE.MeshPhongMaterial({color:0x18202c,shininess:64,specular:0x33465c}));
  fl.rotation.x=-Math.PI/2; fl.position.y=-0.95; scene.add(fl);
  var gh=new THREE.PolarGridHelper(2.42,8,5,48,0x36485e,0x243040);
  gh.position.y=-0.942; scene.add(gh);
  var bw=new THREE.Mesh(new THREE.PlaneGeometry(22,13),new THREE.MeshBasicMaterial({color:0x0a0e15}));
  bw.position.set(0,2.4,-5.4); scene.add(bw);
  /* 浮尘：给纵深 */
  var dg=new THREE.BufferGeometry(),dp=[];
  for(var q=0;q<180;q++)dp.push((Math.random()-0.5)*4.6,Math.random()*2.6-0.9,(Math.random()-0.5)*4.6);
  dg.setAttribute('position',new THREE.Float32BufferAttribute(dp,3));
  var dust=new THREE.Points(dg,new THREE.PointsMaterial({color:0x8fb4c8,size:0.022,
    transparent:true,opacity:0.34,sizeAttenuation:true}));
  scene.add(dust); scene.userData.dust=dust;
  /* 玻璃筒 */
  var gl=new THREE.Mesh(new THREE.CylinderGeometry(2.46,2.46,3.9,52,1,true),
    new THREE.MeshPhongMaterial({color:0x8fd2dd,transparent:true,opacity:0.085,
      side:THREE.DoubleSide,shininess:128,specular:0xaee6ef}));
  gl.position.y=0.86; scene.add(gl);
  [[-0.93,0.030,0x47606f],[2.80,0.026,0x3a5160]].forEach(function(r){
    var t=new THREE.Mesh(new THREE.TorusGeometry(2.46,r[1],8,52),
      new THREE.MeshBasicMaterial({color:r[2]}));
    t.rotation.x=Math.PI/2; t.position.y=r[0]; scene.add(t);});
  /* 竖向框骨 */
  for(var a2=0;a2<8;a2++){var an2=a2/8*Math.PI*2;
    var pil=new THREE.Mesh(new THREE.CylinderGeometry(0.014,0.014,3.75,6),
      new THREE.MeshBasicMaterial({color:0x2b3a47}));
    pil.position.set(Math.cos(an2)*2.46,0.93,Math.sin(an2)*2.46); scene.add(pil);}

  /* 果蝇 */
  fly=new THREE.Group(); fly.position.y=0.02; fly.rotation.y=-0.34; scene.add(fly);
  var shadow=new THREE.Mesh(new THREE.CircleGeometry(0.62,28),
    new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:0.38}));
  shadow.rotation.x=-Math.PI/2; shadow.position.y=-0.938; scene.add(shadow); fly.userData.sh=shadow;
  var body=mat(0x8a6128,22), dark=mat(0x36240f,16), eye=mat(0x8e2219,70);
  var th=new THREE.Mesh(new THREE.SphereGeometry(0.30,20,16),body);
  th.scale.set(1,0.92,1.26); fly.add(th);
  var scut=new THREE.Mesh(new THREE.SphereGeometry(0.175,14,10),mat(0x4e3416,30));
  scut.scale.set(1.05,0.55,0.62); scut.position.set(0,0.09,-0.22); fly.add(scut);
  var thb=new THREE.Mesh(new THREE.SphereGeometry(0.30,20,16),mat(0x4a3315,18));
  thb.scale.set(1.005,0.60,1.265); thb.position.y=-0.10; fly.add(thb);
  head=new THREE.Group(); head.position.set(0,0.055,0.40); fly.add(head);
  var hd=new THREE.Mesh(new THREE.SphereGeometry(0.175,16,12),body); hd.scale.set(1.12,1,0.82); head.add(hd);
  [-1,1].forEach(function(s){
    var e=new THREE.Mesh(new THREE.SphereGeometry(0.135,14,11),eye);
    e.position.set(s*0.135,0.015,0.02); e.scale.set(0.85,1.05,0.95); head.add(e);
    var a=seg(0.17,0.022,0.030,dark); a.position.set(s*0.065,-0.04,0.13);
    a.rotation.set(2.3,0,s*0.3); head.add(a);
  });
  /* 腹部 */
  for(var k=0;k<5;k++){
    var r=0.255-k*0.030, m2=new THREE.Mesh(new THREE.SphereGeometry(r,16,12),k%2?dark:body);
    m2.scale.set(1,0.90,0.78); var ag=new THREE.Group(); ag.add(m2);
    ag.position.set(0,-0.012*k,-0.30-k*0.155); fly.add(ag); abd.push(ag);
  }
  /* 翅膀 */
  function wing(s){
    var sh=new THREE.Shape(); sh.moveTo(0,0);
    sh.bezierCurveTo(0.30*s,0.10,0.95*s,0.24,1.32*s,0.05);
    sh.bezierCurveTo(1.02*s,-0.14,0.34*s,-0.13,0,0);
    var g2=new THREE.ShapeGeometry(sh,18);
    var m3=new THREE.MeshPhongMaterial({color:0xdcecf5,transparent:true,opacity:0.27,
      side:THREE.DoubleSide,shininess:150,specular:0xffffff,depthWrite:false});
    var me=new THREE.Mesh(g2,m3); me.rotation.x=-Math.PI/2;
    var grp=new THREE.Group(); grp.add(me); grp.position.set(s*0.085,0.22,-0.05);
    fly.add(grp); return grp;
  }
  wingL=wing(-1); wingR=wing(1);
  [-1,1].forEach(function(s){                              /* 平衡棒 */
    var st2=seg(0.15,0.014,0.010,dark); st2.position.set(s*0.14,0.02,-0.30);
    st2.rotation.set(1.9,0,s*0.55); fly.add(st2);
    var kn=new THREE.Mesh(new THREE.SphereGeometry(0.042,8,6),dark);
    kn.position.set(s*0.20,-0.05,-0.42); fly.add(kn);
  });
  /* 六条腿 */
  /* [x, y, z, 髋外展, 髋前后] */
  var anch=[[0.19,-0.09,0.26,0.62,-0.72],[0.235,-0.12,0.01,0.80,0.02],[0.235,-0.09,-0.24,0.70,0.66]];
  [-1,1].forEach(function(s){ anch.forEach(function(a,pi){
    var G0=new THREE.Group(); G0.position.set(s*a[0],a[1],a[2]); fly.add(G0);
    G0.add(seg(0.44,0.042,0.029,dark));
    var G1=new THREE.Group(); G1.position.y=-0.44; G0.add(G1);
    G1.add(seg(0.46,0.027,0.017,dark));
    var G2=new THREE.Group(); G2.position.y=-0.46; G1.add(G2);
    G2.add(seg(0.24,0.014,0.007,dark));
    legs.push({r:G0,k:G1,f:G2,s:s,p:pi,bz:a[3],bx:a[4],ph:(pi*2+(s>0?1:0))*1.047});
  });});
  resize(); window.addEventListener('resize',resize);
}
function resize(){var r=W.parentElement.getBoundingClientRect();
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  renderer.setSize(r.width,r.height,false); cam.aspect=r.width/r.height; cam.updateProjectionMatrix();}

/* ---------- 运动驱动 ---------- */
var sm=new Float32Array(NC);
function channels(){
  var out=new Float32Array(NC);
  if(st.g<0||!st.playing)return out;
  var tf=st.t, t0=Math.floor(tf), t1=Math.min(t0+1,NB-1), a=tf-t0;
  var src=st.resid?RES:RAW, sc=st.resid?(GAIN/Math.max(RMAX,1)):(1/Math.max(RMAX,1));
  for(var c=0;c<NC;c++){
    var v=(src[(st.g*NB+t0)*NC+c]*(1-a)+src[(st.g*NB+t1)*NC+c]*a)*sc;
    out[c]=st.resid?v*1.7:v;
  }
  return out;
}
function drive(dt){
  var ch=channels();
  for(var c=0;c<NC;c++)sm[c]+=(ch[c]-sm[c])*Math.min(1,dt*13);
  var P=function(p,s){return Math.max(0,sm[p*2+s]);};
  var any=0;for(var c2=0;c2<NC;c2++)any+=Math.abs(sm[c2]);
  clock+=dt;
  /* 翅膀 */
  for(var s=0;s<2;s++){
    var pw=P(0,s)+P(1,s), steer=P(2,s), amp=Math.min(1.35,pw*2.6);
    var f=6.5+pw*16, ph=clock*f*Math.PI*2;
    var w=s?wingR:wingL, sg=s?1:-1;
    w.rotation.z=sg*(0.12+Math.sin(ph)*amp*0.62);
    w.rotation.y=sg*(0.28-Math.min(0.9,steer*2.4)-Math.cos(ph)*amp*0.30);
    w.rotation.x=Math.sin(ph*0.5)*amp*0.16+Math.min(0.5,steer*1.5);
    w.children[0].material.opacity=0.20+Math.min(0.26,amp*0.24);
  }
  /* 腿 */
  legs.forEach(function(L){
    var s2=L.s>0?1:0, d=P(4+L.p,s2), hal=P(3,s2);
    var e=Math.min(1.4,d*3.0+hal*0.8), osc=Math.sin(clock*(3.6+e*6.5)*Math.PI+L.ph);
    L.r.rotation.z=L.s*(L.bz+osc*e*0.26);
    L.r.rotation.x=L.bx+osc*e*0.50;
    L.k.rotation.z=-L.s*(0.44+e*0.20);
    L.k.rotation.x=0.30+e*0.34-osc*e*0.30;
    L.f.rotation.z=-L.s*0.14;
    L.f.rotation.x=0.62-e*0.30+osc*e*0.20;
  });
  /* 头与腹 */
  var nl=P(7,0),nr=P(7,1);
  head.rotation.y=(nr-nl)*3.2; head.rotation.x=-Math.min(0.5,(nl+nr)*1.7)+0.04;
  var ab=P(8,0)+P(8,1);
  abd.forEach(function(A,k){
    A.rotation.x=Math.min(0.30,ab*1.5)*(k+1)*0.16+Math.sin(clock*7+k*0.8)*Math.min(0.09,ab*0.6);
  });
  /* 整体 */
  var lift=Math.min(0.42,any*0.42);
  fly.position.y=0.02+lift*0.78+Math.sin(clock*11)*lift*0.09;
  fly.position.x=Math.sin(clock*0.9)*lift*0.20;
  fly.rotation.z=(P(2,1)-P(2,0))*1.9+Math.sin(clock*5.3)*lift*0.10;
  fly.rotation.x=-lift*0.26;
  fly.rotation.y=-0.34+Math.sin(clock*1.5)*0.14+(P(7,1)-P(7,0))*1.1;
  var sh=fly.userData.sh;
  if(sh){var k2=1-Math.min(0.66,lift*1.5); sh.scale.set(k2,k2,1);
    sh.material.opacity=0.40*k2; sh.position.x=fly.position.x*0.8;}
  return any;
}

/* ---------- 脑面板 ---------- */
var B=$('brain'),bx=B.getContext('2d');
var RC=['#e8a33d','#5fd8d0','#8aa0c8','#c77dd8','#7dc882','#ff8a6b'];
var RCD=['#4a3418','#1f4a47','#2c3547','#42283f','#26402a','#4d2d24'];
function brain(){
  var w=B.width,h=B.height; bx.fillStyle='#080a0e'; bx.fillRect(0,0,w,h);
  var t0=st.playing?Math.floor(st.t):-1, o=t0>=0?(st.g*NB+t0)*N:0;
  bx.globalCompositeOperation='lighter';
  for(var i=0;i<N;i++){
    var x=POS[i*2]*(w-28)+14, y=POS[i*2+1]*(h-26)+13, r=ROLE[i];
    var v=t0>=0?ACT[o+i]:0;
    if(v>0){var a=Math.min(1,0.42+v*0.30);bx.fillStyle=RC[r];bx.globalAlpha=a;
      bx.beginPath();bx.arc(x,y,r===0?2.1:r===5?2.4:1.8,0,6.284);bx.fill();
      bx.globalAlpha=a*0.22;bx.beginPath();bx.arc(x,y,5.6,0,6.284);bx.fill();}
    else{bx.fillStyle=RCD[r];bx.globalAlpha=0.65;bx.beginPath();bx.arc(x,y,1.15,0,6.284);bx.fill();}
  }
  bx.globalAlpha=1; bx.globalCompositeOperation='source-over';
  var dvx=Math.round(0.288*(w-28)+14);
  bx.strokeStyle='#1b2431'; bx.lineWidth=1; bx.beginPath();
  bx.moveTo(dvx,10); bx.lineTo(dvx,h-46); bx.stroke();
  bx.font='9px "JetBrains Mono",monospace'; bx.fillStyle='#4d5868';
  bx.fillText('触角叶 · 53',14,h-52);
  bx.fillText('脑',dvx+9,20); bx.fillText('腹神经索',dvx+9,h-52);
  /* 全网脉冲曲线 */
  var gh=34, gy=h-gh-4, mx=1; for(var q=0;q<NG*NB;q++)if(TOT[q]>mx)mx=TOT[q];
  bx.strokeStyle='#1c2534'; bx.lineWidth=1; bx.beginPath(); bx.moveTo(14,gy+gh); bx.lineTo(w-14,gy+gh); bx.stroke();
  if(st.g>=0){
    bx.strokeStyle='#3d6f8f'; bx.lineWidth=1.4; bx.beginPath();
    for(var t=0;t<NB;t++){var X=14+(w-28)*t/(NB-1), Y=gy+gh-(TOT[st.g*NB+t]/mx)*gh;
      t?bx.lineTo(X,Y):bx.moveTo(X,Y);} bx.stroke();
    if(t0>=0){var X2=14+(w-28)*t0/(NB-1);
      bx.strokeStyle='#e8a33d';bx.lineWidth=1;bx.beginPath();bx.moveTo(X2,gy-2);bx.lineTo(X2,gy+gh);bx.stroke();}
  }
  bx.fillStyle='#4d5868'; bx.font='9px "JetBrains Mono",monospace';
  bx.fillText('全网脉冲 / 20 ms',14,gy-4);
  bx.fillText('0',w-22,gy+gh); bx.fillText('800 ms',w-52,h-1);
}

/* ---------- 键盘 ---------- */
var keys=[],KB=$('keys'),KL=$('klabel');
(function(){var mo=Math.max.apply(null,D.orn);
  for(var g=0;g<NG;g++){(function(g){
    var b=document.createElement('button'); b.className='key'; b.type='button';
    b.style.height=(22+Math.round(56*Math.pow(D.orn[g]/mo,0.55)))+'%';
    b.setAttribute('aria-label',D.glos[g]+' 嗅小球，'+D.orn[g]+' 个嗅觉感受神经元');
    b.onclick=function(){play(g);};
    b.onmouseenter=function(){KL.textContent=D.glos[g]+' · '+D.orn[g]+' 个嗅觉感受神经元';};
    b.onmouseleave=function(){KL.innerHTML='&nbsp;';};
    KB.appendChild(b); keys.push(b);})(g);}
})();

/* ---------- 肌肉面板 ---------- */
var PNAME=['翅·下扑','翅·上扑','翅·操纵','平衡棒','前腿','中腿','后腿','脖子','腹部'];
var mrows=[];
(function(){var box=$('mus');
  for(var p=0;p<9;p++){
    var r=document.createElement('div'); r.className='mrow'+(p<2?' pow':'');
    var a=document.createElement('span'); a.textContent=PNAME[p];
    var t=document.createElement('div'); t.className='mtrack';
    var f2=document.createElement('i'); t.appendChild(f2);
    var pk=document.createElement('u'); pk.className='mpk'; t.appendChild(pk);
    var b=document.createElement('b'); b.textContent='0';
    r.appendChild(a); r.appendChild(t); r.appendChild(b); box.appendChild(r);
    mrows.push({r:r,i:f2,k:pk,b:b,pk:0});}
})();
var PMAX=new Float32Array(9);
for(var g=0;g<NG;g++)for(var t=0;t<NB;t++)for(var p=0;p<9;p++){
  var v=RAW[(g*NB+t)*NC+p*2]+RAW[(g*NB+t)*NC+p*2+1];
  if(v>PMAX[p])PMAX[p]=v;}
var GM=Math.max.apply(null,Array.prototype.slice.call(PMAX));
function muscles(){
  for(var p=0;p<9;p++){
    var v=Math.max(0,sm[p*2]+sm[p*2+1])*RMAX;
    var w2=Math.min(100,v/GM*100), M2=mrows[p];
    M2.i.style.width=w2.toFixed(1)+'%';
    if(w2>M2.pk){M2.pk=w2;M2.k.style.left=w2.toFixed(1)+'%';M2.k.style.opacity=1;}
    M2.b.textContent=Math.round(M2.pk/100*GM);
    M2.r.classList.toggle('hit',M2.pk>12);
  }
}
function muscleReset(){mrows.forEach(function(M2){M2.pk=0;M2.k.style.opacity=0;M2.r.classList.remove('hit');});}

/* ---------- 账本 ---------- */
function ledger(){
  var P=st.played, V=st.resid?VRES:VEC;
  var M=P.filter(function(g){return MOVES[g];});
  $('nsong').textContent=P.length;
  $('nmove').textContent=M.length;
  if(M.length<2){$('ndance').textContent=M.length;$('simv').textContent='—';$('simbar').style.width='0%';}
  else{
    var rs=[],cl=M.map(function(){return -1;}),nc=0;
    for(var i=0;i<M.length;i++)for(var j=i+1;j<M.length;j++)rs.push(corr(V[M[i]],V[M[j]]));
    for(var i2=0;i2<M.length;i2++){ if(cl[i2]>=0)continue; cl[i2]=nc;
      for(var j2=i2+1;j2<M.length;j2++)if(cl[j2]<0&&corr(V[M[i2]],V[M[j2]])>0.90)cl[j2]=nc; nc++;}
    rs.sort(function(a,b){return a-b;});
    var md=rs[0];
    $('ndance').textContent=nc;
    $('simv').textContent=(md*100).toFixed(1)+'%';
    $('simbar').style.width=Math.max(0,Math.min(100,md*100))+'%';
    $('simbar').style.background=md>0.9?'var(--amber)':'var(--cyan)';
  }
  var two=M.some(function(g){return WINGY[g];})&&M.some(function(g){return !WINGY[g];});
  if(two&&!st.found2){
    st.found2=true;
    $('rvh').textContent='你找到了第二支舞';
    $('rvp').innerHTML='53 个嗅小球里，43 个能让它动。其中 <b>41 个</b>跳的是同一支——抽腿、扭脖子，'+
      '彼此相关 0.995，连运动脉冲总数都在 2,200 到 2,400 之间。'+
      '剩下的两个是 <b>VA1v</b> 和 <b>VM6v</b>：它们让翅膀的下扑肌放电，'+
      '从 <b>4</b> 个脉冲跳到 <b>556</b> 个，其余部位纹丝不动。';
    $('rvq').innerHTML='把开关打开，看被共同成分盖住的那 2%——所有 43 支舞其实都不一样，只是差了五十倍。';
  }
  if(P.length>=3&&M.length>=2){$('reveal').classList.add('show');$('resid').disabled=false;}
}

/* ---------- 播放 ---------- */
function play(g){
  st.g=g; st.t=0; st.playing=true; muscleReset();
  keys.forEach(function(k,i){k.classList.toggle('on',i===g);});
  if(st.played.indexOf(g)<0){st.played.push(g);}
  if(!MOVES[g])keys[g].classList.add('mute');
  ledger();
  $('np').textContent=D.glos[g]+' · '+D.orn[g]+' ORN';
  $('tagst').textContent=MOVES[g]?(st.resid?'残差驱动 · '+D.glos[g]:'气味 · '+D.glos[g]):'气味 · '+D.glos[g]+' · 它没有动';
  var tm=0;for(var t=0;t<NB;t++)for(var c=0;c<NC;c++)tm+=RAW[(g*NB+t)*NC+c];
  $('nmot').textContent=Math.round(tm).toLocaleString('en-US');
}
$('rand').onclick=function(){
  var pool=[];for(var g=0;g<NG;g++)if(st.played.indexOf(g)<0)pool.push(g);
  if(!pool.length)pool=Array.apply(null,{length:NG}).map(function(_,i){return i;});
  play(pool[Math.floor(Math.random()*pool.length)]);};
$('resid').onclick=function(){
  st.resid=!st.resid; this.setAttribute('aria-pressed',st.resid?'true':'false');
  this.textContent=st.resid?'共同成分已减去 ×'+GAIN.toFixed(0):'减去共同成分';
  $('kbsub').textContent=st.resid?'现在看到的是被抹掉的那 2%，放大了 '+GAIN.toFixed(0)+' 倍':'按一个键，或者对它唱歌';
  ledger(); if(st.g>=0)play(st.g);
};

/* ---------- 麦克风 ---------- */
var an=null,band=null,fre=null,lastFire=0;
$('mic').onclick=function(){
  var self=this;
  if(an){an=null;self.textContent='对它唱歌';self.classList.add('pri');
    keys.forEach(function(k){k.classList.remove('lit');k.style.transform='';});
    $('hint').textContent='麦克风已关闭';return;}
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){
    $('hint').textContent='这个环境不给麦克风，用键盘吧';return;}
  navigator.mediaDevices.getUserMedia({audio:true}).then(function(s){
    var ac=new (window.AudioContext||window.webkitAudioContext)();
    var src=ac.createMediaStreamSource(s); an=ac.createAnalyser();
    an.fftSize=4096; an.smoothingTimeConstant=0.55; src.connect(an);
    fre=new Uint8Array(an.frequencyBinCount); band=new Float32Array(NG);
    var nyq=ac.sampleRate/2, lo=70, hi=Math.min(11000,nyq*0.92);
    an.__edge=[]; for(var g=0;g<=NG;g++)an.__edge.push(lo*Math.pow(hi/lo,g/NG)/nyq*an.frequencyBinCount);
    self.textContent='停止收听'; self.classList.remove('pri');
    $('hint').textContent='最响的那一条会点亮它对应的嗅小球';
  }).catch(function(){$('hint').textContent='麦克风被拒绝了，用键盘吧';});
};
function listen(now){
  if(!an)return; an.getByteFrequencyData(fre);
  var E=an.__edge, best=-1,bv=0,sum=0;
  for(var g=0;g<NG;g++){
    var a=Math.floor(E[g]),b=Math.max(a+1,Math.floor(E[g+1])),s=0,n2=0;
    for(var i=a;i<b&&i<fre.length;i++){s+=fre[i]*fre[i];n2++;}
    var v=n2?Math.sqrt(s/n2)/255:0;
    band[g]+=(v-band[g])*0.30; sum+=band[g];
    if(band[g]>bv){bv=band[g];best=g;}
    keys[g].style.transform='scaleY('+(1+band[g]*1.5).toFixed(3)+')';
    keys[g].style.transformOrigin='bottom';
    keys[g].classList.toggle('lit',band[g]>0.10);
  }
  if(best>=0&&bv>0.16&&bv>sum/NG*2.2&&now-lastFire>900){lastFire=now;play(best);}
}

/* ---------- 主循环 ---------- */
var prev=0;
function loop(now){
  requestAnimationFrame(loop);
  var dt=Math.min(0.05,(now-prev)/1000); prev=now;
  listen(now);
  if(st.playing){ st.t+=dt*NB/2.6; if(st.t>=NB-1){st.t=NB-1;
      if(now-st.last>1400){st.playing=false;st.last=now;
        keys.forEach(function(k){k.classList.remove('on');});
        $('tagst').textContent='静默'; $('np').textContent='';}}}
  var e=drive(dt); muscles();
  var du=scene.userData.dust;
  if(du){du.rotation.y+=dt*0.035;du.position.y=Math.sin(clock*0.28)*0.08;}
  renderer.render(scene,cam);
  brain();
}
initGL(); ledger(); requestAnimationFrame(loop);
})();
