FinTrack.dashboard = (() => {
  'use strict'
  const { state } = FinTrack.state
  const { balance, money, summary, shift, spent, today, forecast, display } =
    FinTrack.finance
  const { icon } = FinTrack.icons
  const { cashflow, donut } = FinTrack.charts
  const { add, options, latest, row, blank, button, esc } = FinTrack.helpers

  function cards(row, prev) {
    return (
      '<div class="metrics">' +
      ['balance', 'income', 'expenses', 'savings']
        .map((key, i) => {
          const title = ['Total balance', 'Income', 'Expenses', 'Savings'][i],
            delta = row[key] - prev[key]
          const waves = i
            ? ''
            : `<svg class="waves" viewBox="0 0 260 150" aria-hidden="true">${Array.from({ length: 19 }, (_, n) => `<path d="M0 ${160 + n * 4} Q130 ${74 + n * 5} 176 ${120 + n * 3} T285 ${8 + n * 6}"/>`).join('')}</svg>`
          const diff = prev[key]
            ? `<strong class="${(i === 2 ? delta > 0 : delta < 0) ? 'bad' : 'good'}">${delta > 0 ? '↑' : delta < 0 ? '↓' : ''} ${Math.abs((delta / prev[key]) * 100).toFixed(1)}%</strong> vs last month`
            : 'No prior baseline'
          return `<section class="metric m${i}">${waves}<h2><em>${icon(i ? title : 'Accounts')}</em>${title}</h2><b>${money(row[key])}</b><small>${diff}</small></section>`
        })
        .join('') +
      '</div>'
    )
  }
  function charts(rows, r) {
    return `<div class="charts"><section><div class="heading"><h2>Cash flow</h2><select id="range" aria-label="Cash flow period">${[3, 6, 12].map((n) => `<option value="${n}" ${state.range === n ? 'selected' : ''}>Last ${n} months</option>`).join('')}</select></div>${cashflow(rows)}</section><section><h2>Expense breakdown</h2>${donut(r)}</section></div>`
  }
  function totals(rows, projected = false) {
    return `<div class="scroll"><table><thead><tr><th>Month</th><th>Income</th><th>Expenses</th><th>${projected ? 'Closing balance' : 'Savings'}</th></tr></thead><tbody>${rows.map((r) => `<tr><td>${r.label}</td><td>${money(r.income)}</td><td>${money(r.expenses)}</td><td>${money(projected ? r.balance : r.savings)}</td></tr>`).join('')}</tbody></table></div>`
  }
  function dashboard(db, route) {
    const m = state.month,
      account = route === 'Analytics' ? state.account : ''
    const rows = Array.from({ length: state.range }, (_, i) =>
      summary(db, shift(m, i - state.range + 1), account),
    )
    const r = rows.at(-1),
      prev = rows.at(-2)
    const recent = latest(
      db.transactions.filter((x) => x.date.startsWith(m)),
    ).slice(0, 5)
    if (route === 'Forecast') {
      const series = forecast(db)
      return `<section><h2>Six-month cash flow</h2><p>Starting today at ${money(summaryToDate(db))}. Includes only recurring entries from their next dates, with overdue items included this month. One-off spending and unscheduled repayments are excluded.</p>${cashflow(series)}${totals(series, true)}<a href="#Recurring">Manage schedules →</a></section>`
    }
    if (route === 'Insights') {
      const notes = []
      if (r.income)
        notes.push(
          'You ' +
            (r.savings >= 0 ? 'saved ' : 'overspent by ') +
            Math.abs((r.savings / r.income) * 100).toFixed(1) +
            '% of income.',
        )
      if (r.breakdown.length)
        notes.push(
          esc(r.breakdown[0][0]) +
            ' accounts for ' +
            Math.round((r.breakdown[0][1] / r.expenses) * 100) +
            '% of expenses. Review this category first.',
        )
      if (prev.expenses)
        notes.push(
          'Spending is ' +
            money(Math.abs(r.expenses - prev.expenses)) +
            (r.expenses > prev.expenses ? ' above' : ' below or level with') +
            ' last month.',
        )
      for (const b of db.budgets.filter(
        (b) => b.month === m && spent(db, b) >= b.amount * 0.8,
      ))
        notes.push(
          esc(
            db.categories.find((c) => c.id === b.categoryId)?.name ||
              'Overall budget',
          ) +
            ' has used ' +
            Math.round((spent(db, b) / b.amount) * 100) +
            '% of its limit.',
        )
      return (
        '<section><h2>Monthly review</h2>' +
        (notes.map((n) => '<p class="line">' + n + '</p>').join('') ||
          blank('Record income or expenses to see insights.')) +
        '</section>'
      )
    }
    if (route === 'Reports')
      return `<section><h2>${r.label}</h2><p>Closing balance · ${money(r.balance)}</p>${totals([r])}${r.breakdown.map(([k, v]) => `<p>${esc(k)} · ${money(v)}</p>`).join('')}<div class="actions">${button('csv', 'Export month CSV', 'primary')}${button('print', 'Print / Save PDF')}</div></section><section><h2>Activity</h2>${
        latest(
          [...db.transactions, ...db.transfers].filter((x) =>
            x.date.startsWith(m),
          ),
        )
          .map((x) => row(db, x.type ? 'transactions' : 'transfers', x, false))
          .join('') || blank('No activity.')
      }</section>`
    if (route === 'Analytics')
      return `<div class="toolbar"><select id="account" aria-label="Analyze account">${options(db.accounts, account, 'All accounts')}</select></div>${charts(rows, r)}<div class="charts"><section><h2>Spending by weekday</h2><canvas id="week" width="1120" height="320" aria-hidden="true"></canvas><details><summary>Daily totals</summary><div id="weekData"></div></details></section><section><h2>Expense categories</h2>${r.breakdown.map(([k, v]) => `<p>${esc(k)} · ${money(v)}</p>`).join('') || blank('No expenses recorded.')}</section></div><section><h2>Monthly results</h2>${totals(rows)}</section>`
    const welcome =
      !db.transactions.length &&
      !db.transfers.length &&
      db.accounts.every((a) => !a.opening) &&
      !state.demo
        ? `<section class="welcome"><h2>Bank and Cash are ready</h2><p>Set your opening balances or record your first transaction.</p><div class="actions"><a href="#Accounts">Set opening balances</a>${button('demo', 'Explore demo')}</div></section>`
        : ''
    return (
      welcome +
      cards(r, prev) +
      charts(rows, r) +
      `<section><div class="heading"><h2>Recent transactions</h2><a href="#Transactions">View all →</a></div>${recent.map((x) => row(db, 'transactions', x, false)).join('') || blank('No transactions this month.')}</section>`
    )
  }
  const summaryToDate = (db) => balance(db, '', today())

  return { totals, dashboard }
})()
