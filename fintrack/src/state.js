FinTrack.state = (() => {
  'use strict'
  const { today } = FinTrack.finance
  function read(key) {
    try {
      return localStorage.getItem('fintrack.local.' + key)
    } catch {
      return null
    }
  }
  const state = {
    theme: read('theme') === 'dark' ? 'dark' : 'light',
    collapsed: read('collapsed') === 'true',
    month: today().slice(0, 7),
    range: 6,
    account: '',
    day: '',
    filters: {},
    demo: false,
  }
  function save(key, value) {
    state[key] = value
    try {
      localStorage.setItem('fintrack.local.' + key, value)
    } catch {
      document.querySelector('#warnings').textContent =
        'Preferences apply only to this tab.'
    }
  }

  return { state, save }
})()
