FinTrack.validate = (() => {
  'use strict'
  const { asDate, iso, today, currencies, paid, receipt } = FinTrack.finance
  const entry = {
    name: 'Description',
    type: ['Income', 'Expense'],
    accountId: 'Account',
    amount: 'Amount',
    categoryId: 'Category',
    tagIds: 'Tags',
  }
  const forms = {
    accounts: {
      name: 'Account name',
      kind: ['Cash', 'Bank', 'Card', 'Savings', 'Other'],
      date: 'Opening date',
      opening: 'Opening balance',
    },
    categories: { name: 'Category name', parentId: 'Parent category' },
    tags: { name: 'Tag name' },
    debts: {
      name: 'Loan or lender',
      amount: 'Total to repay',
      due: 'Due date',
    },
    transactions: {
      ...entry,
      type: [...entry.type, 'Borrowed money'],
      date: 'Transaction date',
      debtId: 'Loan repayment',
    },
    transfers: {
      name: 'Description',
      fromId: 'From account',
      toId: 'To account',
      amount: 'Amount',
      date: 'Transfer date',
    },
    budgets: {
      month: 'Budget month',
      categoryId: 'Category',
      amount: 'Monthly limit',
    },
    goals: {
      name: 'Goal name',
      amount: 'Target',
      saved: 'Already saved',
      due: 'Target date',
    },
    recurring: {
      ...entry,
      frequency: ['Weekly', 'Monthly', 'Yearly'],
      nextDate: 'Next payment date',
      kind: ['Regular', 'Subscription'],
    },
  }
  const tables = Object.keys(forms)
  const empty = () => Object.fromEntries(tables.map((key) => [key, []]))
  const amounts = ['opening', 'amount', 'saved']
  const dates = ['date', 'due', 'nextDate']
  const refs = {
    categoryId: 'categories',
    parentId: 'categories',
    debtId: 'debts',
    accountId: 'accounts',
    fromId: 'accounts',
    toId: 'accounts',
  }
  const check = (ok, msg = 'Invalid backup or missing fields.') => {
    if (!ok) throw Error(msg)
  }
  function validDate(date) {
    return (
      typeof date === 'string' &&
      /^(19|20|21)\d\d-\d\d-\d\d$/.test(date) &&
      iso(asDate(date)) === date
    )
  }
  function validate(db) {
    check(db && Object.keys(db).length === tables.length)
    const ids = new Set(),
      map = new Map()
    let volume = 0
    for (const t of tables) {
      check(Array.isArray(db[t]))
      for (const r of db[t]) {
        check(
          typeof r?.id === 'string' &&
            /^[a-zA-Z0-9_-]{1,64}$/.test(r.id) &&
            !ids.has(r.id),
          'Invalid or duplicate ID.',
        )
        ids.add(r.id)
        map.set(r.id, t)
        check(
          Object.keys(r).every(
            (k) =>
              k === 'id' ||
              Object.hasOwn(forms[t], k) ||
              (t === 'recurring' && k === 'anchor'),
          ),
        )
        for (const [k, label] of Object.entries(forms[t])) {
          const v = r[k]
          if (Array.isArray(label)) check(label.includes(v))
          else if (amounts.includes(k)) {
            check(
              Number.isSafeInteger(v) &&
                Math.abs(v) < 1e13 &&
                (k === 'opening' || v > 0 || (k === 'saved' && v === 0)),
              'Check your amount. Payments and targets must be positive.',
            )
            volume += Math.abs(v)
          } else if (dates.includes(k) || k === 'month') {
            check(
              validDate(k === 'month' ? v + '-01' : v),
              'Choose a valid date between 1900 and 2199.',
            )
            if (k === 'date')
              check(v <= today(), 'For future entries, use Recurring.')
          } else if (k === 'tagIds') {
            check(
              Array.isArray(v) &&
                v.every((id) => map.get(id) === 'tags') &&
                new Set(v).size === v.length,
              'Remove linked tags from entries first.',
            )
          } else if (refs[k]) {
            check(
              (['categoryId', 'parentId', 'debtId'].includes(k) && v === '') ||
                map.get(v) === refs[k] ||
                (k === 'parentId' && db.categories.some((c) => c.id === v)),
              'A linked record is missing. Update dependent entries first.',
            )
          } else
            check(
              typeof v === 'string' && v.trim().length && v.length <= 100,
              'Enter a name or description of up to 100 characters.',
            )
        }
        if (t === 'categories' && r.parentId)
          check(
            db.categories.find((c) => c.id === r.parentId)?.parentId === '',
            'Choose a top-level parent. Categories can only be nested once.',
          )
        if (t === 'transfers')
          check(r.fromId !== r.toId, 'Choose two different accounts.')
        if (r.type === 'Borrowed money') {
          const loan = db.debts.find((d) => d.id === r.debtId)
          check(
            loan &&
              loan.amount === r.amount &&
              loan.name === r.name &&
              receipt(db, r.debtId) === r,
            'Each receipt needs its own matching loan.',
          )
          check(loan.due >= r.date, 'Due date cannot precede borrowing.')
        } else if (r.debtId)
          check(r.type === 'Expense', 'Repayments must be expenses.')
        if (t === 'recurring')
          check(
            Number.isInteger(r.anchor) && r.anchor >= 1 && r.anchor <= 31,
            'Invalid schedule anchor.',
          )
        for (const key of ['accountId', 'fromId', 'toId'])
          if (r[key])
            check(
              (r.date || r.nextDate) >=
                db.accounts.find((a) => a.id === r[key]).date,
              'An entry cannot precede its account opening date.',
            )
      }
      if (['accounts', 'categories', 'tags', 'debts', 'budgets'].includes(t)) {
        const keys = db[t].map((r) =>
          t === 'budgets'
            ? r.month + '/' + r.categoryId
            : r.name.trim().toLowerCase(),
        )
        check(
          new Set(keys).size === keys.length,
          'That name or monthly budget already exists.',
        )
      }
    }
    check(volume < 1e14, 'Total amounts exceed the supported range.')
    for (const d of db.debts) {
      const source = receipt(db, d.id)
      if (source)
        check(
          !db.transactions.some(
            (r) => r.debtId === d.id && r.date < source.date,
          ),
          'Repayment cannot precede borrowing.',
        )
      check(paid(db, d.id) <= d.amount, 'Repayments exceed the loan total.')
    }
    return db
  }
  function backup(input) {
    check(
      input?.format === 'fintrack-2' && currencies.includes(input.currency),
      'Expected a FinTrack v2 backup.',
    )
    return { currency: input.currency, data: validate(input.data) }
  }

  return {
    forms,
    tables,
    empty,
    amounts,
    dates,
    refs,
    validDate,
    validate,
    backup,
  }
})()
