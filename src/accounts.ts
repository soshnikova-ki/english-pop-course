import { freshProgress, loadProgress, normalizeProgress, type Progress } from './learning.ts'

export type LearnerProfile = { id: string; name: string; color: string }
export type AccountsState = {
  profiles: LearnerProfile[]
  activeId: string
  progressById: Record<string, Progress>
}
type ParentPinRecord = { salt: string; hash: string }

const ACCOUNTS_KEY = 'english-pop-profiles-v2'
const PARENT_PIN_KEY = 'english-pop-parent-pin-v1'
const profileColors = ['#ff5c9a', '#62d8e8', '#c6ec67', '#ffd54a', '#9a7bff', '#ff875c']

export function createLearner(name: string, index: number): LearnerProfile {
  const id = globalThis.crypto?.randomUUID?.() ?? `learner-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
  return { id, name: name.trim(), color: profileColors[index % profileColors.length] }
}

export function loadAccounts(): AccountsState {
  const fallbackProfile = { id: 'learner-1', name: 'Ученик 1', color: profileColors[0] }
  try {
    const saved = localStorage.getItem(ACCOUNTS_KEY)
    if (saved) {
      const parsed = JSON.parse(saved) as Partial<AccountsState>
      const profiles = (parsed.profiles ?? []).filter((profile) => profile.id && profile.name.trim())
      if (profiles.length) {
        const progressById = Object.fromEntries(profiles.map((profile) => [profile.id, normalizeProgress({ ...parsed.progressById?.[profile.id], name: profile.name })]))
        const activeId = profiles.some((profile) => profile.id === parsed.activeId) ? parsed.activeId as string : profiles[0].id
        return { profiles, activeId, progressById }
      }
    }
    const legacy = localStorage.getItem('english-pop-progress-v1') ? loadProgress() : freshProgress(fallbackProfile.name)
    return { profiles: [fallbackProfile], activeId: fallbackProfile.id, progressById: { [fallbackProfile.id]: normalizeProgress({ ...legacy, name: fallbackProfile.name }) } }
  } catch {
    return { profiles: [fallbackProfile], activeId: fallbackProfile.id, progressById: { [fallbackProfile.id]: freshProgress() } }
  }
}

export function saveAccounts(accounts: AccountsState) {
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts))
}

function toHex(bytes: ArrayBuffer) {
  return Array.from(new Uint8Array(bytes)).map((byte) => byte.toString(16).padStart(2, '0')).join('')
}

async function hashPin(pin: string, salt: string) {
  if (!globalThis.crypto?.subtle) throw new Error('Web Crypto is unavailable')
  return toHex(await globalThis.crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${salt}:${pin}`)))
}

export function parentPinExists() {
  try {
    const saved = localStorage.getItem(PARENT_PIN_KEY)
    if (!saved) return false
    const record = JSON.parse(saved) as ParentPinRecord
    return Boolean(record.salt && record.hash)
  } catch {
    return false
  }
}

export async function createParentPin(pin: string) {
  const salt = toHex(globalThis.crypto.getRandomValues(new Uint8Array(16)).buffer)
  const record = { salt, hash: await hashPin(pin, salt) }
  localStorage.setItem(PARENT_PIN_KEY, JSON.stringify(record))
}

export async function verifyParentPin(pin: string) {
  try {
    const saved = localStorage.getItem(PARENT_PIN_KEY)
    if (!saved) return false
    const record = JSON.parse(saved) as ParentPinRecord
    return await hashPin(pin, record.salt) === record.hash
  } catch {
    return false
  }
}
