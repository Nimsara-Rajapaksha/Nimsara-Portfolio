const FinTrack = {}
FinTrack.finance = (() => {
  'use strict'
  const currencies = ['LKR', 'USD', 'EUR', 'GBP', 'INR', 'AUD', 'CAD']
  let currency = 'LKR'
  const setCurrency = (value) => (currency = value)
  const money = (value) => currency + ' ' + decimal(value, true)
  function decimal(value, group = false) {
    if (!Number.isSafeInteger(value)) throw Error('Invalid amount')
    const whole = Math.floor(Math.abs(value) / 100)
    return (
      (value < 0 ? '-' : '') +
      (group ? whole.toLocaleString('en-US') : whole) +
      '.' +
      String(Math.abs(value) % 100).padStart(2, '0')
    )
  }
  function parseMoney(input) {
    const s = String(input).trim()
    if (!/^-?\d{1,11}(\.\d{1,2})?$/.test(s))
      throw Error(
        'Enter up to 11 digits and two decimal places, without commas.',
      )
    const [a, b = ''] = s.replace('-', '').split('.')
    return (
      (s.startsWith('-') ? -1 : 1) *
      (Number(a) * 100 + Number(b.padEnd(2, '0')))
    )
  }
  const iso = (date) =>
    [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, '0'),
      String(date.getDate()).padStart(2, '0'),
    ].join('-')
  const today = () => iso(new Date())
  const display = (d) => d.split('-').reverse().join('/')
  const asDate = (d) => new Date(d + 'T12:00:00')
  const monthName = (m) =>
    asDate(m + '-01').toLocaleString('en-GB', {
      month: 'long',
      year: 'numeric',
    })
  const shift = (m, n) =>
    iso(new Date(+m.slice(0, 4), +m.slice(5) - 1 + n, 1)).slice(0, 7)
  function advance(date, frequency, anchor) {
    let d = asDate(date)
    if (frequency === 'Weekly') d.setDate(d.getDate() + 7)
    else {
      d.setDate(1)
      d.setMonth(d.getMonth() + (frequency === 'Monthly' ? 1 : 12))
      d.setDate(
        Math.min(
          anchor,
          new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(),
        ),
      )
    }
    return iso(d)
  }
  const sum = (rows, field = 'amount') => rows.reduce((s, r) => s + r[field], 0)
  const name = (rows, id) => rows.find((r) => r.id === id)?.name || ''
  function balance(db, id, through = '9999-12-31') {
    let total = sum(
      db.accounts.filter((a) => (!id || id === a.id) && a.date <= through),
      'opening',
    )
    for (const r of db.transactions)
      if ((!id || id === r.accountId) && r.date <= through)
        total += r.type === 'Expense' ? -r.amount : r.amount
    if (id)
      for (const r of db.transfers)
        if (r.date <= through)
          total += r.toId === id ? r.amount : r.fromId === id ? -r.amount : 0
    return total
  }
  function summary(db, m, id = '') {
    const rows = db.transactions.filter(
      (r) => r.date.startsWith(m) && (!id || r.accountId === id),
    )
    const income = sum(rows.filter((r) => r.type === 'Income'))
    const out = rows.filter((r) => r.type === 'Expense'),
      expenses = sum(out)
    const parts = new Map()
    for (const r of out) {
      const label = name(db.categories, r.categoryId) || 'Uncategorized'
      parts.set(label, (parts.get(label) || 0) + r.amount)
    }
    return {
      label: monthName(m),
      short: monthName(m).slice(0, 3),
      income,
      expenses,
      savings: income - expenses,
      balance: balance(db, id, m + '-31'),
      breakdown: [...parts].sort((a, b) => b[1] - a[1]),
    }
  }
  function spent(db, b) {
    return sum(
      db.transactions.filter(
        (r) =>
          r.type === 'Expense' &&
          r.date.startsWith(b.month) &&
          (!b.categoryId ||
            r.categoryId === b.categoryId ||
            db.categories.some(
              (c) => c.id === r.categoryId && c.parentId === b.categoryId,
            )),
      ),
    )
  }
  const paid = (db, id) =>
    sum(db.transactions.filter((r) => r.debtId === id && r.type === 'Expense'))
  function forecast(db) {
    const result = [],
      now = today()
    let total = balance(db, '', now),
      count = 0
    const next = db.recurring.map((r) => r.nextDate)
    for (let i = 0; i < 6; i++) {
      const m = shift(now.slice(0, 7), i)
      let income = 0,
        expenses = 0
      db.recurring.forEach((r, j) => {
        while (next[j] <= m + '-31') {
          if (++count > 50000)
            throw Error(
              'Too many overdue payments to forecast. Review recurring dates.',
            )
          if (r.type === 'Income') income += r.amount
          else expenses += r.amount
          next[j] = advance(next[j], r.frequency, r.anchor)
        }
      })
      total += income - expenses
      if (![income, expenses, total].every(Number.isSafeInteger))
        throw Error('Projected amounts exceed the supported range.')
      result.push({
        label: monthName(m),
        short: monthName(m).slice(0, 3),
        income,
        expenses,
        balance: total,
      })
    }
    return result
  }

  // Pick the same two accounts after reload, even in older multi-account ledgers.
  function standardAccounts(db) {
    return ['Bank', 'Cash'].map((kind) => {
      const matching = db.accounts
        .filter((a) => a.kind === kind)
        .sort((a, b) => (a.id < b.id ? -1 : 1))
      return (
        matching.find((a) => a.name.toLowerCase() === kind.toLowerCase()) ||
        matching[0]
      )
    })
  }
  function prepareAccounts(db) {
    let changed = false
    const existing = standardAccounts(db)
    for (const [index, kind] of ['Bank', 'Cash'].entries()) {
      if (existing[index]) continue
      let name = kind,
        n = 1
      while (
        db.accounts.some((a) => a.name.toLowerCase() === name.toLowerCase())
      )
        name = kind + ' ' + ++n
      db.accounts.push({
        id: recordId(),
        name,
        kind,
        date: today(),
        opening: 0,
      })
      changed = true
    }
    return changed
  }

  // LAN HTTP previews lack randomUUID but support cryptographic random bytes.
  function recordId() {
    if (crypto.randomUUID) return crypto.randomUUID()
    const bytes = crypto.getRandomValues(new Uint8Array(16))
    bytes[6] = (bytes[6] & 15) | 64
    bytes[8] = (bytes[8] & 63) | 128
    return Array.from(
      bytes,
      (b, i) =>
        ([4, 6, 8, 10].includes(i) ? '-' : '') +
        b.toString(16).padStart(2, '0'),
    ).join('')
  }

  function receipt(db, id) {
    return db.transactions.find(
      (r) => r.type === 'Borrowed money' && r.debtId === id,
    )
  }
  function linkLoan(db, record, old, due) {
    const previous = old?.type === 'Borrowed money' ? old.debtId : null
    if (previous) db.debts = db.debts.filter((d) => d.id !== previous)
    if (record?.type !== 'Borrowed money') return
    record.debtId = previous || recordId()
    db.debts.push({
      id: record.debtId,
      name: record.name,
      amount: record.amount,
      due,
    })
    if (!record.categoryId) {
      let category = db.categories.find(
        (c) => c.name.toLowerCase() === 'loans & debts',
      )
      if (!category) {
        category = { id: recordId(), name: 'Loans & debts', parentId: '' }
        db.categories.push(category)
      }
      record.categoryId = category.id
    }
  }

  return {
    currencies,
    setCurrency,
    money,
    decimal,
    parseMoney,
    iso,
    today,
    display,
    asDate,
    monthName,
    shift,
    advance,
    sum,
    name,
    balance,
    summary,
    spent,
    paid,
    forecast,
    standardAccounts,
    prepareAccounts,
    recordId,
    receipt,
    linkLoan,
  }
})()
