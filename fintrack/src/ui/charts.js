FinTrack.charts = (() => {
  'use strict'
  const { money } = FinTrack.finance

  const { esc } = FinTrack.helpers
  function cashflow(rows) {
    const peak = Math.max(100, ...rows.flatMap((r) => [r.income, r.expenses]))
    const unit = 10 ** Math.floor(Math.log10(peak))
    const max = Math.ceil(peak / unit) * unit
    const tick = (v) =>
      new Intl.NumberFormat('en', {
        notation: 'compact',
        maximumFractionDigits: 1,
      }).format((max * v) / 1000)
    const x = (i) => 57 + (i * 459) / (rows.length - 1)
    const y = (value) => 205 - (value / max) * 200
    function line(key, color) {
      let path = 'M57 ' + y(rows[0][key])
      rows.slice(1).forEach((row, i) => {
        const mid = (x(i) + x(i + 1)) / 2
        path += ` C${mid} ${y(rows[i][key])} ${mid} ${y(row[key])} ${x(i + 1)} ${y(row[key])}`
      })
      return `<defs><linearGradient id="${key}" x2="0" y2="1"><stop stop-color="${color}" stop-opacity=".21"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient></defs>
    <path d="${path}V205H57Z" fill="url(#${key})"/>
    <path d="${path}" fill="none" stroke="${color}" stroke-width="3"/>
    ${rows.map((r, i) => `<circle cx="${x(i)}" cy="${y(r[key])}" r="4.5" fill="var(--card)" stroke="${color}" stroke-width="2.5"><title>${r.short} ${key} ${money(r[key])}</title></circle>`).join('')}`
    }
    return `<div class="legend"><span><i></i>Income</span><span><i style="background:var(--orange)"></i>Expenses</span></div>
  <svg class="plot" viewBox="-2 -10 542 258" role="img" aria-label="Monthly income and expenses. ${rows.map((r) => r.short + ' ' + money(r.income) + ' and ' + money(r.expenses)).join('. ')}">
  ${[0, 2, 4, 6, 8, 10].map((v) => `<text y="${210 - v * 20}">${tick(v)}</text><path stroke="var(--line)" stroke-dasharray="4 4" d="M57 ${205 - v * 20}h459"/>`).join('')}
  ${line('income', 'var(--mint)')}${line('expenses', 'var(--orange)')}
  ${rows.map((r, i) => `<text text-anchor="middle" x="${x(i)}" y="234">${r.short}</text>`).join('')}</svg>`
  }

  function donut({ breakdown, expenses }) {
    if (breakdown.length > 5)
      breakdown = [
        ...breakdown.slice(0, 4),
        ['Remaining', breakdown.slice(4).reduce((n, r) => n + r[1], 0)],
      ]
    if (!expenses) return '<p>No expenses this month.</p>'
    const colors = ['var(--mint)', '#6388f6', '#ffab56', '#a381ef', '#95a7bf']
    let start = 0
    const segments = breakdown.map(([, amount], i) => {
      const percent = (amount * 100) / expenses
      const arc = `<circle cx="60" cy="60" r="51" pathLength="100" stroke="${colors[i]}" stroke-dasharray="${Math.max(0.01, percent - Math.min(0.65, percent / 5))} 100" stroke-dashoffset="-${start}"/>`
      start += percent
      return arc
    })
    return `<div class="ring"><svg aria-hidden="true" viewBox="0 0 120 120" fill="none" stroke-width="15">${segments.join('')}</svg><small>Spent</small><b>${money(expenses).split(' ')[1]}</b></div>
  <ul>${breakdown.map(([name, value], i) => `<li><i style="background:${colors[i]}"></i>${esc(name)}<strong>${money(value)}</strong><small>${Math.round((value * 100) / expenses)}%</small></li>`).join('')}</ul>`
  }

  function drawWeek(db, month, account) {
    const canvas = document.getElementById('week')
    if (!canvas) return
    const totals = Array(7).fill(0)
    for (const r of db.transactions) {
      if (
        r.type === 'Expense' &&
        r.date.startsWith(month) &&
        (!account || r.accountId === account)
      ) {
        const weekday = new Date(r.date + 'T12:00:00').getDay()
        totals[(weekday + 6) % 7] += r.amount
      }
    }
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    const ctx = canvas.getContext('2d')
    const style = getComputedStyle(canvas)
    const max = Math.max(1, ...totals)
    ctx.scale(2, 2)
    ctx.font = '15px Segoe UI, sans-serif'
    ctx.textAlign = 'center'
    totals.forEach((v, i) => {
      const height = (115 * v) / max
      const x = 40 + 80 * i
      ctx.fillStyle = style.getPropertyValue('--mint')
      ctx.fillRect(x - 21, 128 - height, 42, height)
      ctx.fillStyle = style.color
      ctx.fillText(days[i], x, 151)
    })
    document.getElementById('weekData').innerHTML = days
      .map((d, i) => '<p>' + d + ' · ' + money(totals[i]) + '</p>')
      .join('')
  }

  return { cashflow, donut, drawWeek }
})()
