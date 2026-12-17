FinTrack.pin = (() => {
  'use strict'
  async function derive(pin, salt = crypto.randomUUID()) {
    if (!/^\d{6,12}$/.test(pin)) throw Error('Use 6 to 12 digits.')
    const encode = (s) => new TextEncoder().encode(s)
    const key = await crypto.subtle.importKey(
      'raw',
      encode(pin),
      'PBKDF2',
      false,
      ['deriveBits'],
    )
    const bits = await crypto.subtle.deriveBits(
      {
        name: 'PBKDF2',
        salt: encode(salt),
        iterations: 600000,
        hash: 'SHA-256',
      },
      key,
      256,
    )
    return { salt, hash: Array.from(new Uint8Array(bits)).join('-') }
  }

  return { derive }
})()
