import { trails } from './content/trails.js'
import { play, progress } from './player.js'
import { art, main, show } from './screen.js'

// Inline the two local illustrations so CSS can animate their individual parts.
// The original images stay in place if the artwork cannot be loaded.
async function illustration(path) {
  const response = await fetch(path)
  if (!response.ok) throw new Error(`Cannot load ${path}: ${response.status}`)
  const svg = new DOMParser().parseFromString(await response.text(), 'image/svg+xml').documentElement
  if (svg.localName !== 'svg') throw new Error(`Invalid illustration: ${path}`)
  svg.setAttribute('aria-hidden', 'true')
  return svg
}

const landscape = document.querySelector('.landscape')
illustration('assets/wordwood.svg').then(svg => landscape.replaceChildren(svg)).catch(console.error)
const navi = illustration('assets/navi.svg')

function setSky() {
  const hour = new Date().getHours()
  document.documentElement.dataset.time = hour < 6 || hour >= 20 ? 'night'
    : hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening'
}

function home() {
  show('home', document.querySelector('#welcome').innerHTML)
  main.querySelector('.choose').onclick = chooseTrail
  const greeting = main.querySelector('.greeting')
  navi.then(svg => greeting.querySelector('img').replaceWith(svg)).catch(console.error)
  const messages = ['Ahoy, friend!', 'Spot a boat?', 'All aboard!', 'Hi, I’m Navi!']
  let message = 0
  greeting.onclick = () => {
    greeting.querySelector('span').textContent = messages[message]
    message = (message + 1) % messages.length
    for (const wave of greeting.querySelector('.wave')?.getAnimations() ?? []) {
      if (wave.playState === 'running') wave.currentTime = 0
    }
  }
  const motion = main.querySelector('#motion')
  function labelMotion() {
    const paused = document.documentElement.hasAttribute('data-paused')
    motion.title = paused ? 'Play animation' : 'Pause animation'
    motion.setAttribute('aria-label', motion.title)
  }
  labelMotion()
  motion.onclick = () => {
    document.documentElement.toggleAttribute('data-paused')
    labelMotion()
  }
}

function chooseTrail() {
  show('trails', `
    <section class="panel trails">
      <h1>Choose a trail</h1>
      ${trails.map(trail => `
        <button class="trail">
          <span class="postcard" style="background-image:url('${trail.image}')"></span>
          <span class="card-title">${trail.title}</span>
          <span>${trail.mission} ${art('arrow')}</span>
        </button>`).join('')}
    </section>`)
  main.querySelectorAll('.trail').forEach((button, i) => {
    button.onclick = () => chooseActivity(trails[i])
  })
}

function chooseActivity(trail) {
  show('activities', `
    <section class="panel activities">
      <div class="panel-nav">
        <button class="back">${art('arrow')} Trails</button>
        <span class="kicker">${trail.title}</span>
      </div>
      <h1>${trail.mission}</h1>
      <p>${trail.intro}</p>
      <div class="tiles">
        ${trail.activities.map(activity => `
          <button class="tile" aria-expanded="false" aria-controls="preview">
            <span class="tile-art">${art(activity.art)}</span>
            <span class="card-title">${activity.title}</span>
            <span>${activity.summary}</span>
          </button>`).join('')}
      </div>
      <div class="preview" id="preview" aria-live="polite">
        <p>Pick an activity for a sneak peek.</p>
        <button class="primary" hidden></button>
      </div>
    </section>`)
  main.querySelector('.back').onclick = chooseTrail
  const tiles = main.querySelectorAll('.tile')
  const preview = main.querySelector('#preview')
  const start = preview.querySelector('button')
  tiles.forEach((tile, i) => {
    const activity = trail.activities[i]
    function reveal() {
      if (tile.getAttribute('aria-expanded') === 'true') return
      for (const other of tiles) other.setAttribute('aria-expanded', String(other === tile))
      const state = progress(activity)
      preview.querySelector('p').textContent = state === 'Finished'
        ? 'You’ve explored every challenge in this activity.' : activity.preview
      start.hidden = false
      start.innerHTML = `${state === 'Finished' ? 'See finish' : state} ${art('arrow')}`
      start.setAttribute('aria-label', `${start.textContent} ${activity.title}`)
      start.onclick = () => play(activity, () => chooseActivity(trail))
    }
    tile.onfocus = reveal
    tile.onpointerenter = event => {
      if (event.pointerType === 'mouse') reveal()
    }
    tile.onclick = () => {
      reveal()
      start.focus({ preventScroll: true })
      start.scrollIntoView({ block: 'nearest' })
    }
  })
}

const jokes = [
  ['Why did the book go to the doctor?', 'It had a pain in its spine!'],
  ['What do you call a dinosaur with a big vocabulary?', 'A thesaurus!'],
  ['Which letter is always wet?', 'The C!'],
  ['Why did the full stop sit down?', 'It had reached the end of its sentence!'],
  ['What has lots of words but never speaks?', 'A dictionary!'],
]
let joke = 0
const dialog = document.querySelector('dialog')
const more = dialog.querySelector('#more')
const punchline = dialog.querySelector('#punchline')
function tellJoke() {
  dialog.querySelector('h2').textContent = jokes[joke][0]
  punchline.textContent = ''
  more.textContent = 'Tell me!'
  more.onclick = () => {
    punchline.textContent = jokes[joke][1]
    joke = (joke + 1) % jokes.length
    more.textContent = 'Another joke'
    more.onclick = tellJoke
  }
}
document.querySelector('#jokes').onclick = () => {
  tellJoke()
  dialog.showModal()
}
document.querySelector('#home').onclick = home
setSky()
setInterval(setSky, 60_000)
document.addEventListener('visibilitychange', setSky)
home()
