FinTrack.nav = (() => {
  'use strict'
  const { icon } = FinTrack.icons
  const groups = {
    Workspace: [
      'Dashboard',
      'Transactions',
      'Accounts',
      'Transfers',
      'Categories',
      'Calendar',
    ],
    Planning: ['Budgets', 'Goals', 'Recurring', 'Debts'],
    Analysis: ['Analytics', 'Insights', 'Forecast', 'Reports'],
    Preferences: ['Settings'],
  }
  const routes = Object.values(groups).flat()
  function link(name, current) {
    return `<a href="#${name}" title="${name}" aria-label="${name}" ${current === name ? 'aria-current="page"' : ''}>${icon(name)}<span>${name}</span></a>`
  }
  function nav(current) {
    const list = Object.entries(groups)
      .map(
        ([title, names]) =>
          `<div class="group">${title}</div>${names.map((n) => link(n, current)).join('')}`,
      )
      .join('')
    return `<aside><div class="brand"><svg width="33" height="33" viewBox="0 0 32 32" aria-hidden="true"><path fill="#00b981" d="M2 3H32L26 11H2zM2 14H23L17 22H10L2 31z"/></svg><span>FinTrack</span></div>
  <nav aria-label="Main">${list}</nav><button id="collapse">${icon('Panel')}<span>Collapse sidebar</span></button></aside>
  <nav class="mobile" aria-label="Quick access">${['Dashboard', 'Transactions', 'Budgets', 'Analytics'].map((n) => link(n, current)).join('')}<button id="more">${icon('More')}More</button></nav>
  <dialog aria-label="All destinations"><form method="dialog"><strong>Navigation</strong><button aria-label="Close menu">${icon('Close')}</button></form><nav>${list}</nav></dialog>`
  }

  return { routes, nav }
})()
