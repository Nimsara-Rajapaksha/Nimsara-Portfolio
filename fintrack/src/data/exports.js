FinTrack.exports = (() => {
  'use strict'
  const { name, decimal, display } = FinTrack.finance
  function download(file, type, text) {
    const url = URL.createObjectURL(new Blob([text], { type }))
    const a = document.createElement('a')
    a.href = url
    a.download = file
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 30000)
  }
  function csv(db, month, currency) {
    const cell = (v) =>
      '"' +
      String(v)
        .replace(/^(?=\s*[=+@-])/, "'")
        .replaceAll('"', '""') +
      '"'
    const rows = [
      [
        'Date',
        'Type',
        'Description',
        'Account',
        'Destination',
        'Category',
        'Tags',
        'Amount',
        'Currency',
      ],
    ]
    for (const r of [...db.transactions, ...db.transfers]
      .filter((r) => r.date.startsWith(month))
      .sort((a, b) => a.date.localeCompare(b.date))) {
      rows.push([
        display(r.date),
        r.type || 'Transfer',
        r.name,
        name(db.accounts, r.accountId || r.fromId),
        name(db.accounts, r.toId),
        name(db.categories, r.categoryId),
        (r.tagIds || []).map((id) => name(db.tags, id)).join(', '),
        decimal(r.amount),
        currency,
      ])
    }
    return '\ufeff' + rows.map((r) => r.map(cell).join(',')).join('\r\n')
  }

  return { download, csv }
})()
