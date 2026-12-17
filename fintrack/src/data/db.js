import { tables, validate } from '../domain/validate.js'
export const version = 2
export function openDatabase() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open('fintrack', version)
    req.onblocked = () => reject(Error('Close other FinTrack tabs and reload.'))
    req.onerror = () => reject(req.error)
    req.onupgradeneeded = () => {
      const db = req.result
      const indexes = {
        categories: ['parentId'],
        transactions: [
          'accountId',
          'date',
          'categoryId',
          ['accountId', 'date'],
          'tagIds',
          'debtId',
        ],
        transfers: ['fromId', 'toId', 'date'],
        budgets: ['month', 'categoryId'],
        recurring: ['nextDate'],
        debts: ['due'],
        goals: ['due'],
      }
      for (const t of [...tables, 'meta']) {
        const s = db.objectStoreNames.contains(t)
          ? req.transaction.objectStore(t)
          : db.createObjectStore(t, { keyPath: 'id' })
        for (const key of indexes[t] || [])
          if (!s.indexNames.contains(String(key)))
            s.createIndex(String(key), key, { multiEntry: key === 'tagIds' })
      }
    }
    req.onsuccess = () => {
      const db = req.result
      db.onversionchange = () => db.close()
      resolve(db)
    }
  })
}
export function read(db) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction([...tables, 'meta'])
    const data = {}
    let meta = { id: 'settings', currency: 'LKR', revision: 0 }
    for (const t of tables)
      tx.objectStore(t).getAll().onsuccess = (e) => (data[t] = e.target.result)
    tx.objectStore('meta').get('settings').onsuccess = (e) =>
      (meta = e.target.result || meta)
    tx.oncomplete = () => resolve({ data, meta })
    tx.onabort = () => reject(tx.error || Error('Cannot read storage.'))
  })
}
export function commit(db, data, meta) {
  validate(data)
  return new Promise((resolve, reject) => {
    const tx = db.transaction([...tables, 'meta'], 'readwrite')
    const store = tx.objectStore('meta')
    const updated = { ...meta, revision: meta.revision + 1 }
    store.get('settings').onsuccess = (e) => {
      if ((e.target.result?.revision || 0) !== meta.revision) {
        tx.abort()
        return
      }
      for (const t of tables) {
        const s = tx.objectStore(t)
        s.clear()
        for (const row of data[t]) s.add(row)
      }
      store.put(updated)
    }
    tx.oncomplete = () => resolve(updated)
    tx.onabort = () =>
      reject(
        tx.error ||
          Error('Another tab changed your records. Reload before editing.'),
      )
  })
}
