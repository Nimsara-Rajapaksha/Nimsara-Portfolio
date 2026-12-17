FinTrack.helpers = (() => {
  'use strict'
  const { standardAccounts } = FinTrack.finance
  const { name, money, display, today, decimal, paid, spent } = FinTrack.finance
  const { forms, dates, amounts, refs } = FinTrack.validate
  const { state } = FinTrack.state
  const { icon } = FinTrack.icons
  const esc = (v) =>
    String(v ?? '').replace(
      /[&<>"']/g,
      (c) =>
        ({
          '&': '&amp;',
          '<': '&lt;',
          '>': '&gt;',
          '"': '&quot;',
          "'": '&#39;',
        })[c],
    )
  const labels = {
    accounts: 'account',
    transactions: 'transaction',
    categories: 'category',
    transfers: 'transfer',
    tags: 'tag',
    budgets: 'budget',
    goals: 'goal',
    debts: 'loan',
    recurring: 'schedule',
  }
  const button = (action, text, cls = '', id = '', table = '') =>
    `<button type="button" class="${cls}" data-action="${action}" data-id="${id}" data-table="${table}">${text}</button>`
  const add = (table, title = '+ Add ' + labels[table]) =>
    button('edit', title, 'primary', '', table)
  function options(rows, value, first) {
    return (
      (first === undefined ? '' : '<option value="">' + first + '</option>') +
      rows
        .map(
          (r) =>
            `<option value="${esc(r.id)}" ${value === r.id ? 'selected' : ''}>${esc(r.name)}</option>`,
        )
        .join('')
    )
  }
  function fields(db, t, r = {}) {
    return Object.entries(forms[t])
      .map(([key, label]) => {
        const val = r[key] ?? ''
        if (t === 'accounts' && ['name', 'kind'].includes(key)) return ''
        if (key === 'debtId' && !db.debts.length) return ''
        if (key === 'accountId') {
          const choices = standardAccounts(db)
          const previous = db.accounts.find((a) => a.id === val)
          if (previous && !choices.includes(previous)) choices.push(previous)
          return `<fieldset class="pay-choice"><legend>Record in</legend><div>${choices.map((a) => `<label><input type="radio" name="accountId" required value="${a.id}" ${a.id === val ? 'checked' : ''}><span>${esc(a.kind)}${a.name !== a.kind ? '<small>' + esc(a.name) + '</small>' : ''}</span></label>`).join('')}</div></fieldset>`
        }
        const select = (o) => `<select name="${key}">${o}</select>`
        if (key === 'tagIds')
          return db.tags.length
            ? `<fieldset><legend>Tags</legend>${db.tags.map((tag) => `<label><input type="checkbox" name="tagIds" value="${tag.id}" ${val.includes(tag.id) ? 'checked' : ''}>${esc(tag.name)}</label>`).join('')}</fieldset>`
            : ''
        let control
        if (Array.isArray(label)) {
          control = select(
            options(
              label.map((id) => ({ id, name: id })),
              val || (t !== 'accounts' && key === 'type' ? 'Expense' : ''),
            ),
          )
          label = key[0].toUpperCase() + key.slice(1)
        } else if (refs[key]) {
          let rows = db[refs[key]]
          if (key === 'parentId')
            rows = rows.filter((c) => !c.parentId && c.id !== r.id)
          const first = {
            categoryId: t === 'budgets' ? 'All expenses' : 'Uncategorized',
            parentId: 'Top level',
            debtId: 'None',
          }[key]
          control = select(options(rows, val, first))
        } else {
          const type = dates.includes(key)
            ? 'date'
            : key === 'month'
              ? 'month'
              : 'text'
          const value = amounts.includes(key)
            ? val !== ''
              ? decimal(val)
              : key === 'amount'
                ? ''
                : '0'
            : val ||
              (type === 'date' ? today() : type === 'month' ? state.month : '')
          control = `<input required name="${key}" type="${type}" maxlength="100" ${amounts.includes(key) ? 'inputmode="decimal"' : ''} value="${esc(value)}">`
        }
        if (key === 'categoryId' && t === 'transactions')
          return `<div class="category-choice"><div class="heading"><span>Category</span>${button('newCategory', '+ Add category')}</div><select aria-label="Category" name="categoryId">${options(db.categories, val, 'Uncategorized')}</select><input name="newCategory" aria-label="New category name" placeholder="New category name" required maxlength="100" hidden disabled></div>`
        return `<label>${esc(label)}${control}</label>`
      })
      .join('')
  }
  const blank = (text) => `<p class="blank">${esc(text)}</p>`
  function row(db, t, r, actions = true) {
    const acct = (id) => name(db.accounts, id)
    let title = r.name,
      detail = '',
      value = '',
      tone = '',
      extra = '',
      progress = ''
    if (t === 'transactions') {
      detail = [
        display(r.date),
        acct(r.accountId),
        name(db.categories, r.categoryId),
        r.type === 'Borrowed money'
          ? 'Borrowed money'
          : name(db.debts, r.debtId),
        ...r.tagIds.map((id) => '#' + name(db.tags, id)),
      ]
        .filter(Boolean)
        .join(' · ')
      tone = r.type !== 'Expense' ? 'good' : ''
      value = (tone ? '+' : '−') + money(r.amount)
    } else if (t === 'transfers') {
      detail = display(r.date) + ' · ' + acct(r.fromId) + ' → ' + acct(r.toId)
      value = money(r.amount)
    } else if (t === 'categories')
      detail = name(db.categories, r.parentId) || 'Top level'
    else if (t === 'recurring') {
      detail = [
        r.kind,
        r.frequency,
        r.type,
        acct(r.accountId),
        'Next ' + display(r.nextDate),
      ].join(' · ')
      value = money(r.amount)
      if (r.nextDate <= today())
        extra = button('post', 'Record due', 'primary', r.id, t)
    } else if (['budgets', 'goals', 'debts'].includes(t)) {
      const used =
        t === 'budgets'
          ? spent(db, r)
          : t === 'goals'
            ? r.saved
            : paid(db, r.id)
      title = title || name(db.categories, r.categoryId) || 'All expenses'
      const left = r.amount - used
      value = money(used) + ' / ' + money(r.amount)
      detail =
        (r.due ? 'Due ' + display(r.due) + ' · ' : '') +
        (left > 0
          ? money(left) + ' remaining'
          : t === 'budgets' && left < 0
            ? money(-left) + ' over limit'
            : t === 'debts'
              ? 'Repaid'
              : t === 'goals'
                ? 'Goal reached'
                : 'At limit')
      progress = `<progress aria-label="${esc(title)}" max="${r.amount}" value="${Math.min(r.amount, used)}"></progress>`
      if (t === 'debts' && left > 0)
        extra = button('repay', 'Repay', 'primary', r.id, t)
    }
    return `<div class="line">${['transactions', 'transfers'].includes(t) ? `<em class="m${tone ? 1 : t === 'transfers' ? 3 : 2}">${icon(t === 'transfers' ? 'Transactions' : tone ? 'Income' : 'Expenses')}</em>` : ''}<div class="grow"><strong>${esc(title)}</strong><small>${esc(detail)}</small>${progress}</div><b class="${tone}">${esc(value)}</b>${actions ? extra + edit(t, r) : ''}</div>`
  }
  const edit = (t, r) => button('edit', 'Edit', '', r.id, t)
  const list = (db, t, rows = db[t]) =>
    rows.map((r) => row(db, t, r)).join('') || blank('No matching records yet.')
  const latest = (rows) =>
    [...rows].sort((a, b) => b.date.localeCompare(a.date))

  return {
    esc,
    labels,
    button,
    add,
    options,
    fields,
    blank,
    row,
    edit,
    list,
    latest,
  }
})()
