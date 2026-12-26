
const data=[
['Игры',[24,30,206,118],['band','bet'],'В Band & Rent можно начать на заводе, выйти на биржу или уйти в политику. The Last Bet — психологический хоррор о том, как ставки меняют жизнь одной семьи.'],
['Монтаж видео',[234,30,292,118],['dinko','quest','night'],'Три короткие истории для вертикальной ленты. Показываю, как меняется ритм монтажа от ролика к ролику.'],
['Карточки товаров',[24,154,163,125],['card10','card8','card9'],'Карточки для Ozon и Wildberries. Показываю товар в интерьере и выношу на первый план то, что важно покупателю.'],
['Замена предметов на видео',[193,154,164,125],['cars'],'В одном и том же проезде заменил Ладу Гранту на Mercedes. Сравните движение машин и отражения на кузове.'],
['Разработка сайтов',[362,154,164,125],['maheev'],'Мой вариант редизайна сайта «Махеевъ». <a href="https://maheev.ru" target="_blank" rel="noopener">Посмотреть исходный сайт ↗</a>'],
['Написать в Telegram',[9,100,289,125]],['Связаться с Салаватом в Telegram',[299,70,247,201]]]
const d=document.querySelector('dialog'),media=d.querySelector('.media')
function show([title,_,files,desc]){
 d.querySelector('h2').textContent=title;d.querySelector('p').innerHTML=desc
 media.innerHTML=files.map(f=>f.startsWith('card')?'<img alt="Карточка товара" src="media/'+f+'.webp">':f==='qr'?'<img alt="Telegram @astony89" src="motion/qr.png">':'<video controls autoplay muted loop playsinline src="media/'+f+'.mp4"></video>').join('')
 media.querySelectorAll('video').forEach(v=>v.onvolumechange=()=>{if(!v.muted)media.querySelectorAll('video').forEach(o=>{if(o!==v)o.muted=true})})
 d.showModal()
 document.querySelectorAll('.stage video').forEach(v=>v.pause())
}
d.querySelector('button').onclick=()=>d.close();d.onclose=()=>{media.replaceChildren();scenes[active].resume()}
document.querySelector('#qr').onclick=()=>show(['Telegram',null,['qr'],'@astony89'])
data.forEach((item,i)=>{
 const [name,[x,y,w,h]]=item,a=document.createElement(i<5?'button':'a')
 a.className='target';a.setAttribute('aria-label',name)
 if(i<5)a.onclick=()=>show(item);else a.href='https://t.me/astony89'
 a.style.cssText='left:'+x/5.5+'%;top:'+y/3.09375+'%;width:'+w/5.5+'%;height:'+h/3.09375+'%;--ratio:'+w+'/'+h+';--size:'+55000/w+'% auto;--pos:'+100*x/(550-w)+'% '+100*y/(309.375-h)+'%;--bg:url('+(new URL(i<5?'motion/02.webp':'motion/03.webp',document.baseURI).href)+')'
 document.querySelector(i<5?'#works .targets':'#contact .targets').append(a)
})
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const small=matchMedia('(max-width:720px)').matches
const host=document.querySelector('#actor'),fallback=host.querySelector('img')
let active=-1,avatar,wanted='wave',timer,selected,flat=false
function pose(name){
 wanted=name
 host.dataset.pose=name
 if(avatar)avatar.pose(name)
 else fallback.src=name==='wave'&&!flat?'motion/hello.webp':'media/'+name+'.webp'
}
function greet(){
 clearTimeout(timer)
 pose(reduced?'think':'wave')
 if(!reduced&&(avatar||flat))timer=setTimeout(()=>{if(active===0)pose('think')},1500)
}
async function mount(){
 if(!window.WebGL2RenderingContext||!window.DecompressionStream)throw Error("3D unavailable")
 const lib=document.createElement('script')
 const ready=new Promise((res,rej)=>{lib.onload=res;lib.onerror=rej})
 lib.src='motion/viewer.js'
 document.head.append(lib)
 const [buf]=await Promise.all([fetch('motion/character.bin').then(res=>{
  if(!res.ok)throw Error('character')
  return new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 }),ready])
 avatar=await window.createAvatar(host,reduced,buf)
 if(active===0)greet()
 else pose(wanted)
}
function select(name){
 selected=name
 if(active===1&&wanted!==name)pose(name)
}
const actions=['p3','p2','p4','p5','p1','p3']
document.querySelectorAll('#works .target,#playable').forEach((a,i)=>{
 for(const ev of ['pointerenter','focus','pointerdown'])a.addEventListener(ev,()=>select(actions[i]))
})
const sections=[...document.querySelectorAll('section')],links=document.querySelectorAll('nav a')
const scenes=sections.map((s,i)=>{
 const v=s.querySelector('video'),box=v.parentElement,t=s.querySelector('.targets')
 let finished=false,loaded=false
 const still=new URL('motion/'+v.dataset.id+'.webp',document.baseURI).href
 box.style.setProperty('--still','url('+still+')')
 function prepare(){
  if(loaded)return
  loaded=true
  v.poster=still
  if(!reduced)load()
 }
 function load(){
  if(v.hasAttribute('src'))return
  const size=small||navigator.connection?.saveData?960:1600
  v.src='motion/'+v.dataset.id+'-'+size+'.mp4'
  v.preload='auto'
 }
 function end(){
  finished=true
  box.classList.add('done')
  t?.classList.add('ready')
 }
 function resume(){
  if(finished||d.open||active!==i)return
  prepare()
  if(reduced&&!v.hasAttribute('src'))return end()
  v.muted=true
  v.play().catch(e=>{if(e.name!=='AbortError'&&active===i)end()})
 }
 v.onended=end;v.onerror=end
 v.ontimeupdate=()=>{if(t&&v.currentTime>(i===1?3.2:5.7))t.classList.add('ready')}
 s.querySelector('.again').onclick=()=>{
  finished=false;box.classList.remove('done');t?.classList.remove('ready')
  load();v.currentTime=0
  if(i===0)greet()
  if(i===2)pose('bye')
  s.scrollIntoView({block:'start'})
  resume()
 }
 return {resume,prepare,pause:()=>v.pause()}
})
function update(){
 document.body.classList.toggle("moving", scrollY>20)
 const center=innerHeight*.55+30
 let next=0
 sections.forEach((s,i)=>{if(s.getBoundingClientRect().top<=center)next=i})
 if(active===next)return
 scenes[active]?.pause()
 active=next
 document.body.dataset.page=sections[active].id
 links.forEach((a,j)=>a.classList.toggle('on',active===j))
 clearTimeout(timer)
 if(active===0)greet()
 else pose(active===1?(selected||'p3'):'bye')
 scenes[active].resume()
}
update()
addEventListener('scroll',update,{passive:true})
addEventListener('resize',update)
const near=new IntersectionObserver(entries=>{
 for(const e of entries)if(e.isIntersecting){
  scenes[sections.indexOf(e.target)].prepare()
  near.unobserve(e.target)
 }
},{rootMargin:'0px 0px 0px 0px',threshold:.01})
sections.forEach(s=>near.observe(s))
requestAnimationFrame(()=>mount().catch(()=>{flat=true;if(active===0)greet()}))
