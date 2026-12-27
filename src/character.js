import * as T from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

window.createAvatar=async(host,reduced,buffer)=>{
 const r=new T.WebGLRenderer({alpha:true,antialias:true}),s=new T.Scene(),c=new T.OrthographicCamera(-.705,.705,1.88,0,.01,10)
 c.position.z=4
 const g=await new GLTFLoader().parseAsync(buffer,'')
 s.add(g.scene,new T.HemisphereLight(0xfffaff,0x9ebdff,.78))
 for(const [x,y,z,t,i] of [[-2,3,3,0xffe6ce,2.1],[3,1,2,0xaecfff,.85],[2,1,-2,0x539dff,4.1],[-2,2,-3,0xaecfff,2.1]]){
  const light=new T.DirectionalLight(t,i);light.position.set(x,y,z);s.add(light)
 }
 const Q=()=>new T.Quaternion(),V=(...v)=>new T.Vector3(...v),rot=(...v)=>Q().setFromEuler(new T.Euler(...v))
 const bones={},world={},rest={},prev={}
 g.scene.updateMatrixWorld(true)
 g.scene.traverse(o=>{
  if(o.isMesh)o.frustumCulled=false
  if(!o.isBone)return
  const k=o.name.replace(/_\d+$/,"").replace(/[^A-Za-z0-9]/g,'').replace(/_?0+1$/,'')
  bones[k]=o;world[k]=o.getWorldQuaternion(Q());prev[k]=rest[k]=o.quaternion.clone()
 })
 const mx=new T.AnimationMixer(g.scene),action=mx.clipAction(g.animations[0]);action.play()
 function target(k,parent,d){
  if(!rest[k])throw Error(k+" "+Object.keys(rest).join(" "))
  return rest[k].clone().multiply(world[k].clone().invert()).multiply(parent.clone().invert()).multiply(d).multiply(world[k])
 }
 const pi=Math.PI,half=pi/2,I=Q(),X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1)
 function basis(x,y){return Q().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,x.clone().cross(y)))}
 const gripL=basis(V(0,-1,0),Z),gripR=basis(Y,Z)
 const curl={loose:[.16,.22,.12],hold:[1.18,.54,.34],tight:[1.43,1.58,.85],point:[.01,.04,.05],type:[.3,.5,.13],wave:[.035,.04,.02]}
 function arm(side,xyz,pole,orientation,kind,index=kind){
  const sign=side==='L'?1:-1,S=V(21*sign,139,0),restE=V(31*sign,116,6),restW=sign>0?V(32,130,33):V(-41,137,25)
  const U=restE.clone().sub(S),F=restW.clone().sub(restE)
  const D=V(...xyz).sub(S),d=Math.min(D.length(),U.length()+F.length()-.05)
  D.normalize()
  const t=(U.lengthSq()-F.lengthSq()+d*d)/(2*d),P=V(...pole)
  const elbow=P.addScaledVector(D,-D.dot(P)).normalize().multiplyScalar(Math.sqrt(Math.max(0,U.lengthSq()-t*t))).addScaledVector(D,t)
  const a=Q().setFromUnitVectors(U.normalize(),elbow.clone().normalize()),f=Q().setFromUnitVectors(F.normalize(),D.multiplyScalar(d).sub(elbow).normalize())
  const out={}
  for(const [name,before,after] of [['Arm',I,a],['Forearm',a,f],['Hand',f,orientation]])out[name+side]=target(name+side,before,after)
  for(const [i,name] of ['Index','Middle','Ring','Little','Thumb'].entries()){
   const style=i===0?index:kind
   const angles=i===4?(kind==='hold'?[.75,.65,.38]:kind==='tight'?[.68,.37,.31]:[.12,.1,.07]):curl[style]
   for(let j=0;j<3;j++){
    const k=name+(j+1)+side
    const bend=angles[j]+(style==='loose'?i*.047:0)
    out[k]=target(k,I,rot(bend,0,j?0:-sign*(i===4?(kind==='wave'?0:.37):[.16,.04,-.075,-.21][i]*(kind==='wave'?0:.83))))
   }
  }
  return out
 }
 const L=(...v)=>arm('L',...v),R=(...v)=>arm('R',...v)
 const l=[1,-1,0],u=[-1,-1,0]
 const phoneGrip=L([35,134,30],l,gripL,'hold')
 const lower=L([32,114,27],[1,0,-1],rot(.28,0,.2).multiply(gripL),'hold')
 const pocket=L([24,96,7],[1,0,-.55],rot(.34,-.16,.37).multiply(gripL),'hold')
 const relax=L([28,86,8],[1,0,-.4],rot(half,0,0).multiply(gripL),'loose')
 const game={...L([15,119,31],l,gripL,'hold'),...R([-15,119,31],u,gripR,'hold')}
 const poses={
  wave:phoneGrip,bye:relax,
  think:{...relax,...R([-2.8,136.4,17],[-1,-1,.3],rot(0,0,-.17).multiply(rot(0,2.97,0)),'tight','point')},
  p3:game,
  p5:{...L([20,123,31],l,gripL,'hold'),...R([-20,123,31],u,gripR,'hold')},
  p4:{...L([28,102,25],l,gripL,'hold'),...R([-42,143,30],[-1,-1,-.3],rot(0,pi,.0).multiply(rot(0,0,2.24)),'tight','point')},
  p2:{...L([22,121,25],l,gripL,'hold'),...R([-23,144,28],u,rot(0,0,-half).multiply(gripR),'loose')},
  p1:{...L([11,112,25],l,rot(.24,0,0).multiply(basis(X,Z)),'type'),...R([-16,111,24],u,rot(.24,0,0).multiply(basis(X,Z)),'type')}
 }
 const props={},black=0x171b26,steel=0x424858,white=0xeaf4ff
 const group=(key,x=0,y=0,z=0)=>{
  const o=new T.Group();s.add(o);o.position.set(x,y,z);o.scale.setScalar(.01)
  if(key)props[key]=o
  return o
 }
 function piece(o,geo,x,y,z,color,angle=0){
  const mat=color.isMaterial?color:new T.MeshStandardMaterial({color,roughness:.38,metalness:.18})
  const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.rotation.z=angle;o.add(m);return m
 }
 const box=(o,x,y,z,w,h,d,col,a=0,b=.6)=>piece(o,new RoundedBoxGeometry(w,h,d,2,b),x,y,z,col,a)
 const disc=(o,x,y,z,r,d,col)=>{const a=piece(o,new T.CylinderGeometry(r,r,d,48),x,y,z,col);a.rotation.x=half;return a}
 const wire=(o,pts,r,col)=>piece(o,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(i=>V(...i))),32,r,8),0,0,0,col)
 const phone=group(null)
 box(phone,-5,5,7.3,9.7,19,1.7,black,0,.84)
 box(phone,-7,11,8.2,4.6,5.5,.4,steel)
 for(const j of [10,12.2])disc(phone,-7.7,j,8.5,.94,.46,black)
 disc(phone,-5.78,12,8.5,.44,.27,white)
 r.localClippingEnabled=true
 const edge=new T.Plane(V(.47,1,0).normalize(),-1.012/Math.hypot(.47,1))
 phone.traverse(o=>{if(o.isMesh)o.material.clippingPlanes=[edge]})
 const pad=group('p3',0,1.19,.38)
 box(pad,0,0,0,25,7,5,black,0,2)
 for(const i of [-1,1]){
  box(pad,i*10,-1,0,6,12,5.2,black,i*.26,2)
  box(pad,i*8,3.55,0,4,.9,3,steel)
  piece(pad,new T.CylinderGeometry(1.43,1.22,1.2,16),i*4.5,4,0,black)
 }
 box(pad,0,0,2.54,3,.52,.35,0x459aff)
 wire(pad,[[0,0,3],[0,-5,4],[-1,-14,5],[-8,-31,8],[-11,-52,9]],.48,black)
 const phones=group(null)
 wire(phones,[[-15,164,0],[-14,175,0],[-9,183,0],[0,185,0],[9,183,0],[14,175,0],[15,164,0]],1.25,black)
 for(const i of [-1,1]){
  for(const [xx,r,w,col] of [[13.4,6.4,3.2,black],[15.4,6,2.2,steel],[17,5.3,2,black]]){
   const cap=disc(phones,i*xx,163,0,r,w,col);cap.rotation.set(0,0,half)
  }
  box(phones,15*i,171,0,2,7,3,steel)
 }
 wire(phones,[[15,158,0],[13,146,10],[8,134,18],[4,120,23],[6,95,21]],.29,black)
 const swap=group('p5',0,1.26,.377)
 disc(swap,0,0,0,17,3.4,0x74bb30)
 for(let i of [0,pi]){
  piece(swap,new T.TorusGeometry(10,1.63,10,40,2.32),0,0,2,white,i+.42)
  for(const a of [-1,1])box(swap,(-9.65+a*1.9)*Math.cos(i),1.25*Math.cos(i),3.7,2.4,6.8,1.3,white,-a*.76,.38)
 }
 function laptop(o,front){
  const col=front?steel:0x677387
  box(o,0,0,0,51,1.6,29,col)
  box(o,0,.85,0,46,.3,25,black)
  for(let j=0;j<4;j++)for(let i=0;i<13;i++)box(o,(i-6)*3.35,1.12,-8+j*3,3,.4,2.65,steel)
  box(o,0,1,8,15,.3,7,col)
  box(o,0,15,-13,50,29,1.6,col,0,.8)
  if(front){
   const canvas=document.createElement('canvas');canvas.width=768;canvas.height=432
   const ctx=canvas.getContext('2d'),grad=ctx.createLinearGradient(0,0,768,432)
   grad.addColorStop(0,'#fe318d');grad.addColorStop(1,'#3714bd')
   ctx.beginPath();ctx.moveTo(0,20);ctx.lineTo(400,0);ctx.lineTo(740,430)

   const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
   function label(){
    ctx.fillStyle=grad;ctx.fillRect(0,0,768,432)
    ctx.fillStyle='#ffffff20';ctx.fill()
    ctx.fillStyle='white';ctx.textAlign='center';ctx.font='bold 72px sans-serif'
    ctx.fillText(document.documentElement.lang==='en'?'MARKETPLACES':'МАРКЕТПЛЕЙСЫ',384,242,730)
    map.needsUpdate=true
   }
   label()
   window.addEventListener('portfolio-language',()=>{label();dirty=true})
   piece(o,new T.PlaneGeometry(47,26),0,15,-12.1,new T.MeshBasicMaterial({map}))
  }else box(o,0,15,-13.95,6,1,.4,white)
 }
 const card=group('p4',0,1.04,.34);laptop(card,true);card.rotation.x=.14
 const desk=group('p1',-.09,1.035,.33)
 laptop(desk,false);desk.rotation.y=pi-.76
 piece(desk,new T.CylinderGeometry(35,35,3,40),0,-2,0,steel)
 piece(desk,new T.CylinderGeometry(3,3,102,16),0,-54,0,black)
 const light=new T.PointLight(0xff6434,0,1.2);light.position.set(-.05,1.22,.32);s.add(light)
 const slate=group('p2',0,1.255,.32)
 box(slate,0,0,0,39,23,2,black)
 for(let j=0;j<3;j++)box(slate,0,-8+j*5,1.05,35,.29,.12,white)
 for(let i of [-9,7])box(slate,i,-3,1.05,.29,10,.12,white)
 const flap=new T.Group();slate.add(flap);flap.position.set(-19,11,0)
 for(let o of [slate,flap]){
  const x=o===flap?19:0,y=o===flap?2:9
  box(o,x,y,0,39,4,2.3,steel)
  for(let i=-2;i<=2;i++)box(o,x+7.5*i,y,1.2,4,4,.19,white,.43)
 }
 let state='wave',elapsed=0,last=0,dirty=true,stow=0,age=0
 const morph=[]
 g.scene.traverse(o=>{if(o.morphTargetDictionary?.Thought!==undefined)morph.push(o)})
 const levels={wave:1,bye:0,think:0,p1:0,p2:0,p3:0,p4:0,p5:0}
 const mix=(a,b,t)=>a.clone().slerp(b,t)
 const smooth=t=>T.MathUtils.smoothstep(t,0,1)
 function resize(){
  const h=Math.min(860,Math.round(host.offsetHeight*Math.min(2.5,Math.max(1.25,devicePixelRatio))))
  r.setSize(Math.round(h*.75),h,false);dirty=true
 }
 const animated=['Head','BrowR','BrowL',...Object.keys(game)].map(k=>[bones[k],bones[k].quaternion.clone(),bones[k].position.clone()])
 function frame(now){
  if(host.closest('.off')||(!dirty && now-last<31)||document.hidden||document.querySelector('#case')?.open||(!dirty&&reduced))return
  const dt=Math.min(.13,(now-last)/1000);last=now;dirty=false
  if(!reduced){elapsed+=dt;age+=dt}
  const blend=reduced?1:1-Math.exp(-dt*9)
  for(const key in levels)levels[key]+=((key===state?1:0)-levels[key])*blend
  const {p1,p2,p3,p4,p5,think}=levels
  if(stow>0)stow=Math.max(0,stow-dt)
  const t=1-stow/.96
  for(const [b,q,v] of animated){b.quaternion.copy(q);b.position.copy(v)}
  mx.setTime(reduced?0:elapsed)
  for(const [b,q,v] of animated){q.copy(b.quaternion);v.copy(b.position)}
  const pose=poses[state]
  for(const k in game){
   let q=pose[k]||((k==='HandR'||k==='ForearmR')?bones[k].quaternion:rest[k])
   const storing=stow>0&&k.endsWith('L')
   if(storing){
    q=t<.42?mix(phoneGrip[k],lower[k],smooth(t/.42)):t<.77?mix(lower[k],pocket[k],smooth((t-.42)/.35)):mix(pocket[k],q,smooth((t-.77)/.23))
   }
   prev[k]=mix(prev[k],q,storing?1:blend);bones[k].quaternion.copy(prev[k])
   if(k.startsWith('Index1'))bones[k].quaternion.multiply(rot(.22*p1*Math.sin(elapsed*13+(k.endsWith('R')?0:pi)),0,0))
  }
  bones.Head.quaternion.multiply(rot(.32*p1+.1*p3-.08*p5,-.31*p1-.16*think+.1*p2,.13*think-.1*p4-.06*p2))
  for(const i of [-1,1]){
   const b=bones[i===1?'BrowL':'BrowR']
   b.quaternion.multiply(rot(0,0,i*(.19*p3+.1*p1-.14*p5-.09*think)))
   b.position.y+=.007*p5+.006*think*(i===1?1:.17)-.003*p3
  }
  for(const o of morph){
   const d=o.morphTargetDictionary,v=o.morphTargetInfluences
   v[d.Thought]=think+.37*p2;v[d.Focus]=p3+.87*p1;v[d.Wow]=p5
  }
  for(const [key,o] of Object.entries(props)){
   const size=smooth((levels[key]-.12)/.88)
   o.visible=size>.005;o.scale.setScalar(size*.01)
  }
  phones.scale.copy(pad.scale);phones.visible=pad.visible
  flap.rotation.z=.29+.13*Math.sin(elapsed*3)
  light.intensity=.27*p1
  phones.position.copy(bones.Head.getWorldPosition(V()))
  phones.quaternion.copy(bones.Head.getWorldQuaternion(Q())).multiply(world.Head.clone().invert())
  phones.position.sub(V(0,1.5,0).applyQuaternion(phones.quaternion))
  phone.visible=state==='wave'||stow>0&&t<.77
  if(phone.visible){
   phone.position.copy(bones.HandL.getWorldPosition(V()))
   phone.quaternion.copy(bones.HandL.getWorldQuaternion(Q())).multiply(world.HandL.clone().invert()).multiply(gripL.clone().invert())
   if(stow>0){
    const insert=smooth((t-.5)/.27)
    phone.position.y-=.23*insert
    phone.position.z-=.067*insert
    phone.scale.z=.01
   }else phone.scale.z=.01
  }
  r.render(s,c)
 }
 resize();frame(0)
 r.domElement.addEventListener('webglcontextlost',()=>host.classList.remove('live'))
 r.domElement.addEventListener('webglcontextrestored',()=>{dirty=true;host.classList.add('live')})
 host.appendChild(r.domElement);host.classList.add('live')
 new ResizeObserver(resize).observe(host)
 r.setAnimationLoop(frame)
 return {pose(name){
  if(name==='wave'||name==='bye')elapsed=0
  if(name==='wave'){stow=0;for(const k in game)prev[k]=phoneGrip[k]||rest[k]}
  else if(state==='wave'&&!reduced)stow=.96
  age=0;state=name;dirty=true
 }}
}
