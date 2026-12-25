const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)]
const body=document.body,actor=$('#hero'),panel=$('#case')
const asset=name=>'media/'+name
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const sections=all('main section'),tabs=all('nav button')
let current=0,timer,run=0,url,flight,poseId=0
let avatar,requested="wave"
const audio=new Audio()
audio.src=asset('ambient.mp3')
audio.loop=true
audio.volume=.27
let musicWanted=true,selectedVideo=null
const sound=$('#sound')
function syncMusic(){
 const enabled=!audio.paused
 sound.setAttribute('aria-pressed',String(enabled))
 sound.title=enabled?'Выключить музыку':'Включить музыку'
 sound.setAttribute('aria-label',sound.title)
}
audio.onplay=audio.onpause=syncMusic
function startMusic(){
 if(musicWanted&&!selectedVideo&&audio.paused)audio.play().catch(syncMusic)
}
function selectSound(next){
 selectedVideo=next
 if(next)audio.pause()
 for(const v of all('dialog video')){
  v.muted=v!==next
  const b=v.closest('.clip,.compare').querySelector('.speaker')
  b.setAttribute('aria-pressed',String(!v.muted))
  b.setAttribute('aria-label',(v.muted?'Включить звук — ':'Выключить звук — ')+v.title)
 }
 if(next)next.play().catch(()=>{if(selectedVideo===next)selectSound(null)})
 else startMusic()
}
sound.onclick=()=>{
 musicWanted=audio.paused
 if(musicWanted)selectSound(null)
 else audio.pause()
}
startMusic()
for(const event of ['click','keydown','touchend'])document.addEventListener(event,e=>{
 if(!e.target.closest?.('#sound,.speaker')&&e.key!=='Tab')startMusic()
},{passive:true})

async function pose(name){
 requested=name
 const id=++poseId
 if(avatar)return avatar.pose(name)
 let img=actor.querySelector('[data-pose="'+name+'"]')
 if(!img){
  img=new Image()
  img.dataset.pose=name
  img.src=asset(name+'.webp')
  img.alt=''
  actor.append(img)
 }
 if(!img.complete)await img.decode().catch(()=>{})
 if(id!==poseId||!img.naturalWidth)return
 for(const i of actor.children)i.classList.toggle('active',i===img)
}
function place(change){
 const first=actor.getBoundingClientRect()
 flight?.cancel()
 change()
 const last=actor.getBoundingClientRect()
 if(reduced||!last.height)return
 const x=first.left-last.left+(first.width-last.width)/2
 const y=first.top-last.top+(first.height-last.height)/2
 if(!x&&!y&&first.height===last.height)return
 flight=actor.animate([{transform:'translate('+x+'px,'+y+'px) scale('+first.height/last.height+')'},{transform:'none'}],{duration:940,easing:'cubic-bezier(.22,1,.36,1)'})
}
function moveLens(){
 const tab=tabs[current],lens=$('.lens')
 lens.style.width=tab.offsetWidth+'px'
 lens.style.transform='translateX('+tab.offsetLeft+'px)'
}
function scene(i){
 current=i
 body.classList.toggle('away',i!==0)
 body.dataset.scene=sections[i].id
 schedulePreview()
 tabs.forEach((el,k)=>el.setAttribute('aria-current',String(i===k)))
 moveLens()
 if(i){
  ++run
  clearTimeout(timer)
  body.classList.add('about')
  if(i===1){
   const active=$('.list button:is(:hover,:focus-visible)')
   if(active)preview(active)
   else pose('p3')
  }else pose('bye')
 }else if(body.classList.contains('about'))pose('think')
}
function skip(){
 ++run
 clearTimeout(timer)
 place(()=>body.classList.add('about'))
 pose('think')
}
async function greet(){
 flight?.cancel()
 const token=++run
 clearTimeout(timer)
 window.scrollTo({top:0,behavior:'instant'})
 body.classList.remove('about','playing')
 scene(0)
 await ready
 if(token!==run)return
 if(reduced)return skip()
 actor.querySelector('[data-pose="wave"]')?.remove()
 await pose('wave')
 if(token!==run)return
 body.classList.add('playing')
 timer=setTimeout(()=>{if(!current)skip()},1500)
}
for(const b of all('[data-go]'))b.onclick=()=>{
 const i=+b.dataset.go
 if(b.classList.contains('mark'))return greet()
 sections[i].scrollIntoView()
 if(!i&&!body.classList.contains('about'))skip()
}
function update(){
 const i=sections.filter(s=>s.getBoundingClientRect().top<=innerHeight*.5).length-1
 if(i!==current&&i>=0)place(()=>scene(i))
}
addEventListener('scroll',update,{passive:true})
addEventListener('resize',()=>{update();moveLens()})
document.fonts.ready.then(moveLens)
addEventListener('pageshow',e=>{if(e.persisted&&!panel.open)greet()})
if(!reduced)addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse')return
 $('h1').style.setProperty('--beam',Math.round(100*e.clientX/innerWidth)+'%')
 $('h1').style.setProperty('--tilt',Math.round(95+e.clientY/innerHeight*45)+'deg')
 const item=e.target.closest('.glass')
 if(item){
  const r=item.getBoundingClientRect()
  item.style.setProperty('--light',100*(e.clientX-r.left)/r.width+'%')
 }
},{passive:true})
const movie=(name,label)=>`<video title="${label}" autoplay loop muted playsinline preload="auto" poster="${asset('cover-'+name+'.webp')}" src="${asset(name+'.mp4')}"></video>`
const speaker=label=>`<button class="speaker" type="button" aria-label="Включить звук — ${label}" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3z"/><path class="mute" d="m16 10 5 5m0-5-5 5"/><path class="loud" d="M16 8q4 4 0 8m3-11q7 7 0 14"/></svg></button>`
const clip=(name,label)=>`<div class="clip"><button class="watch" aria-label="Увеличить — ${label}">${movie(name,label)}<b>${label}</b></button>${speaker(label)}</div>`
const stories={
 band:{
 title:'Игры',
 media:()=>clip('band','Band&Rent')+clip('bet','OneLastBet'),
 text:'<h3>Band&Rent</h3><p>В 1980-м вы выходите на первую смену на завод. Кем вы станете к 2020 году? В моём пиксельном экономическом симуляторе можно уйти в политику, перепродавать товары, торговать акциями или рискнуть и связаться с криминалом. За кредит придётся платить, а за некоторые решения можно и в тюрьму попасть. Я добавил подсказки и случайные события, которые то выручают, то рушат все планы.</p><h3>OneLastBet</h3><p>После смены сил почти нет, денег опять не хватило, а завтра нужно отдавать долг. Герой моего психологического 3D-хоррора верит, что одна удачная ставка всё исправит. Мне хотелось показать, как зависимость меняет его восприятие реальности и разрушает отношения с семьёй.</p>'
 },
 edit:{
 title:'Монтаж видео',media:()=>clip('dinko','Динко')+clip('quest','Средневековье')+clip('night','Ночная смена'),
 text:'<p>Мои ролики в TikTok набрали <strong>240 тысяч просмотров за 12 дней</strong>. Здесь три короткие нарезки. Динко спасает последний кусочек, герой второй истории попадает в Средневековье со смартфоном, а в третьей нужно пережить ночь в квартире с жуткими правилами.</p><p>Делаю виральные ролики для Reels, YouTube Shorts и TikTok. Начинаю с вопроса или неожиданного кадра, а дальше подстраиваю темп монтажа, звук и субтитры под историю.</p>'
 },
 card8:{
 title:'Карточки товаров',
 media:()=>['Режимы работы освежителя воздуха','Когтеточка','Универсальные чехлы'].map((alt,i)=>'<button aria-label="Увеличить — '+alt+'"><img src="'+asset('card'+(i+8)+'.webp')+'" alt="'+alt+'"></button>').join(''),
 text:'<p>Создаю продающие 3D-карточки для Ozon и Wildberries. Для авточехлов показываю фактуру и комплектацию, для освежителя воздуха — режимы работы, а для когтеточки — как она смотрится дома. Стараюсь сразу ответить на вопросы, которые сам задал бы перед покупкой.</p>'
 },
 cars:{
 title:'Замена предметов на видео',
 media:compareProject,
 text:'<p>Двигайте разделитель, чтобы сравнить кадры.</p><p>Слева исходная съёмка с чёрной Ладой Грантой, справа на её месте уже Mercedes-Benz. Посмотрите, как меняются колёса, фары и приборная панель. Самое интересное для меня — сохранить движение камеры и свет фонарей, чтобы новая машина убедительно смотрелась в том же дворе.</p>'
 },
 maheev:{
 title:'Редизайн сайта «Махеевъ»',
 media:()=>clip('maheev','Махеевъ'),
 text:'<p>В редизайне для компании «Махеевъ» я поставил на первый план сам продукт. С главной можно перейти к любимому соусу, посмотреть состав и тут же найти рецепт блюда с ним.</p><p>Посмотреть, как сайт выглядел до редизайна, можно на <a href="https://maheev.ru/" target="_blank" rel="noopener">maheev.ru ↗</a></p>'
 }}
function shrink(){
 const g=$('.gallery.expanded')
 if(!g)return false
 g.classList.remove('expanded')
 g.querySelector('.selected').classList.remove('selected')
 return true
}
function closeBox(d){
 if(d.classList.contains('closing'))return
 if(d===panel){
  for(const v of all('#case video')){v.muted=true;v.pause()}
  selectSound(null)
 }
 d.classList.add('closing')
 setTimeout(()=>{
  d.close()
  d.classList.remove('closing')
  if(d===panel)$('article').replaceChildren()
 },reduced?0:210)
}
for(const d of [panel]){
 d.querySelector('.close').onclick=()=>closeBox(d)
 d.oncancel=e=>{e.preventDefault();if(!shrink())closeBox(d)}
 d.onclick=e=>{if(e.target===d||e.target.tagName==='ARTICLE')closeBox(d)}
}
const zoom=$('#zoom')
zoom.onclick=e=>{if(e.target===zoom||e.target.closest('.close,.watch'))zoom.close()}
function enlarge(node){
 const holder=document.createComment('media')
 node.before(holder)
 zoom.append(node)
 zoom.showModal()
 const v=node.querySelector('video')
 v.play().catch(()=>{})
 zoom.addEventListener('close',()=>{
  holder.replaceWith(node)
  if(panel.open)v.play().catch(()=>{})
 },{once:true})
}
function comparison(){
 return `<div class="compare">
  <div class="side before">${movie('cars','Замена автомобиля')}<span>До</span></div>
  <div class="side after"><canvas width="540" height="960"></canvas><span>После</span></div>
  ${speaker('Замена автомобиля')}
  <div class="divider"></div>
  <div class="grip"><svg viewBox="0 0 28 20" aria-hidden="true"><path d="M10 3 3 10l7 7M18 3l7 7-7 7"/></svg></div>
  <input type="range" min="0" max="100" value="50" aria-label="Сравнить Ладу Гранту и Mercedes-Benz">
 </div>`
}
function compareProject(){
 return '<div class="compare-wrap">'+comparison()+
  '<button class="expand" aria-label="Увеличить сравнение"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M1 7V1h6M13 1h6v6M1 13v6h6M13 19h6v-6"/></svg></button></div>'
}
function bindComparison(frame){
 const control=frame.querySelector('input')
 const refresh=()=>{
  frame.style.setProperty('--split',control.value+'%')
  control.setAttribute('aria-valuetext','Лада '+control.value+'%, Mercedes-Benz '+(100-control.value)+'%')
 }
 control.oninput=refresh
 refresh()
}
function setupComparison(){
 const frame=panel.querySelector('.compare')
 const expand=panel.querySelector('.expand')
 bindComparison(frame)
 const video=frame.querySelector('video'),ctx=frame.querySelector('canvas').getContext('2d')
 function draw(){
  if(!frame.isConnected)return
  if(video.readyState>=2)ctx.drawImage(video,540,0,540,960,0,0,540,960)
  if(video.requestVideoFrameCallback)video.requestVideoFrameCallback(draw)
  else requestAnimationFrame(draw)
 }
 draw()
 expand.onclick=()=>enlarge(frame)
}
function openProject(key){
 const item=stories[key]
 panel.dataset.key=key
 $('article').innerHTML='<div class="reel '+(key==='band'?'games':key==='edit'?'edits':key==='card8'?'gallery':'')+'">'+item.media()+'</div><div class="story"><h2 id="caseTitle">'+item.title+'</h2>'+item.text+'</div>'
 panel.showModal()
 schedulePreview()
 panel.scrollTop=0
 if(key==='cars')setupComparison()
 for(const v of all('#case video')){
  const node=v.closest('.clip,.compare')
  v.muted=true
  v.play().catch(()=>{})
  node.querySelector('.speaker').onclick=()=>selectSound(v.muted?v:null)
  const watch=node.querySelector('.watch')
  if(watch)watch.onclick=()=>enlarge(node)
 }
 for(const b of all('.gallery button'))b.onclick=()=>{
  if(shrink())return
  b.classList.add('selected')
  $('.gallery').classList.add('expanded')
 }
}
// A teaser loads only when its tile becomes active. Do not fetch a full video on hover.
const tiles=all('.list button')
const touch=matchMedia('(hover: none), (pointer: coarse)')
let previewTimer,autoIndex=0,activeTile=null
function preview(item){
 if(!item||current!==1||panel.open)return
 pose(item.dataset.pose)
 if(reduced||item===activeTile)return
 endPreview()
 activeTile=item
 item.classList.add('live')
 for(const film of item.querySelectorAll('[data-film]')){
  const img=new Image()
  img.alt=''
  img.onload=()=>{if(item===activeTile)img.classList.add('ready')}
  img.src=asset('loop-'+film.dataset.film+'.webp')
  film.append(img)
 }
}
function endPreview(){
 if(!activeTile)return
 activeTile.classList.remove('live')
 for(const img of activeTile.querySelectorAll('.art img'))img.remove()
 activeTile=null
}
function schedulePreview(){
 clearTimeout(previewTimer)
 endPreview()
 if(!touch.matches||reduced||current!==1||panel.open||document.hidden)return
 function next(){
  preview(tiles[autoIndex++%tiles.length])
  previewTimer=setTimeout(next,4100)
 }
 previewTimer=setTimeout(next,850)
}
for(const film of all('[data-film]'))film.style.backgroundImage='url('+asset('cover-'+film.dataset.film+'.webp')+')'
for(const card of all('[data-card]'))card.style.backgroundImage='url('+asset(card.dataset.card+'.webp')+')'
for(const item of tiles){
 const {key,pose:name}=item.dataset
 item.setAttribute('aria-haspopup','dialog')
 item.onfocus=item.onpointerenter=()=>preview(item)
 item.onblur=item.onpointerleave=()=>{if(item===activeTile)endPreview()}
 item.onclick=()=>{pose(name);openProject(key)}
}
panel.addEventListener('close',schedulePreview)
document.addEventListener('visibilitychange',schedulePreview)
touch.addEventListener('change',schedulePreview)
const ready=Promise.resolve().then(()=>window.createAvatar(actor,reduced)).then(a=>{
 avatar=a
 avatar.pose(requested)
}).catch(err=>console.warn('Резервная анимация',err))
greet()
