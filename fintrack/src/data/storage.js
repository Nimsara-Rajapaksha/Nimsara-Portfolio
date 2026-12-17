FinTrack.storage = (() => {
  'use strict'
  const { validate, empty } = FinTrack.validate
  const { currencies } = FinTrack.finance
  const storageKey = 'fintrack.local.ledger'

  // One snapshot keeps related changes (such as borrowing and crediting Cash) together.
  function readLedger() {
    const raw = localStorage.getItem(storageKey)
    if (raw === null)
      return { data: empty(), meta: { currency: 'LKR', revision: 0 } }
    try {
      const snapshot = JSON.parse(raw)
      const { meta, version, data } = snapshot
      if (
        version !== 1 ||
        !currencies.includes(meta.currency) ||
        !Number.isSafeInteger(meta.revision) ||
        meta.revision < 1
      )
        throw Error()
      validate(data)
      return snapshot
    } catch {
      throw Error(
        'The saved ledger is invalid or from an unsupported version. It has been left untouched.',
      )
    }
  }

  async function commit(data, meta) {
    validate(data)
    const save = () => {
      if (readLedger().meta.revision !== meta.revision)
        throw Error(
          'Another tab changed this ledger. Reload before saving again.',
        )
      const updated = { ...meta, revision: meta.revision + 1 }
      try {
        localStorage.setItem(
          storageKey,
          JSON.stringify({ version: 1, data, meta: updated }),
        )
      } catch (error) {
        if (error.name === 'QuotaExceededError')
          throw Error(
            'Browser storage is full. Changes were not saved. Download a backup from Settings before freeing space.',
          )
        throw Error(
          'Unable to save this change. Check that browser storage is enabled.',
        )
      }
      return updated
    }
    return navigator.locks ? navigator.locks.request(storageKey, save) : save()
  }
  return { readLedger, commit, storageKey }
})()
