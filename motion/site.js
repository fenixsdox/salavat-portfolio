const data = [
  [
    'Игры',
    [24, 30, 206, 118],
    ['band', 'bet'],
    'В Band & Rent можно начать на заводе, выйти на биржу или уйти в политику. The Last Bet — психологический хоррор о том, как ставки меняют жизнь одной семьи.',
  ],
  [
    'Монтаж видео',
    [234, 30, 292, 118],
    ['dinko', 'quest', 'night'],
    'Три короткие истории для вертикальной ленты. Показываю, как меняется ритм монтажа от ролика к ролику.',
  ],
  [
    'Карточки товаров',
    [24, 154, 163, 125],
    ['card10', 'card8', 'card9'],
    'Карточки для Ozon и Wildberries. Показываю товар в интерьере и выношу на первый план то, что важно покупателю.',
  ],
  [
    'Замена предметов на видео',
    [193, 154, 164, 125],
    ['cars'],
    'В одном и том же проезде заменил Ладу Гранту на Mercedes. Сравните движение машин и отражения на кузове.',
  ],
  [
    'Разработка сайтов',
    [362, 154, 164, 125],
    ['maheev'],
    'Мой вариант редизайна сайта «Махеевъ». <a href="https://maheev.ru" target="_blank" rel="noopener">Посмотреть исходный сайт <svg aria-hidden="true" class="arrow" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 16 16 4M4 4h12v12"/></svg></a>',
  ],
  ['Написать в Telegram', [9, 100, 289, 125]],
  ['Связаться с Салаватом в Telegram', [299, 70, 247, 201]],
]
const d = document.querySelector('#case'),
  media = d.querySelector('.media')
function show([title, _, files, desc]) {
  d.querySelector('h2').textContent = title
  d.querySelector('p').innerHTML = desc
  media.innerHTML = files
    .map((f) =>
      f.startsWith('card')
        ? '<img alt="' + (isEnglish() ? 'Product listing' : 'Карточка товара') + '" src="media/' + f + '.webp">'
        : f === 'qr'
          ? '<img alt="Telegram @astony89" src="motion/qr.png">'
          : f.startsWith('pose')
            ? '<img alt="' + (isEnglish() ? 'Character pose' : 'Поза персонажа') + '" src="media/' + f.slice(4) + '.webp">'
            : f.startsWith('clip')
              ? '<video controls muted autoplay loop playsinline src="motion/' +
                f.slice(4) +
                '-960.mp4"></video>'
              : '<video controls autoplay muted loop playsinline src="media/' + f + '.mp4"></video>',
    )
    .join('')
  media.querySelectorAll('video').forEach(
    (v) =>
      (v.onvolumechange = () => {
        if (!v.muted)
          media.querySelectorAll('video').forEach((o) => {
            if (o !== v) o.muted = true
          })
      }),
  )
  media.querySelectorAll('video').forEach((v, i) => v.setAttribute('aria-label', title + ' · ' + (i + 1)))
  d.showModal()
  document.querySelectorAll('.film').forEach((v) => v.pause())
}
d.querySelector('button').onclick = () => d.close()
d.onclose = () => {
  media.replaceChildren()
  resumeFilms()
}
if (document.querySelector('#qr'))
  document.querySelector('#qr').onclick = () => show(['Telegram', null, ['qr'], '@astony89'])
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
const small = matchMedia('(max-width:720px)').matches

const one = (q) => document.querySelector(q),
  all = (q) => [...document.querySelectorAll(q)]
const menu = one('#menu')
function toggleMenu(on) {
  menu.setAttribute('aria-expanded', on)
  document.body.classList.toggle('open', on)
}
menu.onclick = () => toggleMenu(!document.body.classList.contains('open'))
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') toggleMenu(false)
})
all('header a').forEach((el) => (el.onclick = () => toggleMenu(false)))
const works = {
  band: [
    'Band & Rent',
    0,
    ['band'],
    'С 1980 по 2020 год можно пройти путь от заводского рабочего до политика. В экономике игры есть кредиты, биржа, перепродажа товаров и неожиданные события.',
  ],
  bet: [
    'The Last Bet',
    0,
    ['bet'],
    'Психологический хоррор о зависимости от ставок. Усталость, долги и семейные конфликты постепенно меняют восприятие главного героя.',
  ],
  playable: [
    'Рекламные игры',
    0,
    [],
    'Два игровых демо для браузера. <a href="https://fenixsdox.github.io/fenixsdox-playable-ads/#tank-rush">В Tank Rush</a> за 40 секунд нужно защитить базу. <a href="https://fenixsdox.github.io/fenixsdox-playable-ads/#silent-escape">В Silent Escape</a> у вас минута, чтобы провести отряд мимо ловушек. <br><br><a href="https://fenixsdox.github.io/fenixsdox-playable-ads/">Выбрать игру и сыграть <svg aria-hidden="true" class="arrow" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 16 16 4M4 4h12v12"/></svg></a>',
  ],
  video: data[1],
  cards: data[2],
  swap: data[3],
  motion: [
    'Анимация портфолио',
    0,
    ['clip01', 'clip02'],
    'Сначала появляется монограмма, затем карточки раскладываются в сетку. Два фрагмента из предыдущей версии моего портфолио.',
  ],
  character: [
    '3D-персонаж',
    0,
    ['posep3', 'posep2', 'posep1'],
    'Персонаж меняет позы в зависимости от проекта. Для веб-версии использую скелетную анимацию, мимику и отдельные предметы в руках. Blender и Three.js.',
  ],
  night: [
    'Ночная история',
    0,
    ['night'],
    'Сюжет начинается с одного правила. Свет и звук задают темп следующей сцены.',
  ],
  dinko: ['Дракон и счёты', 0, ['dinko'], 'Реакция героя связывает сцену со счётами и историческую вставку.'],
  quest: [
    'Колесо времени',
    0,
    ['quest'],
    'Зритель крутит воображаемое колесо и узнаёт, в каких условиях проведёт неделю.',
  ],
}
const englishWorks = {
  band: ['Band & Rent', 'Start on the factory floor in 1980 and work your way into politics by 2020. Take out loans, trade stocks, resell goods and deal with unexpected events along the way.'],
  bet: ['The Last Bet', 'A psychological horror game about gambling addiction. Exhaustion, debt and family conflict gradually distort the main character’s perception of reality.'],
  playable: ['Playable ads', 'Two playable browser demos. Defend your base for 40 seconds in <a href="https://fenixsdox.github.io/fenixsdox-playable-ads/#tank-rush">Tank Rush</a>. In <a href="https://fenixsdox.github.io/fenixsdox-playable-ads/#silent-escape">Silent Escape</a>, you have one minute to lead your crew past the traps.<br><br><a href="https://fenixsdox.github.io/fenixsdox-playable-ads/">Choose a game and play ↗</a>'],
  video: ['Video editing', 'Three short stories for a vertical feed. Compare how the editing rhythm changes from one story to the next.'],
  cards: ['Product listings', 'Product images for Ozon and Wildberries. I show each item in a home setting and highlight details that help shoppers make a decision.'],
  swap: ['Replacing objects in video', 'I replaced a Lada Granta with a Mercedes in the same shot. Compare how the cars move and how the light reflects off the bodywork.'],
  motion: ['Portfolio animation', 'The monogram appears first, then the project cards slide into a grid. Both clips come from an earlier version of my portfolio.'],
  character: ['3D character', 'The character changes poses as you explore different projects. I used Blender and Three.js to bring skeletal animation, facial expressions and handheld props to the web.'],
  night: ['A Night Story', 'The story opens with a single rule. Light and sound set the pace for the next scene.'],
  dinko: ['The Dragon and the Abacus', 'The dragon’s reaction connects the abacus scene to a moment in history.'],
  quest: ['The Wheel of Time', 'The viewer spins an imaginary wheel to discover the rules they’ll live by for a week.']
}
const isEnglish = () => document.documentElement.lang === 'en'
all('[data-show]').forEach(
  (el) =>
    (el.onclick = () => {
      const key = el.dataset.show
      const [title, description] = englishWorks[key]
      show(isEnglish() ? [title, 0, works[key][2], description] : works[key])
      if (el.id === 'playable')
        media.innerHTML =
          '<a href="https://fenixsdox.github.io/fenixsdox-playable-ads/#tank-rush"><img alt="' + (isEnglish() ? 'Play ' : 'Играть в ') + 'Tank Rush" src="work/Tank-Rush.webp"></a><a href="https://fenixsdox.github.io/fenixsdox-playable-ads/#silent-escape"><img alt="' + (isEnglish() ? 'Play ' : 'Играть в ') + 'Silent Escape" src="work/Silent-Escape.webp"></a>'
    }),
)
function filter(group) {
  all('[data-group]').forEach((el) => el.setAttribute('aria-pressed', el.dataset.group === group))
  all('[data-cat]').forEach(
    (el) => (el.hidden = group !== 'all' && !el.dataset.cat.split(' ').includes(group)),
  )
}
all('[data-group]').forEach((el) => (el.onclick = () => filter(el.dataset.group)))
all('.skills a[href^="#"]').forEach((el) => (el.onclick = () => filter('all')))
const seen = new Set()
function resumeFilms() {
  if (!d.open && !reduced) seen.forEach((v) => v.play().catch(() => {}))
}
const watch = new IntersectionObserver(
  (entries) => {
    for (const e of entries) {
      const el = e.target
      if (el.matches('video')) {
        if (e.isIntersecting) {
          if (el.dataset.clip && !el.src && !reduced)
            el.src = 'motion/' + el.dataset.clip + '-' + (small ? 960 : 1600) + '.mp4'
          seen.add(el)
          resumeFilms()
        } else {
          seen.delete(el)
          el.pause()
        }
      } else if (e.isIntersecting) {
        if (!reduced) el.classList.add('reveal')
        watch.unobserve(el)
      }
    }
  },
  { threshold: 0.08 },
)
all('.film,.project,.section>h2,.skills,.reels,.about>div').forEach((el) => watch.observe(el))
if (one('#actor')) initGuide()
function initGuide() {
  const host = document.querySelector('#actor'),
    fallback = host.querySelector('img')
  let active = -1,
    avatar,
    wanted = 'wave',
    timer,
    selected,
    flat = false
  function pose(name) {
    wanted = name
    host.dataset.pose = name
    if (avatar) avatar.pose(name)
    else fallback.src = name === 'wave' && !flat ? 'motion/hello.webp' : 'media/' + name + '.webp'
  }
  const inIntro = () => document.documentElement.classList.contains('loading-intro')
  window.addEventListener(
    'portfolio-ready',
    () => {
      if (!active && !hidden) greet()
    },
    { once: true },
  )
  function greet() {
    clearTimeout(timer)
    if (inIntro() || one('#language[open]')) return
    pose(reduced ? 'think' : 'wave')
    if (!reduced && (avatar || flat))
      timer = setTimeout(() => {
        if (active === 0) pose('think')
      }, 1500)
  }
  async function mount() {
    if (!window.WebGL2RenderingContext || !window.DecompressionStream) throw Error('3D unavailable')
    const lib = document.createElement('script')
    const ready = new Promise((res, rej) => {
      lib.onload = res
      lib.onerror = rej
    })
    lib.src = 'motion/viewer.js?v=3'
    document.head.append(lib)
    const [buf] = await Promise.all([
      fetch('motion/character.bin').then((res) => {
        if (!res.ok) throw Error('character')
        return new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
      }),
      ready,
    ])
    // Fetch and decompress in parallel. Keep GPU startup off the intro's playback path.
    if (inIntro()) {
      await new Promise((resolve) => window.addEventListener('portfolio-ready', resolve, { once: true }))
      await new Promise((resolve) => setTimeout(resolve, 300))
    }
    avatar = await window.createAvatar(host, reduced, buf)
    if (active === 0) greet()
    else pose(wanted)
  }
  const guide = one('#guide'),
    hero = one('#home'),
    portrait = one('.portrait')
  let hidden = false,
    started = false
  try {
    hidden = localStorage.getItem('guide') === 'off'
  } catch {}
  function visibility() {
    document.body.classList.toggle('off', hidden)
    guide.setAttribute('aria-pressed', !hidden)
    guide.title = isEnglish()
      ? (hidden ? 'Show character' : 'Hide character')
      : (hidden ? 'Показать персонажа' : 'Скрыть персонажа')
    guide.setAttribute('aria-label', guide.title)
    if (!hidden && started && !active) greet()
    if (!hidden && !started) {
      started = true
      requestAnimationFrame(() =>
        mount().catch(() => {
          flat = true
          if (active === 0) greet()
        }),
      )
    }
  }
  window.addEventListener('portfolio-language', () => {
    move()
    visibility()
  })
  guide.onclick = () => {
    hidden = !hidden
    try {
      localStorage.setItem('guide', hidden ? 'off' : 'on')
    } catch {}
    visibility()
  }
  const sections = all('main>section')
  const header = one('header')
  function move() {
    let idx = 0
    // Keep the guide in the orbit while the portrait is on screen, even on tall viewports.
    const top = header.getBoundingClientRect().bottom
    const box = portrait.getBoundingClientRect()
    if (box.top + box.height * 0.64 <= top) {
      idx = 1
      const line = top + Math.min(300, (innerHeight - top) * 0.36)
      sections.forEach((s, i) => {
        if (i > 1 && s.getBoundingClientRect().top <= line) idx = i
      })
      if (scrollY + innerHeight >= document.documentElement.scrollHeight - 3) idx = sections.length - 1
    }
    if (active === idx) return
    active = idx
    const id = sections[idx].id
    clearTimeout(timer)
    all('nav a').forEach((a) => a.classList.toggle('on', a.hash === '#' + id))
    if (!idx) {
      hero.append(guide)
      portrait.append(host)
      host.classList.remove('dock')
      greet()
    } else {
      if (!host.classList.contains('dock')) {
        document.body.append(host, guide)
        host.classList.add('dock')
      }
      pose({ results: 'p2', works: 'p1', skills: 'p4', about: 'think', lab: 'p3', contact: 'bye' }[id])
    }
    guide.classList.toggle('pinned', !!idx)
  }
  move()
  visibility()
  addEventListener('scroll', move, { passive: true })
  addEventListener('resize', move)
  addEventListener('pageshow', move)
  new ResizeObserver(move).observe(hero)
  all('[data-pose]:not(#actor)').forEach((el) => {
    for (const ev of ['pointerenter', 'focus', 'pointerdown'])
      el.addEventListener(ev, () => {
        if (active > 0 && !hidden && wanted !== el.dataset.pose) pose(el.dataset.pose)
      })
  })
  const sky = one('#sky'),
    c = sky.getContext('2d')
  sky.width = sky.height = 1350
  let seed = 3617
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  function point(x, y, r, alpha, star) {
    c.fillStyle = 'rgba(216,196,255,' + alpha + ')'
    c.beginPath()
    c.arc(x, y, r, 0, Math.PI * 2)
    c.fill()
    if (star) {
      c.save()
      c.translate(x, y)
      c.shadowColor = '#9b65ff'
      c.shadowBlur = 15
      for (let j = 0; j < 4; j++) {
        c.beginPath()
        c.moveTo(-2, 0)
        c.lineTo(0, 10 * r)
        c.lineTo(2, 0)
        c.fill()
        c.rotate(Math.PI / 2)
      }
      c.restore()
    }
  }
  for (let j = 0; j < 800; j++) {
    let x = rand() * 1350,
      y = rand() * 1350
    point(x, y, rand() * 1.7, rand() * 0.83 * Math.max(0, 1 - Math.hypot(x - 675, y - 675) / 676), false)
  }
  for (let j = 0; j < 2500; j++) {
    const t = rand() * Math.PI * 2,
      x = 421 * Math.cos(t),
      y = 180 * Math.sin(t) + (rand() - 0.5) * Math.pow(rand(), 3) * 80
    point(675 + x * 0.899 + y * 0.438, 675 - x * 0.438 + y * 0.899, rand() * 1.3, rand() * 0.7, false)
  }
  for (const [x, y, r] of [
    [342, 734, 1.4],
    [760, 255, 1.6],
    [1050, 825, 1.8],
    [545, 418, 1.1],
    [885, 975, 1.3],
    [378, 923, 2.1],
  ])
    point(x, y, r, 0.95, true)
}
const slider = one('.compare input')
if (slider) slider.oninput = () => slider.parentElement.style.setProperty('--part', slider.value + '%')
document.addEventListener(
  'play',
  (e) => {
    if (e.target.matches('video[controls]') && !d.open)
      all('article video').forEach((v) => {
        if (v !== e.target) v.pause()
      })
  },
  true,
)
