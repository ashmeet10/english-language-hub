export const main = document.querySelector('main')

export function art(name, className = '') {
  return `<svg class="${className}" aria-hidden="true"><use href="assets/art.svg#${name}"/></svg>`
}

export function show(page, markup) {
  document.documentElement.dataset.page = page
  document.querySelector('#jokes').hidden = page !== 'home'
  document.querySelector('#home').hidden = page === 'home'
  main.onkeydown = null
  main.innerHTML = markup
  main.focus({ preventScroll: true })
  window.scrollTo(0, 0)
}
