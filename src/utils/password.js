import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'

const scrypt = promisify(scryptCallback)
const KEY_LENGTH = 64

export const hashPassword = async (password) => {
  const salt = randomBytes(16).toString('hex')
  const derivedKey = await scrypt(password, salt, KEY_LENGTH)
  return `scrypt$${salt}$${derivedKey.toString('hex')}`
}

export const verifyPassword = async (password, storedValue) => {
  if (typeof storedValue !== 'string') return false
  if (!storedValue.startsWith('scrypt$')) return password === storedValue

  const [, salt, hash] = storedValue.split('$')
  if (!salt || !hash || !/^[a-f0-9]{128}$/i.test(hash)) return false
  const expected = Buffer.from(hash, 'hex')
  const actual = await scrypt(password, salt, KEY_LENGTH)
  return actual.length === expected.length && timingSafeEqual(actual, expected)
}
