import { art, main, show } from './screen.js'

// One shuffled deck per activity for the life of the page, even across visits home.
const runs = new Map()

function newRun(activity) {
  const deck = [...activity.challenges]
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const swap = deck[i]
    deck[i] = deck[j]
    deck[j] = swap
  }
  return { deck, index: 0, response: {} }
}

export function progress(activity) {
  const run = runs.get(activity)
  if (!run) return 'Start'
  return run.index === run.deck.length ? 'Finished' : 'Resume'
}

export function play(activity, back) {
  if (!runs.has(activity)) runs.set(activity, newRun(activity))
  const run = runs.get(activity)
  const challenge = run.deck[run.index]
  if (!challenge) {
    show('finish', `
      <section class="panel finish">
        ${art('star', 'illustration')}
        <h1>All explored!</h1>
        <p>You’ve finished all ${run.deck.length} challenges in ${activity.title}. There are no more in this run.</p>
        <div class="actions">
          <button class="primary">Back to activities</button>
          <button class="secondary">Start a new run</button>
        </div>
      </section>`)
    main.querySelector('.primary').onclick = back
    main.querySelector('.secondary').onclick = () => {
      runs.delete(activity)
      play(activity, back)
    }
    return
  }

  show('play', `
    <section class="panel player">
      <div class="panel-nav">
        <button class="back">${art('arrow')} Activities</button>
        <span class="kicker">Challenge ${run.index + 1} of ${run.deck.length}</span>
      </div>
      <h1>${activity.title}</h1>
      ${challenge.art ? art(challenge.art, 'illustration') : ''}
      <p id="instruction">${challenge.instruction}</p>
      <p class="prompt" id="prompt">${challenge.prompt}</p>
      <div id="response"></div>
      <div class="feedback" role="status"></div>
      <div class="actions">
        <button class="primary next" hidden>
          ${run.index + 1 === run.deck.length ? 'Finish' : 'Next challenge'} ${art('arrow')}
        </button>
      </div>
      <div class="navi-row">
        <button class="navi" aria-label="Navi: show a clue" aria-controls="help" aria-expanded="false">
          <img src="assets/navi.svg" alt="">
        </button>
        <span class="navi-note">Tap Navi for a clue</span>
        <aside class="help" id="help" aria-label="Navi’s clue" hidden>
          <button class="close" aria-label="Close clue">×</button>
          <p>${challenge.hint}</p>
          <button class="more" aria-expanded="false" aria-controls="example">Still stuck?</button>
          <p id="example" hidden>${challenge.example}</p>
        </aside>
      </div>
    </section>`)
  main.querySelector('.back').onclick = back
  const next = main.querySelector('.next')
  next.onclick = () => {
    run.index++
    run.response = {}
    play(activity, back)
  }
  const response = main.querySelector('#response')
  switch (challenge.type) {
    case 'choice': choices(challenge, run.response, response, next); break
    case 'writing': writing(challenge, run.response, response, next); break
    default: throw new Error(`Unknown response type: ${challenge.type}`)
  }
  companion()
}

function companion() {
  const navi = main.querySelector('.navi')
  const help = main.querySelector('.help')
  const close = help.querySelector('.close')
  const more = help.querySelector('.more')
  const example = help.querySelector('#example')
  function toggle(open) {
    help.hidden = !open
    main.querySelector('.navi-note').hidden = open
    navi.setAttribute('aria-expanded', String(open))
    navi.setAttribute('aria-label', open ? 'Navi: hide clue' : 'Navi: show a clue')
    if (open) {
      help.scrollIntoView({ block: 'nearest' })
    } else {
      navi.focus()
    }
  }
  navi.onclick = () => toggle(help.hidden)
  close.onclick = () => toggle(false)
  main.onkeydown = event => {
    if (event.key === 'Escape' && !help.hidden) toggle(false)
  }
  more.onclick = () => {
    example.hidden = !example.hidden
    more.setAttribute('aria-expanded', String(!example.hidden))
    more.textContent = example.hidden ? 'Still stuck?' : 'Hide example'
    if (!example.hidden) example.scrollIntoView({ block: 'nearest' })
  }
  const showExample = main.querySelector('.show-example')
  if (showExample) showExample.onclick = () => {
    toggle(true)
    if (example.hidden) more.click()
    more.focus({ preventScroll: true })
  }
}

function choices(challenge, state, response, next) {
  const feedback = main.querySelector('.feedback')
  response.innerHTML = `
    <div class="choices" role="group" aria-labelledby="prompt">
      ${challenge.options.map(option => `
        <button class="choice ${option.length === 1 ? 'mark' : ''}" aria-pressed="false">${option}</button>
      `).join('')}
    </div>`
  const buttons = response.querySelectorAll('button')
  function check(option) {
    state.answer = option
    const correct = option === challenge.answer
    buttons.forEach((button, i) => {
      button.setAttribute('aria-pressed', String(challenge.options[i] === option))
      button.disabled = correct
    })
    feedback.className = `feedback ${correct ? 'success' : 'retry'}`
    feedback.innerHTML = correct
      ? `<strong>That’s right!</strong> ${challenge.success}`
      : `<strong>Try again.</strong> ${challenge.retry}`
    next.hidden = !correct
    if (correct) next.focus({ preventScroll: true })
    const target = correct ? next : feedback
    target.scrollIntoView({ block: 'nearest' })
  }
  buttons.forEach((button, i) => {
    const label = challenge.labels?.[challenge.options[i]]
    if (label) button.setAttribute('aria-label', label)
    button.onclick = () => check(challenge.options[i])
  })
  if (state.answer !== undefined) check(state.answer)
}

function writing(challenge, state, response, next) {
  response.innerHTML = `
    <textarea aria-labelledby="prompt" aria-describedby="instruction" rows="3"
      placeholder="My sentence…" autocomplete="off" required></textarea>
    <div class="actions"><button class="primary reflect">Read it back</button></div>
    <div class="review" hidden tabindex="-1">
      <strong>${challenge.feedback}</strong>
      ${challenge.checklist.map(item => `<label><input type="checkbox">${item}</label>`).join('')}
      <button class="secondary revise">Keep writing</button>
      <button class="show-example">Show an example</button>
    </div>`
  const draft = response.querySelector('textarea')
  const review = response.querySelector('.review')
  const reflect = response.querySelector('.reflect')
  draft.value = state.draft ?? ''
  state.checked ??= []
  review.querySelectorAll('input').forEach((box, i) => {
    box.checked = Boolean(state.checked[i])
    box.onchange = () => { state.checked[i] = box.checked }
  })
  function update() {
    draft.setCustomValidity(draft.value.trim() ? '' : 'Write something first, then read it back.')
    reflect.hidden = Boolean(state.reviewing)
    review.hidden = !state.reviewing
    next.hidden = !state.reviewing || !draft.value.trim()
  }
  draft.oninput = () => {
    state.draft = draft.value
    update()
  }
  reflect.onclick = () => {
    if (!draft.reportValidity()) return
    state.reviewing = true
    update()
    review.focus({ preventScroll: true })
    review.scrollIntoView({ block: 'nearest' })
  }
  response.querySelector('.revise').onclick = () => {
    state.reviewing = false
    update()
    draft.focus()
  }
  update()
}
