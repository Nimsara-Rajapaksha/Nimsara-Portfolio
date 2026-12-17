FinTrack.app = (() => {
  'use strict'
  const { recordId, receipt, linkLoan } = FinTrack.finance
  const { prepareAccounts } = FinTrack.finance
  const { drawWeek } = FinTrack.charts
  const { nav, routes } = FinTrack.nav
  const { icon } = FinTrack.icons
  const { dashboard } = FinTrack.dashboard
  const { ledger, transactionList } = FinTrack.ledger
  const { settings } = FinTrack.settings
  const { readLedger, commit, storageKey } = FinTrack.storage
  const { sample } = FinTrack.demo
  const { derive } = FinTrack.pin
  const { download, csv } = FinTrack.exports
  const { fields, button, labels, esc, add } = FinTrack.helpers
  const { state, save } = FinTrack.state
  const { today, parseMoney, setCurrency, advance, paid, asDate } =
    FinTrack.finance
  const { amounts, forms, validate, backup, validDate } = FinTrack.validate

  const $ = (s) => document.querySelector(s)
  let db,
    meta,
    route,
    locked = false,
    idle,
    busy = false,
    personal
  function notice(message) {
    $('#warnings').textContent = message
  }
  function preferences() {
    document.documentElement.dataset.theme = state.theme
    document.body.classList.toggle('compact', state.collapsed)
    $('#collapse').ariaLabel =
      (state.collapsed ? 'Expand' : 'Collapse') + ' sidebar'
    $('#theme').innerHTML = icon(state.theme === 'dark' ? 'Sun' : 'Moon')
    $('#theme').ariaLabel =
      'Switch to ' + (state.theme === 'dark' ? 'light' : 'dark') + ' mode'
    $('#theme').title = $('#theme').ariaLabel
  }
  function render() {
    if (locked) return lock()
    route = routes.includes(location.hash.slice(1))
      ? location.hash.slice(1)
      : 'Dashboard'
    document.title = route + ' · FinTrack'
    const scroll = $('aside nav')?.scrollTop || 0
    $('#shell').innerHTML = nav(route)
    $('aside nav').scrollTop = scroll
    const monthly = [
      'Dashboard',
      'Analytics',
      'Calendar',
      'Insights',
      'Reports',
      'Budgets',
    ].includes(route)
    const controls = monthly
      ? `<input id="month" aria-label="Selected month" type="month" min="1900-01" max="2199-12" value="${state.month}">`
      : ''
    const intro = state.demo
      ? 'Fictional demo data · LKR'
      : (isSecureContext
          ? 'Local ledger · '
          : 'HTTP preview · Use demo data only · ') + meta.currency
    let content
    try {
      content =
        route === 'Settings'
          ? state.demo
            ? '<section>Exit the demo to manage personal settings.</section>'
            : settings(db, meta)
          : (ledger(db, route.toLowerCase()) ?? dashboard(db, route))
    } catch (error) {
      content = '<section role="alert">' + esc(error.message) + '</section>'
    }
    $('#page').innerHTML =
      `${state.demo ? '<div class="demo">Temporary demo · Changes are discarded on exit.' + button('exit', 'Exit demo') + '</div>' : ''}
 <header><div><h1>${route}</h1><small>${intro}</small></div><div id="controls">${controls}</div>${route === 'Dashboard' && db.accounts.length ? add('transactions', '+ Transaction') : ''}<button id="theme" data-action="theme"></button></header><div id="view">${content}</div>`
    preferences()
    drawWeek(db, state.month, state.account)
    $('#collapse').onclick = () => {
      save('collapsed', !state.collapsed)
      preferences()
    }
    $('#more').onclick = () => $('dialog').showModal()
    $('dialog nav').onclick = (e) => {
      if (e.target.closest('a')) $('dialog').close()
    }
    if ($('#filters')) {
      $('#filters').onsubmit = (e) => e.preventDefault()
      $('#filters').oninput = () => {
        state.filters = Object.fromEntries(new FormData($('#filters')))
        $('#results').innerHTML = transactionList(db)
      }
    }
  }
  function reset() {
    Object.assign(state, {
      account: '',
      day: '',
      filters: {},
      month: today().slice(0, 7),
    })
  }
  async function persist(next, settings = meta) {
    if (state.demo) validate(next)
    else {
      meta = await commit(next, settings)
    }
    db = next
    setCurrency(meta.currency)
    if (!db.accounts.some((a) => a.id === state.account)) state.account = ''
  }
  function modal(title, html, action, submit, extra = '') {
    $('#editor')?.remove()
    const dialog = document.createElement('dialog')
    dialog.id = 'editor'
    dialog.setAttribute('aria-labelledby', 'dialogTitle')
    dialog.innerHTML = `<form><div class="editor-head"><h2 id="dialogTitle">${esc(title)}</h2><button type="button" data-action="cancel" aria-label="Cancel and close">${icon('Close')}</button></div>${html}<div role="alert" class="bad"></div><div class="actions">${extra}${button('cancel', 'Cancel')}<button class="primary">${action}</button></div></form>`
    document.body.append(dialog)
    dialog.onclose = () => dialog.remove()
    dialog.querySelector('form').onsubmit = async (e) => {
      e.preventDefault()
      if (busy) return
      busy = true
      try {
        await submit(new FormData(e.target))
        dialog.close()
        render()
      } catch (error) {
        dialog.querySelector('[role=alert]').textContent = error.message
      } finally {
        busy = false
      }
    }
    dialog.showModal()
  }
  function editor(t, id, defaults = {}) {
    const old = db[t].find((r) => r.id === id)
    if (t === 'debts' && id && receipt(db, id))
      return editor('transactions', receipt(db, id).id)
    const loan =
      old?.type === 'Borrowed money'
        ? db.debts.find((d) => d.id === old.debtId)
        : null
    if (t === 'accounts' && !old) return
    modal(
      t === 'accounts'
        ? 'Edit ' + old.name + ' balance'
        : (old ? 'Edit ' : 'Add ') + labels[t],
      fields(db, t, old || defaults),
      'Save',
      async (data) => {
        const record = { id: id || recordId() }
        for (const k of Object.keys(forms[t])) {
          if (t === 'accounts' && ['name', 'kind'].includes(k)) {
            record[k] = old[k]
            continue
          }
          const v = data.get(k) ?? ''
          record[k] =
            k === 'tagIds'
              ? data.getAll(k)
              : amounts.includes(k)
                ? parseMoney(v)
                : v.trim()
        }
        if (t === 'recurring')
          record.anchor =
            old?.nextDate === record.nextDate
              ? old.anchor
              : asDate(record.nextDate).getDate()
        const next = structuredClone(db)
        if (data.has('newCategory')) {
          const category = {
            id: recordId(),
            name: data.get('newCategory').trim(),
            parentId: '',
          }
          next.categories.push(category)
          record.categoryId = category.id
        }
        if (t === 'transactions')
          linkLoan(next, record, old, data.get('loanDue'))
        if (old) next[t][db[t].indexOf(old)] = record
        else next[t].push(record)
        await persist(next)
        if (record.month) state.month = record.month
        if (t === 'transactions') {
          state.month = record.date.slice(0, 7)
          state.day = record.date
          state.filters = {}
        }
      },
      old && t !== 'accounts' ? button('delete', 'Delete', 'bad', id, t) : '',
    )
    if (t === 'transactions') {
      const form = $('#editor form')
      const type = form.elements.type
      type
        .closest('label')
        .insertAdjacentHTML(
          'afterend',
          `<div class="loan-fields"><small>Use the description as the loan name, e.g. “Sam – December”. Saving credits your account and creates a debt. Leave the category blank to use Loans &amp; debts.</small><label>Due date<input type="date" required name="loanDue" value="${loan?.due || ''}"></label></div>`,
        )
      const update = () => {
        const borrowing = type.value === 'Borrowed money'
        form.elements.loanDue.disabled = !borrowing
        form.querySelector('.loan-fields').hidden = !borrowing
        const repayment = form.elements.debtId
        if (repayment) {
          repayment.disabled = type.value !== 'Expense'
          repayment.closest('label').hidden = repayment.disabled
          if (loan) repayment.value = ''
        }
      }
      type.onchange = update
      update()
    }
  }
  function lock() {
    locked = true
    clearTimeout(idle)
    document.querySelectorAll('dialog').forEach((d) => d.remove())
    $('#shell').innerHTML = ''
    $('#page').innerHTML =
      '<section class="empty"><h1>FinTrack is locked</h1>' +
      button('unlock', 'Unlock', 'primary') +
      '</section>'
    notice('')
  }
  function timer() {
    clearTimeout(idle)
    if (!locked && (personal?.meta || meta)?.pin)
      idle = setTimeout(lock, 300000)
  }
  function pinForm(action) {
    const adding = action === 'enable'
    const input = (k) =>
      `<label>${k}<input name="${k}" required type="password" autocomplete="off" inputmode="numeric" pattern="[0-9]{6,12}"></label>`
    modal(
      adding
        ? 'Set a PIN'
        : action === 'disable'
          ? 'Disable PIN'
          : 'Unlock FinTrack',
      '<p>Enter 6–12 digits.</p>' +
        input('PIN') +
        (adding ? input('Repeat PIN') : ''),
      'Confirm',
      async (data) => {
        const current = (personal?.meta || meta).pin
        const pin = await derive(data.get('PIN'), current?.salt)
        if (adding && data.get('PIN') !== data.get('Repeat PIN'))
          throw Error('PINs do not match.')
        if (!adding && current?.hash !== pin.hash) throw Error('Incorrect PIN.')
        if (action === 'unlock') locked = false
        else await persist(db, { ...meta, pin: adding ? pin : null })
        timer()
      },
    )
  }
  async function action({ action: a, id, table: t }) {
    if (locked && !['unlock', 'cancel'].includes(a)) return
    switch (a) {
      case 'edit':
        return editor(t, id)
      case 'cancel':
        return $('#editor').close()
      case 'newCategory': {
        const select = $('#editor [name=categoryId]'),
          input = $('#editor [name=newCategory]')
        input.disabled = !input.disabled
        input.hidden = input.disabled
        select.hidden = select.disabled = !input.disabled
        $('#editor [data-action=newCategory]').textContent = input.disabled
          ? '+ Add category'
          : 'Use existing category'
        ;(input.disabled ? select : input).focus()
        return
      }
      case 'delete':
        if (t === 'accounts') return
        return modal(
          'Delete ' + labels[t] + '?',
          t === 'transactions' &&
            db.transactions.some(
              (r) => r.id === id && r.type === 'Borrowed money',
            )
            ? '<p>This removes the receipt and its debt. Remove linked repayments first.</p>'
            : '<p>This removes the record permanently.</p>',
          'Delete',
          () => {
            const next = structuredClone(db)
            const old = next[t].find((r) => r.id === id)
            if (t === 'transactions') linkLoan(next, null, old)
            next[t] = next[t].filter((r) => r.id !== id)
            return persist(next)
          },
        )
      case 'onDate':
        return editor('transactions', '', { date: id })
      case 'day':
        state.day = id
        break
      case 'repay': {
        const d = db.debts.find((r) => r.id === id)
        return editor('transactions', '', {
          name: ('Repayment · ' + d.name).slice(0, 100),
          categoryId: receipt(db, id)?.categoryId || '',
          debtId: id,
          type: 'Expense',
          amount: d.amount - paid(db, id),
        })
      }
      case 'post': {
        const r = db.recurring.find((x) => x.id === id)
        if (!r || r.nextDate > today()) return
        return modal(
          'Record due entry?',
          `<p>${esc(r.name)} will be recorded once. The next date will advance.</p>`,
          'Record',
          async () => {
            const next = structuredClone(db)
            const schedule = next.recurring.find((x) => x.id === id)
            const { frequency, anchor, nextDate, kind, ...entry } = schedule
            next.transactions.push({
              ...entry,
              date: nextDate,
              id: recordId(),
              debtId: '',
            })
            schedule.nextDate = advance(nextDate, frequency, anchor)
            await persist(next)
          },
        )
      }
      case 'clear':
        state.filters = {}
        break
      case 'theme':
        save('theme', state.theme === 'dark' ? 'light' : 'dark')
        preferences()
        if (!['Settings', 'Analytics'].includes(route)) return
        break
      case 'print':
        return window.print()
      case 'csv':
        return download(
          'FinTrack-' + state.month + '.csv',
          'text/csv',
          csv(db, state.month, meta.currency),
        )
      case 'backup':
        return download(
          'FinTrack-' + today() + '.json',
          'application/json',
          JSON.stringify(
            { format: 'fintrack-2', currency: meta.currency, data: db },
            null,
            2,
          ),
        )
      case 'lock':
        return lock()
      case 'enable':
      case 'disable':
      case 'unlock':
        return pinForm(a)
      case 'demo':
        personal = { db, meta }
        state.demo = true
        db = sample()
        meta = { currency: 'LKR' }
        setCurrency('LKR')
        reset()
        location.hash = 'Dashboard'
        break
      case 'exit':
        location.assign('../index.html#projects')
        return
    }
    render()
  }
  document.addEventListener('click', (e) => {
    const control = e.target.closest('[data-action]')
    if (control && !busy) {
      notice('')
      action(control.dataset).catch((error) => notice(error.message))
    }
  })
  document.addEventListener('change', async (e) => {
    const { id, value, files } = e.target
    try {
      if (id === 'month' && validDate(value + '-01')) {
        state.month = value
        state.day = ''
      } else if (id === 'range') state.range = Number(value)
      else if (id === 'account') state.account = value
      else if (id === 'currency')
        await persist(db, { ...meta, currency: value })
      else if (id === 'restore' && files?.length) {
        const file = files[0]
        e.target.value = ''

        const result = backup(JSON.parse(await file.text()))
        prepareAccounts(result.data)
        return modal(
          'Replace personal records?',
          `<p>This replaces every record with ${result.data.accounts.length} accounts and ${result.data.transactions.length} transactions in ${result.currency}. Download your current backup first. This cannot be undone.</p>`,
          'Replace all',
          async () => {
            await persist(result.data, { ...meta, currency: result.currency })
            reset()
          },
        )
      } else return
      render()
      document.getElementById(id)?.focus()
    } catch (error) {
      notice(error.message)
      render()
    }
  })
  async function start() {
    await action({action:'demo'})
    window.onhashchange = () => {
      $('#editor')?.remove()
      render()
      $('#content').focus()
      window.scrollTo(0, 0)
    }
    for (const event of ['keydown', 'pointerdown', 'scroll'])
      document.addEventListener(event, timer, { passive: true })
  }
  start().catch((error) => {
    $('#page').textContent =
      'Could not open FinTrack. ' +
      error.message +
      ' Check local storage access and reload.'
  })
  return {}
})()
