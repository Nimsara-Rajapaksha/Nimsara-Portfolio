FinTrack.demo = (() => {
  'use strict'
  const { today, shift } = FinTrack.finance
  const { empty } = FinTrack.validate
  function sample() {
    const db = empty(),
      m = today().slice(0, 7),
      start = shift(m, -11) + '-01'
    db.accounts = [
      {
        id: 'bank',
        name: 'Bank',
        kind: 'Bank',
        date: start,
        opening: 3250000,
      },
      { id: 'cash', name: 'Cash', kind: 'Cash', date: start, opening: 450000 },
    ]
    db.categories = [
      'Housing',
      'Food & dining',
      'Transport',
      'Shopping',
      'Utilities',
      'Salary',
    ].map((name, i) => ({ id: 'c' + i, name, parentId: '' }))
    db.tags = [{ id: 'tag', name: 'Essentials' }]
    for (let i = 0; i < 12; i++) {
      const month = shift(m, i - 11)
      const date = (n) =>
        [today(), month + '-' + String(n).padStart(2, '0')].sort()[0]
      const values = [
        35000,
        15400 + (i % 3) * 2700,
        8200 + (i % 4) * 2100,
        5700 + (i % 5) * 1700,
        4400,
        112000 + [0, 23000, 15000, 52000, 20000, 44000][i % 6],
      ]
      values.forEach((v, k) =>
        db.transactions.push({
          id: 't' + i + '_' + k,
          date: date([2, 13, 10, 8, 6, 1][k]),
          accountId: k === 3 ? 'cash' : 'bank',
          name: [
            'Rent',
            'Groceries',
            'Train pass',
            'Bookshop',
            'Electricity',
            'Salary deposit',
          ][k],
          type: k === 5 ? 'Income' : 'Expense',
          amount: v * 100,
          categoryId: 'c' + k,
          tagIds: k < 2 ? ['tag'] : [],
          debtId: '',
        }),
      )
      db.transfers.push({
        id: 'x' + i,
        fromId: 'bank',
        toId: 'cash',
        amount: 1000000,
        date: date(1),
        name: 'Cash withdrawal',
      })
    }
    db.budgets.push({ id: 'limit', month: m, categoryId: '', amount: 9000000 })
    db.goals.push({
      id: 'goal',
      name: 'New laptop',
      saved: 6500000,
      amount: 20000000,
      due: shift(m, 6) + '-01',
    })
    db.debts.push({
      id: 'loan',
      name: 'Study loan',
      amount: 12000000,
      due: shift(m, 12) + '-01',
    })
    db.recurring.push({
      id: 'sub',
      name: 'Music plan',
      amount: 85000,
      type: 'Expense',
      categoryId: 'c4',
      accountId: 'bank',
      tagIds: [],
      frequency: 'Monthly',
      kind: 'Subscription',
      nextDate: shift(m, 1) + '-05',
      anchor: 5,
    })
    return db
  }

  return { sample }
})()
