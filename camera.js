'use strict';
const $=s=>document.querySelector(s), select=s=>[...document.querySelectorAll(s)];
const T=THREE, pi=Math.PI,tau=2*pi, reduced=matchMedia('(prefers-reduced-motion: reduce)');
const clamp=(x,lo,hi)=>Math.min(hi,Math.max(lo,x));
const finishes=[
  {shell:0xe2ded1,ink:0x21201e,paper:'#ffc532',key:0xfa4517},
  {shell:0x313138,ink:0xf1efdf,paper:'#b5b5ff',key:0xc8f637},
  {shell:0xef4019,ink:0x20201c,paper:'#ffc7aa',key:0xffbf22}
];
const stage=$('#stage'), main=$('main');
let finish=0,step=0,studio=false,rotation=0,elevation=0,pan=null,travel=0;
let width,height,mobile,viewScale=1,viewX=.5,viewY=.55,open=0,clock=0;
const renderer=new T.WebGLRenderer({alpha:true,antialias:true});
stage.append(renderer.domElement);
const scene=new T.Scene(), eye=new T.PerspectiveCamera(25,1,.1,100);
eye.position.z=16;
const pmrem=new T.PMREMGenerator(renderer),studioLights=new T.RoomEnvironment();
const studioMap=pmrem.fromScene(studioLights,.04);
scene.environment=studioMap.texture;scene.environmentIntensity=.73;
pmrem.dispose();studioLights.dispose();
function softbox(x,y,z,intensity,color){
  const light=new T.DirectionalLight(color,intensity);
  light.position.set(x,y,z);scene.add(light);
}
softbox(-3,6,5,1.75,0xfff6e9);
softbox(5,3,-4,2.2,0xfffbfe);
softbox(-6,-3,2,.25,0xffd79e);
const assembly=new T.Group(),cameraBody=new T.Group();
scene.add(assembly);assembly.add(cameraBody);
function material(color,roughness=.4,metalness=.1){
  return new T.MeshStandardMaterial({color,roughness,metalness});
}
const shell=material(0xe2ded1,.36,.18),ink=material(0x21201e),
  accent=material(0xfa4517,.27),rubber=material(0x141414,.64),
  steel=material(0xbcbaba,.28,.93),gunmetal=material(0x272627,.28,.68),
  black=material(0x090909,.32),dark=material(0x29292a,.39),
  ivory=material(0xeee9da,.39),glass=material(0x101321,.105,.74),
  brass=material(0xd2a35a,.25,.82),red=material(0xce1711,.2);
function mesh(parent,geometry,mat,x,y,z){
  const obj=new T.Mesh(geometry,mat);obj.position.set(x,y,z);parent.add(obj);return obj;
}
function box(parent,mat,w,h,d,x,y,z,r=.028){
  return mesh(parent,new T.RoundedBoxGeometry(w,h,d,3,r),mat,x,y,z);
}
function barrel(parent,mat,r,depth,x,y,z,top=false){
  const part=mesh(parent,new T.CylinderGeometry(r,r,depth,80),mat,x,y,z);
  if(!top)part.rotation.x=pi/2;
  return part;
}
function ring(parent,mat,r,thick,x,y,z){
  return mesh(parent,new T.TorusGeometry(r,thick,8,100),mat,x,y,z);
}
function texture(w,h,draw){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  draw(c.getContext('2d'),w,h);
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  return map;
}
function decal(parent,mat,text,w,h,x,y,z,back=false){
  const map=texture(720,144,(c,W,H)=>{
    c.fillStyle='#fff';c.font='bold 110px Arial';c.textAlign='center';c.textBaseline='middle';
    c.fillText(text,W/2,H/2+5,W);
  });
  const m=new T.MeshBasicMaterial({transparent:true,map,depthWrite:false});
  m.color=mat.color;
  const label=mesh(parent,new T.PlaneGeometry(w,h),m,x,y,z);
  if(back)label.rotation.y=pi;
  return label;
}
// Repeated small components share a geometry and a single draw call.
function instances(parent,geo,mat,count,place){
  const m=new T.InstancedMesh(geo,mat,count),o=new T.Object3D();
  for(let i=0;i<count;i++){place(o,i);o.updateMatrix();m.setMatrixAt(i,o.matrix)}
  parent.add(m);return m;
}
function knurl(parent,mat,x,y,z,r,d,count,top=false){
  return instances(parent,new T.BoxGeometry(.023,.038,d),mat,count,(o,i)=>{
    const a=tau*i/count;
    o.position.set(x+r*Math.cos(a),y+r*Math.sin(a),z);
    o.rotation.set(0,0,a);
    if(top){o.position.set(x+r*Math.cos(a),y,z+r*Math.sin(a));o.rotation.set(pi/2,0,a)}
  });
}
// Shell, front grip, base plate and trim
box(cameraBody,shell,5.74,3.29,1.33,0,0,0,.26);
box(cameraBody,gunmetal,5.63,.23,1.255,0,-1.57,0,.105);
box(cameraBody,black,5.68,.055,1.297,0,.88,0,.025);
box(cameraBody,shell,5.75,.8,1.34,0,1.26,0,.209);
box(cameraBody,rubber,1.04,2.36,.53,-2.32,-.32,.55,.21);
instances(cameraBody,new T.CylinderGeometry(.031,.031,2.04,12),dark,12,(o,i)=>{
  o.position.set(-2.68+i*.066,-.31,.815);
});
box(cameraBody,dark,.105,2.14,.055,-1.67,-.31,.663,.024);
decal(cameraBody,ink,'forma',1.43,.5,-1.85,1.246,.68);
decal(cameraBody,ink,'F 3 5',.65,.245,-1.141,.53,.674);
decal(cameraBody,ink,'AUTO',.78,.14,2.126,-1.157,.672);
barrel(cameraBody,black,.235,.076,-1.13,-.07,.67);
barrel(cameraBody,accent,.17,.087,-1.13,-.07,.724);
ring(cameraBody,gunmetal,.2,.014,-1.13,-.07,.762);
for(let j=0;j<4;j++)for(let i=0;i<4;i++)
  barrel(cameraBody,black,.023,.016,-1.257+j*.084,-.805+i*.09,.666);
// Flash diffuser with fine optical ribs
box(cameraBody,gunmetal,1.42,.55,.14,1.876,1.241,.656,.102);
box(cameraBody,ivory,1.28,.415,.1,1.876,1.241,.706,.071);
instances(cameraBody,new T.BoxGeometry(.013,.338,.021),steel,28,(o,i)=>{
  o.position.set(1.307+i*.042,1.241,.761)
});
box(cameraBody,gunmetal,.89,.56,.15,.406,1.24,.656,.107);
box(cameraBody,black,.73,.44,.1,.406,1.24,.705,.071);
box(cameraBody,glass,.49,.34,.084,.406,1.24,.744,.052);
box(cameraBody,steel,.172,.029,.012,.322,1.32,.79,.005);
barrel(cameraBody,gunmetal,.2,.065,-.429,1.24,.672);
barrel(cameraBody,glass,.133,.042,-.429,1.24,.72);
barrel(cameraBody,red,.061,.042,-.821,1.24,.68);
// Top plate
for(const [x,r] of [[-2.07,.42],[2.041,.435],[-.96,.262]]){
  barrel(cameraBody,black,r+.045,.128,x,1.665,0,true);
  barrel(cameraBody,gunmetal,r,.19,x,1.758,0,true);
  knurl(cameraBody,steel,x,1.758,0,r,.154,48,true);
  barrel(cameraBody,x===-2.07?accent:rubber,r*.78,.062,x,1.868,0,true);
  if(x!==-2.07)box(cameraBody,ivory,.034,.02,r*.48,x,1.899,r*.46,.005);
}
box(cameraBody,steel,.768,.078,.7,.354,1.688,0,.033);
box(cameraBody,black,.575,.078,.67,.354,1.705,0,.032);
barrel(cameraBody,brass,.083,.047,.354,1.745,0,true);
for(const s of [-1,1]){
  box(cameraBody,gunmetal,.18,.36,.44,2.869*s,.64,0,.078);
  const lug=ring(cameraBody,steel,.162,.044,3.012*s,.634,0);
  lug.rotation.x=.45;
  for(const y of [-1.2,.52])barrel(cameraBody,gunmetal,.047,.018,2.563*s,y,.665);
}
// Rear film door, window, viewfinder and advance lever
box(cameraBody,rubber,5.287,2.129,.157,0,-.345,-.628,.132);
box(cameraBody,dark,3.698,1.94,.102,-.333,-.342,-.685,.1);
box(cameraBody,black,1.33,.807,.148,.453,1.195,-.687,.15);
box(cameraBody,glass,.92,.504,.103,.453,1.195,-.737,.08);
box(cameraBody,black,.54,1.157,.065,1.854,-.324,-.731,.069);
box(cameraBody,accent,.378,.915,.041,1.854,-.324,-.771,.036);
box(cameraBody,black,1.218,.45,.13,-1.48,1.23,-.667,.068);
box(cameraBody,material(0x9d9c76),1.036,.303,.067,-1.48,1.23,-.756,.026);
decal(cameraBody,black,'ISO 400   24',.886,.23,-1.48,1.23,-.795,true);
decal(cameraBody,ivory,'FORMA   /   35',1.8,.26,-.333,-.34,-.741,true);
for(let i=0;i<3;i++)barrel(cameraBody,i===0?accent:gunmetal,.123,.141,1.61+.39*i,1.239,-.69);
for(let j=0;j<4;j++)box(cameraBody,gunmetal,.051,1.61,.049,-2.476+j*.075,-.32,-.711,.023);
// The five mechanical groups separate along the optical axis.
const optics=[];
function lensGroup(){
  const g=new T.Group();g.position.set(.445,-.296,0);cameraBody.add(g);optics.push(g);return g;
}
const mount=lensGroup(),focus=lensGroup(),iris=lensGroup(),front=lensGroup(),bezel=lensGroup();
barrel(mount,black,1.242,.113,0,0,.707);
barrel(mount,steel,1.201,.154,0,0,.806);
barrel(mount,gunmetal,1.169,.12,0,0,.9);
for(let i=0;i<8;i++){
  const a=tau*i/8;
  barrel(mount,brass,.035,.028,1.09*Math.cos(a),1.09*Math.sin(a),.966);
}
barrel(focus,black,1.125,.345,0,0,1.113);
knurl(focus,dark,0,0,1.122,1.125,.286,137);
ring(focus,steel,1.112,.026,0,0,1.28);
barrel(iris,gunmetal,1.084,.145,0,0,1.363);
barrel(iris,black,1.02,.08,0,0,1.451);
ring(iris,accent,1.028,.025,0,0,1.455);
for(let i=0;i<9;i++){
  const a=i*tau/9;
  const blade=box(iris,i%2?dark:gunmetal,.526,.42,.019,.508*Math.cos(a),.508*Math.sin(a),1.503+.003*i);
  blade.rotation.z=a+.5;
}
barrel(front,black,.939,.098,0,0,1.571);
ring(front,gunmetal,.916,.024,0,0,1.616);
const lensMap=texture(768,768,(c,w,h)=>{
  let g=c.createRadialGradient(427,418,58,384,384,380);
  for(const [p,col] of [[0,'#030305'],[.28,'#141220'],[.47,'#271a41'],[.76,'#111c28'],[.93,'#38516a'],[1,'#040406']])g.addColorStop(p,col);
  c.fillStyle=g;c.fillRect(0,0,w,h);
  for(let i=0;i<23;i++){
    c.beginPath();c.strokeStyle='rgba(143,206,255,'+(.09+i*.002)+')';c.lineWidth=1.4;c.arc(384,384,154+i*8,0,tau);c.stroke();
  }
  for(const [x,y,rx,ry,angle,col] of [[240,220,163,65,-.71,'#80b4ff73'],[237,231,107,37,-.73,'#ceefff69'],[571,538,100,31,-.68,'#ff6e9070'],[404,422,46,46,0,'#3871bb45'],[337,337,24,24,0,'#ccfbffbb']]){
    c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,angle,0,tau);c.fill()
  }
});
const objective=new T.MeshPhysicalMaterial({map:lensMap,roughness:.16,metalness:.08,clearcoat:.44,clearcoatRoughness:.1});
const dome=mesh(front,new T.SphereGeometry(.708,80,48),objective,0,0,1.617);dome.scale.z=.186;
// Planar UVs keep reflection marks aligned to the circular glass.
const uv=dome.geometry.attributes.uv,pos=dome.geometry.attributes.position;
for(let i=0;i<pos.count;i++)uv.setXY(i,.5+pos.getX(i)/1.416,.5+pos.getY(i)/1.416);
const markings=texture(1024,1024,(c,w,h)=>{
  c.fillStyle='#18181a';c.fillRect(0,0,w,h);
  c.translate(512,512);c.fillStyle='#e3e1db';c.font='bold 42px Arial';c.textAlign='center';
  for(const [str,mid] of [['F O R M A   •   O P T I C S',0],['3 8 m m    1 : 2 . 8',pi]]){
    [...str].forEach((s,i)=>{c.save();c.rotate(mid+(i-(str.length-1)/2)*.063);c.fillText(s,0,-417);c.restore()})
  }
  c.fillStyle='#ff5420';c.fillRect(-460,-9,50,18);c.fillRect(410,-9,50,18);
});
mesh(bezel,new T.RingGeometry(.706,.987,128),new T.MeshStandardMaterial({map:markings,side:T.DoubleSide}),0,0,1.7);
ring(bezel,gunmetal,.987,.047,0,0,1.683);
ring(bezel,black,.709,.038,0,0,1.687);
ring(bezel,steel,.657,.011,0,0,1.675);
const nav=select('nav button'),chips=select('#colors button');
function setFinish(i){
  finish=i;
  const f=finishes[i];
  chips.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
  $('#finish').textContent=chips[i].getAttribute('aria-label');
  document.documentElement.style.setProperty('--paper',f.paper);
  $('meta[name="theme-color"]').content=f.paper;
  shell.color.set(f.shell);accent.color.set(f.key);ink.color.set(f.ink);
}
function dimensions(){
  width=main.clientWidth;height=main.clientHeight;
  mobile=width/height<=.8||width<=680&&height>=width;
  renderer.setPixelRatio(Math.min(2,devicePixelRatio));renderer.setSize(width,height);
  eye.aspect=width/height;eye.updateProjectionMatrix();
}
function go(i){
  if(studio)return;
  i=(i+3)%3;
  const direction=(i-step+3)%3;
  if(direction&& !reduced.matches)travel=(direction===1?-1:1)*tau;
  step=i;main.dataset.step=i;rotation=elevation=0;
  nav.forEach((b,j)=>{if(j===i)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
  $('#parts').hidden=i!==1;$('#specs').hidden=i!==2;
  $('#advance span').textContent=['Explore parts','Tech specs','Overview'][i];
}
function reset(){rotation=elevation=0}
function booth(enable){
  studio=enable;main.classList.toggle('studio',enable);$('#booth').hidden=!enable;
  if(enable){$('#leave').focus();reset()}else $('#studio').focus();
}
function capture(){
  const paper=document.createElement('canvas'),ctx=paper.getContext('2d');
  paper.width=renderer.domElement.width;paper.height=renderer.domElement.height;
  const w=paper.width,h=paper.height;
  const grad=ctx.createRadialGradient(w*.48,h*.42,0,w*.5,h*.5,Math.max(w,h)*.72);
  grad.addColorStop(0,'#ffffff');grad.addColorStop(1,finishes[finish].paper);
  ctx.fillStyle=grad;ctx.fillRect(0,0,w,h);
  renderer.render(scene,eye);
  ctx.drawImage(renderer.domElement,0,0);
  ctx.fillStyle='#161616';ctx.font='800 '+w*.036+'px Manrope, sans-serif';
  ctx.fillText('forma®',.044*w,.108*h);
  ctx.textAlign='right';ctx.font='bold '+w*.017+'px monospace';
  ctx.fillText('F35   /   '+$('#finish').textContent.toUpperCase(),w*.951,h*.91);
  $('#save').href=$('#print').src=paper.toDataURL('image/png');
  if(!reduced.matches)$('#flash').animate([{opacity:1},{opacity:0}],{duration:420});
  $('dialog').showModal();
}
nav.forEach((b,i)=>b.onclick=()=>go(i));chips.forEach((b,i)=>b.onclick=()=>setFinish(i));
$('#explode').oninput=e=>$('output').textContent=e.target.value+'%';
$('#advance').onclick=()=>go(step+1);
$('#brand').onclick=()=>go(0);$('#reset').onclick=reset;
$('#studio').onclick=()=>booth(true);$('#leave').onclick=()=>booth(false);
$('#shutter').onclick=capture;$('#retake').onclick=()=>$('dialog').close();
stage.onpointerdown=e=>{pan=[e.clientX,e.clientY];stage.setPointerCapture(e.pointerId)};
stage.onpointermove=e=>{
  if(!pan)return;
  rotation+=(e.clientX-pan[0])*.012;
  elevation=clamp(elevation+(e.clientY-pan[1])*.01,-1.35,1.15);
  pan=[e.clientX,e.clientY];
};
stage.onlostpointercapture=()=>pan=null;
stage.ondblclick=reset;
let lastWheel=-1000;
addEventListener('wheel',e=>{
  if(e.ctrlKey||studio||Math.abs(e.deltaY)<16||performance.now()-lastWheel<1200)return;
  lastWheel=performance.now();
  go(clamp(step+Math.sign(e.deltaY),0,2));
},{passive:true});
addEventListener('keydown',e=>{
  if($('dialog').open||e.target.matches('input')||e.metaKey||e.ctrlKey)return;
  if(e.key==='Escape'&&studio)booth(false);
  if(e.key==='ArrowLeft')rotation-=pi/6;
  if(e.key==='ArrowRight')rotation+=pi/6;
  if(e.key==='ArrowDown')go(step+1);
  if(e.key==='ArrowUp')go(step-1);
  if(e.key.toLowerCase()==='r')reset();
});
addEventListener('resize',dimensions);dimensions();
const shadow=$('.shadow');
let last=performance.now(),start=last,rx=.28,ry=-.46,rz=.135;
function frame(now){
  const dt=Math.min(.06,(now-last)/1000);last=now;
  if(!reduced.matches)clock+=dt;
  const k=reduced.matches?1:1-Math.exp(-dt*7.6);
  const mode=studio?0:step;
  const enter=reduced.matches?1:1-Math.pow(1-clamp((now-start)/1700,0,1),4);
  const float=reduced.matches||pan||studio?0:Math.sin(clock*1.03);
  const targetWidth=mobile?[.805,.86,.76][mode]:[.485,.504,.456][mode];
  const targetHeight=mobile?[.365,.263,.255][mode]:[.51,.53,.53][mode];
  const maxW=[6.52,8.32,6.48][mode];
  const projected=Math.min(targetWidth*width/maxW,targetHeight*height/4.14);
  const scale=projected*(2*eye.position.z*Math.tan(eye.fov*pi/360))/height;
  viewScale+=(scale-viewScale)*(now-start<80?1:k);
  viewX+=((mobile||!mode?.5:[0,.66,.678][mode])-viewX)*k;
  viewY+=((studio?.47:mobile?[.519,.391,.376][mode]:[.561,.493,.5][mode])-viewY)*k;
  eye.setViewOffset(width,height,(.5-viewX)*width,(.5-viewY)*height,width,height);
  open+=((mode===1?Number($('#explode').value)/100:0)-open)*k;
  optics.forEach((g,i)=>{
    g.position.z=i*open*1.08;
    g.rotation.z=(i%2?1:-1)*open*pi*.25*i;
  });
  cameraBody.position.z=-2.18*open;
  travel*=1-k*.68;
  rx+=([.24,.225,.185][mode]+elevation-rx)*k;
  ry+=([-.421,1.11,pi+.31][mode]+rotation-ry)*k;
  rz+=([.145,-.155,-.092][mode]-rz)*k;
  assembly.rotation.set(rx+float*.028,ry+travel+(1-enter)*4.28,rz+(1-enter)*.62,'ZXY');
  assembly.position.y=(.066*float-.64*(1-enter))*viewScale;
  assembly.scale.setScalar(viewScale*(.38+.62*enter)*(1-Math.abs(travel)/tau*.32));
  shadow.style.left=viewX*100+'%';
  shadow.style.width=projected*6.1+'px';
  shadow.style.top=(viewY*height+projected*2.4)+'px';
  shadow.style.opacity=.47-.08*float;
  renderer.render(scene,eye);requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
