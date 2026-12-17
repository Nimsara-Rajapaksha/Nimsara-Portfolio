FinTrack.icons = (() => {
  'use strict'
  const paths = {
    Dashboard: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
    Transactions: 'M3 7h18l-4-4 M21 17H3l4 4',
    Accounts:
      'M20 8V6H5a2 2 0 0 1 0-4h12v4 M3 4v15q0 2 2 2h15v-5 M21 10h-6v6h6z',
    Transfers: 'M5 20V4l-3 3 M5 4l4 4 M18 4v16l-4-4 M18 20l3-3',
    Categories: 'M3 3h9l10 10-9 9L3 12z M8 8h.1',
    Calendar: 'M3 5h18v16H3z M3 10h18 M8 3v4 M16 3v4',
    Budgets: 'M10 3a9 9 0 1 0 11 11H10z M14 2v8h8a9 9 0 0 0-8-8z',
    Goals: 'M21 12a9 9 0 1 1-9-9 M17 12a5 5 0 1 1-5-5 M12 12l9-9 M17 3v4h4',
    Recurring:
      'M3 10a9 9 0 0 1 16-4l2 2 M21 3v5h-5 M21 14a9 9 0 0 1-16 4l-2-2 M3 21v-5h5',
    Debts: 'M2 5h20v14H2z M2 10h20 M6 15h4',
    Analytics: 'M4 20V11 M12 20V4 M20 20V8',
    Insights: 'M9 17c0-3-4-4-4-8a7 7 0 1 1 14 0c0 4-4 5-4 8z M10 21h4',
    Forecast: 'M2 18l7-8 5 4 8-10 M16 4h6v6',
    Reports: 'M5 2h10l5 5v15H5z M9 12h7 M9 16h6 M14 2v6h6',
    Settings:
      'M3 7h4m4 0h10M3 17h10m4 0h4 M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0 M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
    Moon: 'M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12z',
    Sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0 M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
    Panel: 'M3 4h18v16H3z M9 4v16',
    More: 'M3 6h18M3 12h18M3 18h18',
    Close: 'M5 5l14 14M19 5 5 19',
    Income: 'M19 5 5 19V7 M5 19h12',
    Expenses: 'M5 19 19 5v12 M19 5H7',
    Savings:
      'M3 13a8 7 0 0 1 11-7l5-2v5l3 2v5h-3l-2 4h-3v-2H9v2H6v-3z M3 13l-2-2 M15 10h.2 M8 9h3',
    Cart: 'M2 4h3l3 12h10l3-9H6 M9 20h.1 M17 20h.1',
  }
  const icon = (name) =>
    `<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`

  return { icon }
})()
