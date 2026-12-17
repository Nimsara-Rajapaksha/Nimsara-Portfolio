FinTrack.settings = (() => {
  'use strict'
  const { currencies } = FinTrack.finance
  const { button, options } = FinTrack.helpers
  const { state } = FinTrack.state
  function settings(db, meta) {
    const fixed =
      db.accounts.some((a) => a.opening !== 0) ||
      [
        'transactions',
        'transfers',
        'recurring',
        'budgets',
        'goals',
        'debts',
      ].some((t) => db[t].length)
    return `<section><h2>Preferences</h2><p>English · DD/MM/YYYY · ${state.theme} mode</p><div class="actions">${button('theme', 'Switch theme')}<label>Currency<select id="currency" ${fixed ? 'disabled' : ''}>${options(
      currencies.map((id) => ({ id, name: id })),
      meta.currency,
    )}</select></label></div>
 <p>${fixed ? 'Currency is fixed while monetary records exist.' : 'Choose one currency for this ledger before adding amounts.'} Date inputs follow your browser locale.</p></section>
 <section><h2>Local data</h2><p>Your financial records are saved in localStorage on this browser. Export backups regularly, especially before changing browsers or addresses. Clearing site data deletes them. Keep your unencrypted JSON backups private.</p>
 <div class="actions">${button('backup', 'Download backup', 'primary')}<label>Restore JSON<input type="file" id="restore" accept=".json,application/json"></label></div></section>
 <section><h2>PIN lock</h2><p>Locks on reload, on demand and after five idle minutes. This hides the interface only. It does not encrypt records. There is no PIN recovery.</p>
 <div class="actions">${!isSecureContext ? 'PIN setup requires HTTPS or localhost.' : meta.pin ? button('lock', 'Lock now', 'primary') + button('disable', 'Disable PIN') : button('enable', 'Enable PIN')}</div></section>
 <section><h2>Explore FinTrack</h2><p>Try a separate, temporary ledger with fictional LKR data.</p>${button('demo', 'Explore demo')}</section>`
  }

  return { settings }
})()
