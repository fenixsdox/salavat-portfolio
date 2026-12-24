// Independent blue-glass surfaces. The CSS background also works without WebGL.
;(() => {
 const canvas=document.querySelector('#water canvas')
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 const gl=canvas.getContext('webgl',{antialias:false,alpha:false,depth:false,stencil:false,powerPreference:'low-power'})
 if(!gl)return
 const vertex=`attribute vec2 p;
 varying vec2 uv;
 void main(){
   uv=vec2(p.x,-p.y)*.5+.5;
   gl_Position=vec4(p,0.,1.);
 }`
 const fragment=`precision highp float;
 varying vec2 uv;
 uniform float t;
 uniform vec2 mouse;
 uniform float narrow;
 uniform float depth;
 float band(float y,float scale){
    float d=y*scale;
    return 1./(1.+d*d);
 }
 uniform vec2 screenSize;
 uniform vec4 pane;
 uniform vec4 dock;
 uniform float paneRadius;
 // An inward normal on a bevel bends the waves toward the centre of the pane.
 vec3 bevel(vec2 pixel,vec4 rect,float radius){
   vec2 local=pixel-rect.xy;
   vec2 q=abs(local)-rect.zw+radius;
   float dist=length(max(q,0.))+min(max(q.x,q.y),0.)-radius;
   vec2 n=sign(local)*max(q,0.)/max(.001,length(max(q,0.)));
   float lens=smoothstep(-min(radius*.72,19.),0.,dist)*(1.-smoothstep(-1.,1.,dist));
   return vec3(n*lens,dist);
 }
 void main(){
   vec2 pixel=uv*screenSize;
   vec3 rim=bevel(pixel,pane,paneRadius);
   vec3 tab=bevel(pixel,dock,dock.w);
   vec2 normal=rim.xy+tab.xy;
   vec2 point=uv-normal*vec2(18.,26.)/screenSize;
   float x=mix(point.x,.13+.74*point.x,narrow)+mouse.x*.032;
   float y=point.y+mouse.y*.025;
   float scene=smoothstep(0.,1.,depth);
   float farewell=smoothstep(1.,2.,depth);
   float phase=t+depth*1.25;
   float mid=.91-.77*x+.126*sin(5.4*x+phase)+.055*sin(7.*x-phase*.76);
   mid+=.18*scene*sin(5.55*x+1.)+.24*farewell*cos(5.1*x+.4);
   float a=mid-.22-.11*cos(t*.62+6.*x);
   float b=mid-.09+.061*sin(t*.9-4.9*x);
   float c=mid+.11+.087*cos(6.6*x+t*.71+depth);
   float d=c+.155+.08*sin(t*.46+4.4*x);
   vec3 deep=vec3(.004,.012,.072);
   vec3 blue=vec3(.024,.135,.65);
   vec3 sky=vec3(.052,.51,.96);
   vec3 shine=vec3(.42,.78,1.);
   float spark=band(x-.54-.36*sin(t*.72),4.);
   vec3 col=deep+blue*(.35*band(y-a,4.)+.18*band(y-b,4.));
   col+=blue*band(y-a,11.)*.24+sky*band(y-a,22.)*spark*.38;
   col+=shine*band(y-a,380.)*(.04+spark*.32);
   col=mix(col,blue*.72,smoothstep(a-.002,a+.002,y)*.53);
   col+=sky*band(y-a,7.)*max(0.,-.45+1.25*x);
   col+=sky*.4*band(y-b,13.);
   col+=shine*band(y-b,310.)*.62;
   float highlight=band(x-.4-.4*cos(t*.75),2.6);
   vec3 ribbon=vec3(.018,.09,.55)+sky*(.18+.48*highlight)*band(y-b,11.);
   ribbon+=sky*(.37+.39*band(x-.5+.5*sin(t*.72),4.))*band(y-c,15.);
   ribbon+=sky*.18*band(y-mix(b,c,x),42.);
   col=mix(col,ribbon,smoothstep(b-.002,b+.002,y));
   col+=shine*(.18+highlight*.41)*band(y-b,210.);
   vec3 base=deep+blue*(.71*band(y-c,6.)+.29*band(y-d,8.));
   base+=sky*.21*band(y-d,15.)*(.5+.5*sin(t*.88-x*6.));
   base+=blue*.24*band(y-c,41.);
   col=mix(col,base,smoothstep(c-.002,c+.002,y));
   col+=shine*.65*band(y-c,200.);
   col+=shine*.19*band(y-d,280.)*spark;
   col*=.97-.32*length(uv-.5);
   col+=vec3(.028,.06,.12)*band(length(uv-vec2(.73,.56)),3.);
   float reflection=dot(normal,vec2(-.68+mouse.x*.35,-.73+mouse.y*.35));
   col+=shine*(.08*length(normal)+.22*abs(reflection));
   gl_FragColor=vec4(col,1.);
 }`
 const program=gl.createProgram()
 for(const [kind,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
  const shader=gl.createShader(kind)
  gl.shaderSource(shader,src)
  gl.compileShader(shader)
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))return
  gl.attachShader(program,shader)
 }
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))return
 gl.useProgram(program)
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW)
 const p=gl.getAttribLocation(program,'p')
 gl.enableVertexAttribArray(p)
 gl.vertexAttribPointer(p,2,gl.FLOAT,false,0,0)
 const uniform=n=>gl.getUniformLocation(program,n)
 const time=uniform('t'),mouse=uniform('mouse'),depth=uniform('depth'),narrow=uniform('narrow')
 let pixelBudget=640000,slowFrames=0
 let t=0,px=0,py=0,mx=0,my=0,level=0,last=0,frame
 const pane=document.querySelector('.window'),dock=document.querySelector('nav')
 function setBounds(el,key){
  const r=el.getBoundingClientRect()
  gl.uniform4f(uniform(key),r.x+r.width/2,r.y+r.height/2,r.width/2,r.height/2)
 }
 function resize(){
  const w=canvas.clientWidth,h=canvas.clientHeight
  setBounds(pane,'pane')
  setBounds(dock,'dock')
  gl.uniform1f(uniform('paneRadius'),parseFloat(getComputedStyle(pane).borderRadius))
  gl.uniform2f(uniform('screenSize'),w,h)
  const factor=Math.min(devicePixelRatio,1.4,Math.sqrt(pixelBudget/(w*h)))
  canvas.width=Math.round(w*factor); canvas.height=Math.round(h*factor)
  gl.viewport(0,0,canvas.width,canvas.height)
  gl.uniform1f(narrow,Math.min(1,Math.max(0,1.55-w/h)))
  restart()
 }
 function paint(now){
  if(!motion.matches)frame=requestAnimationFrame(paint)
  if(last&&now-last<(document.querySelector("dialog[open]")?115:31))return
  const dt=last?Math.min((now-last)/1000,.24):0
  // Lower the shader resolution on software renderers and slower phones.
  if(dt>.065&&!document.querySelector('dialog[open]'))slowFrames++
  else slowFrames=Math.max(0,slowFrames-1)
  if(slowFrames>6&&pixelBudget>160000){
   pixelBudget*=.5
   slowFrames=0
   resize()
   return
  }
  last=now
  t+=dt*.32
  px+=(mx-px)*dt*3;py+=(my-py)*dt*3
  level+=(scrollY/document.querySelector("section").offsetHeight-level)*dt*4
  gl.uniform1f(time,t)
  gl.uniform1f(depth,level)
  gl.uniform2f(mouse,px,py)
  gl.drawArrays(gl.TRIANGLES,0,3)
  canvas.classList.add('ready')
 }
 function restart(){
  cancelAnimationFrame(frame)
  last=0
  if(!document.hidden&&!gl.isContextLost())frame=requestAnimationFrame(paint)
 }
 addEventListener('pointermove',e=>{
  if(e.pointerType==='mouse'){mx=2*e.clientX/innerWidth-1;my=2*e.clientY/innerHeight-1}
 },{passive:true})
 canvas.addEventListener('webglcontextlost',()=>{canvas.classList.remove('ready');cancelAnimationFrame(frame)})
 new ResizeObserver(resize).observe(dock)
 addEventListener('resize',resize)
 motion.addEventListener('change',restart)
 document.addEventListener('visibilitychange',restart)
 resize()
})()
