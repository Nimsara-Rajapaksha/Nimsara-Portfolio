FinTrack.ledger = (() => {
  'use strict'
  const { state } = FinTrack.state
  const { money, display, asDate, balance, monthName, today, name } =
    FinTrack.finance
  const { latest, esc, add, button, edit, options, list, blank, row } =
    FinTrack.helpers

  function filtered(db) {
    const f = state.filters
    return latest(
      db.transactions.filter(
        (r) =>
          (!f.q ||
            [
              r.name,
              name(db.accounts, r.accountId),
              name(db.categories, r.categoryId),
              ...r.tagIds.map((id) => name(db.tags, id)),
            ]
              .join(' ')
              .toLowerCase()
              .includes(f.q.toLowerCase())) &&
          (!f.start || r.date >= f.start) &&
          (!f.end || r.date <= f.end) &&
          (!f.type || r.type === f.type) &&
          (!f.account || r.accountId === f.account) &&
          (!f.category || r.categoryId === f.category) &&
          (!f.tag || r.tagIds.includes(f.tag)),
      ),
    )
  }
  function transactionList(db) {
    const rows = filtered(db)
    if (!rows.length) return blank('No matching transactions.')
    const days = new Map()
    let income = 0,
      expenses = 0
    for (const r of rows) {
      if (!days.has(r.date))
        days.set(r.date, {
          rows: [],
          Income: 0,
          Expense: 0,
          'Borrowed money': 0,
        })
      const day = days.get(r.date)
      day.rows.push(r)
      day[r.type] += r.amount
      if (r.type === 'Income') income += r.amount
      else if (r.type === 'Expense') expenses += r.amount
    }
    return (
      `<div class="ledger-summary">${[
        ['Income', income, 'good'],
        ['Expenses', expenses, 'bad'],
        ['Net excl. loans', income - expenses, ''],
      ]
        .map(
          ([title, value, tone]) =>
            `<div><small>${title}</small><b class="${tone}">${money(value)}</b></div>`,
        )
        .join('')}</div>` +
      [...days]
        .map(
          ([date, day]) =>
            `<div class="daily"><h3>${asDate(date).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</h3>${day['Borrowed money'] ? '<span>Borrowed +' + money(day['Borrowed money']) + '</span>' : ''}${day.Income ? '<span class="good">+' + money(day.Income) + '</span>' : ''}${day.Expense ? '<span class="bad">−' + money(day.Expense) + '</span>' : ''}</div>` +
            day.rows
              .map((r) => {
                const detail = [
                  name(db.categories, r.categoryId) || 'Uncategorized',
                  name(db.accounts, r.accountId),
                  r.type === 'Borrowed money'
                    ? 'Borrowed money'
                    : name(db.debts, r.debtId),
                  ...r.tagIds.map((id) => '#' + name(db.tags, id)),
                ]
                  .filter(Boolean)
                  .join(' · ')
                return button(
                  'edit',
                  `<span>${esc(r.name)}<small>${esc(detail)}</small></span><b class="${r.type !== 'Expense' ? 'good' : 'bad'}">${r.type !== 'Expense' ? '+' : '−'}${money(r.amount)}</b>`,
                  'entry-line',
                  r.id,
                  'transactions',
                )
              })
              .join(''),
        )
        .join('')
    )
  }
  function transactions(db) {
    const f = state.filters
    const select = (key, rows) =>
      `<label>${key}<select name="${key}">${options(rows, f[key], 'All')}</select></label>`
    return `<section><div class="heading"><h2>Activity</h2>${add('transactions')}</div><details class="filter-box" ${Object.values(f).some(Boolean) ? 'open' : ''}><summary>Search &amp; filters</summary><form id="filters"><label>Search<input type="search" name="q" placeholder="Description, tag…" value="${esc(f.q)}"></label>${select(
      'type',
      ['Income', 'Expense', 'Borrowed money'].map((id) => ({ id, name: id })),
    )}${select('account', db.accounts)}${select('category', db.categories)}${select('tag', db.tags)}
 <label>From<input type="date" name="start" value="${f.start || ''}"></label><label>To<input type="date" name="end" value="${f.end || ''}"></label>${button('clear', 'Clear filters')}</form></details><div id="results">${transactionList(db)}</div></section>`
  }
  function calendar(db) {
    const m = state.month,
      first = asDate(m + '-01'),
      last = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate()
    const records = [...db.transactions, ...db.transfers].filter((r) =>
      r.date.startsWith(m),
    )
    const day = state.day || latest(records)[0]?.date || m + '-01'
    let cells = '<span></span>'.repeat((first.getDay() + 6) % 7)
    for (let n = 1; n <= last; n++) {
      const d = m + '-' + String(n).padStart(2, '0'),
        count = records.filter((r) => r.date === d).length
      cells += button(
        'day',
        n + (count ? '<small>' + count + ' •</small>' : ''),
        day === d ? 'primary' : '',
        d,
      )
    }
    return `<section><h2>${monthName(m)}</h2><div class="calendar">${['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((s) => '<strong>' + s + '</strong>').join('')}${cells}</div></section><section><div class="heading"><h2>${display(day)}</h2>${day <= today() ? button('onDate', '+ Add transaction', 'primary', day) : ''}</div>${
      records
        .filter((r) => r.date === day)
        .map((r) => row(db, r.type ? 'transactions' : 'transfers', r))
        .join('') || blank('No activity on this date.')
    }</section>`
  }
  function ledger(db, t) {
    const block = (key, title, items, description = '') =>
      `<section><div class="heading"><h2>${title}</h2>${add(key)}</div>${description ? '<p>' + description + '</p>' : ''}${list(db, key, items)}</section>`
    switch (t) {
      case 'accounts':
        return `<section><div class="heading"><h2>Current balances</h2></div>${db.accounts.map((a) => `<div class="line"><div class="grow"><strong>${esc(a.name)}</strong><small>${a.kind} · Opened ${display(a.date)} with ${money(a.opening)}</small></div><b>${money(balance(db, a.id))}</b>${edit(t, a)}</div>`).join('')}</section>`
      case 'transactions':
        return transactions(db)
      case 'calendar':
        return calendar(db)
      case 'categories':
        return block(t, 'Categories & subcategories') + block('tags', 'Tags')
      case 'transfers':
        return block(
          t,
          'Transfer history',
          latest(db.transfers),
          'Move money between two recorded accounts. Transfers do not affect income or expenses.',
        )
      case 'budgets':
        return block(
          t,
          'Monthly limits',
          db.budgets.filter((b) => b.month === state.month),
          'Parent limits include direct subcategories.',
        )
      case 'goals':
        return block(
          t,
          'Savings goals',
          db.goals,
          'Edit the saved amount as you progress. Goal tracking does not move money.',
        )
      case 'debts':
        return block(
          t,
          'Loan repayments',
          db.debts,
          'For money received, choose Borrowed money in Transactions. Add a loan here only for an existing debt without a deposit. Repay deducts from the account you choose.',
        )
      case 'recurring':
        return block(
          t,
          'Schedules & subscriptions',
          [...db.recurring].sort((a, b) =>
            a.nextDate.localeCompare(b.nextDate),
          ),
          'Record each due occurrence to add it to the ledger and advance the next date.',
        )
    }
  }

  return { filtered, transactionList, ledger }
})()
