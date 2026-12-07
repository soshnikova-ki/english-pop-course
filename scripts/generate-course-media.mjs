import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { lessons } from '../src/course.ts'
import { getLessonSong } from '../src/songs.ts'
import { alphabet } from '../src/alphabet.ts'

const apiKey = process.env.KIE_API_KEY
if (!apiKey) throw new Error('KIE_API_KEY is not set in the environment')
const root = process.cwd()
const productionDir = path.join(root, 'artifacts', 'media', '2026-12-04', 'production')
const statePath = path.join(productionDir, 'state.json')
const requestsPath = path.join(productionDir, 'requests.json')
const manifestPath = path.join(root, 'src', 'generated-media.ts')
fs.mkdirSync(productionDir, { recursive: true })
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const readJson = (file, fallback) => { try { return JSON.parse(fs.readFileSync(file, 'utf8')) } catch { return fallback } }
const state = readJson(statePath, {})
state.personaId ??= '2f886b1aaa9f25cee0fab48d90c57264'
state.speech ??= {}
state.songs ??= {
  1: {
    status: 'success', taskId: '60e7bc6a5faa8f0fdd20353cc2b1191b',
    src: './audio/songs/lesson-01.mp3', duration: 49.04,
    resultUrl: 'https://tempfile.aiquickdraw.com/r/61c76c1d-87a1-45e4-ba06-97d8fb70ea8f.mp3',
    alternateUrl: 'https://tempfile.aiquickdraw.com/r/c3093237-fcc4-43b7-8e9c-78be892e1d7c.mp3',
    creditsConsumed: 12,
  },
}

function persist() {
  const temporary = `${statePath}.tmp`
  fs.writeFileSync(temporary, JSON.stringify(state, null, 2))
  fs.renameSync(temporary, statePath)
}

function writeManifest() {
  const songs = Object.fromEntries(Object.entries(state.songs).filter(([, item]) => item.status === 'success').map(([id, item]) => [id, { src: item.src, duration: item.duration }]))
  const speech = Object.fromEntries(Object.values(state.speech).filter((item) => item.status === 'success').map((item) => [item.text, item.src]))
  const content = `export const generatedSongs: Record<number, { src: string; duration?: number }> = ${JSON.stringify(songs, null, 2)}\n\nexport const generatedSpeech: Record<string, string> = ${JSON.stringify(speech, null, 2)}\n`
  fs.writeFileSync(manifestPath, content)
}

const speechItems = new Map()
function addSpeech(text, kind) {
  if (!text || speechItems.has(text)) return
  const id = crypto.createHash('sha256').update(text).digest('hex').slice(0, 20)
  const relative = `audio/generated/speech/${id}.mp3`
  speechItems.set(text, {
    id, text, kind,
    out: path.join(root, 'public', relative),
    src: `./${relative}`,
    body: { model: 'elevenlabs/text-to-speech-v4', input: { text, voice: 'Sarah', stability: 0.6, similarity_boost: 0.85, language_code: 'en' } },
  })
}
for (const lesson of lessons) {
  lesson.words.forEach((word) => addSpeech(word.en, 'word'))
  lesson.rule.examples.forEach((example) => addSpeech(example.en, 'example'))
  lesson.dialogue.forEach((line) => addSpeech(line.en, 'dialogue'))
  addSpeech(lesson.reading.text, 'reading')
  addSpeech(lesson.sentence, 'sentence')
}
alphabet.forEach((letter) => addSpeech(letter.prompt, 'alphabet'))

const songItems = lessons.map((lesson) => {
  const plan = getLessonSong(lesson)
  const relative = `audio/songs/lesson-${String(lesson.id).padStart(2, '0')}.mp3`
  return {
    id: lesson.id, out: path.join(root, 'public', relative), src: `./${relative}`,
    body: {
      model: 'ai-music-api/generate',
      input: {
        custom_mode: true, instrumental: false, model: 'V6', title: plan.title,
        style: plan.style, lyrics: plan.lyrics,
        negative_tags: 'male lead, rap, spoken word, distorted vocals, babyish nursery rhyme, excessive vocal runs, unclear diction',
        vocal_gender: 'f', duration: 60, style_weight: 0.75, weirdness_constraint: 0.15,
        audio_weight: 0.8, variety: 0,
      },
    },
  }
})
const speech = [...speechItems.values()]
fs.writeFileSync(requestsPath, JSON.stringify({ speech, songs: songItems }, null, 2))

async function api(url, options = {}) {
  const response = await fetch(url, { ...options, headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json', ...options.headers } })
  const data = await response.json()
  return { response, data }
}

async function createTask(body) {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const { response, data } = await api('https://api.kie.ai/api/v1/jobs/createTask', { method: 'POST', body: JSON.stringify(body) })
    if (response.status === 429 || data.code === 429) { await sleep(10500); continue }
    if (!response.ok || data.code !== 200 || !data.data?.taskId) throw new Error(`Create failed: HTTP ${response.status}, code ${data.code}`)
    return data.data.taskId
  }
  throw new Error('KIE rate limit persisted after five spaced attempts')
}

async function waitForTask(taskId) {
  for (let attempt = 0; attempt < 70; attempt += 1) {
    try {
      const { response, data } = await api(`https://api.kie.ai/api/v1/jobs/recordInfo?taskId=${encodeURIComponent(taskId)}`)
      if (response.ok && data.code === 200 && data.data) {
        const task = data.data
        if (task.state === 'success') return task
        if (task.state === 'fail' || task.state === 'failed') {
          const failure = new Error(task.failMsg || `Generation failed: ${task.failCode}`)
          failure.terminal = true
          failure.creditsConsumed = Number(task.creditsConsumed) || 0
          throw failure
        }
      }
    } catch (error) {
      if (String(error.message).startsWith('Generation failed')) throw error
    }
    await sleep(3500)
  }
  throw new Error('Task polling timed out; resume will reuse the saved task ID')
}

async function download(url, out) {
  fs.mkdirSync(path.dirname(out), { recursive: true })
  for (let attempt = 0; attempt < 4; attempt += 1) {
    try {
      const { response, data } = await api('https://api.kie.ai/api/v1/common/download-url', { method: 'POST', body: JSON.stringify({ url }) })
      if (!response.ok || !data.data) throw new Error('No download URL returned')
      const file = await fetch(data.data)
      if (!file.ok) throw new Error(`Audio download HTTP ${file.status}`)
      const bytes = Buffer.from(await file.arrayBuffer())
      if (bytes.length < 1000) throw new Error('Downloaded audio is unexpectedly small')
      fs.writeFileSync(`${out}.part`, bytes)
      fs.renameSync(`${out}.part`, out)
      return bytes.length
    } catch (error) {
      if (attempt === 3) throw error
      await sleep(1500 * (attempt + 1))
    }
  }
}

let lastCreate = 0
async function throttleCreate() {
  const wait = Math.max(0, 560 - (Date.now() - lastCreate))
  if (wait) await sleep(wait)
  lastCreate = Date.now()
}

async function processSpeech(item) {
  const entry = state.speech[item.id] ?? { text: item.text, src: item.src, kind: item.kind }
  state.speech[item.id] = entry
  if (entry.status === 'success' && fs.existsSync(item.out)) return 'exists'
  if (entry.status === 'success' && entry.resultUrl) {
    entry.bytes = await download(entry.resultUrl, item.out)
    persist()
    return 'restored'
  }
  if (!entry.taskId) {
    await throttleCreate()
    entry.taskId = await createTask(item.body)
    entry.status = 'created'
    persist()
  }
  const task = await waitForTask(entry.taskId)
  const result = typeof task.resultJson === 'string' ? JSON.parse(task.resultJson) : task.resultJson
  const url = result?.resultUrls?.[0]
  if (!url) throw new Error('Speech task returned no audio URL')
  entry.resultUrl = url
  entry.bytes = await download(url, item.out)
  entry.status = 'success'
  entry.creditsConsumed = task.creditsConsumed
  delete entry.error
  persist()
  return 'generated'
}

async function processSong(item) {
  const entry = state.songs[item.id] ?? { src: item.src }
  state.songs[item.id] = entry
  if (entry.status === 'success' && fs.existsSync(item.out)) return 'exists'
  if (entry.status === 'success' && entry.resultUrl) {
    entry.bytes = await download(entry.resultUrl, item.out)
    persist()
    return 'restored'
  }
  if (!entry.taskId) {
    await throttleCreate()
    entry.taskId = await createTask(item.body)
    entry.status = 'created'
    persist()
  }
  const task = await waitForTask(entry.taskId)
  const result = typeof task.resultJson === 'string' ? JSON.parse(task.resultJson) : task.resultJson
  const tracks = result?.data ?? result?.resultObject?.lyricsData ?? task.response?.data ?? task.response?.resultObject?.lyricsData
  if (!tracks?.[0]?.audio_url) throw new Error('Music task returned no audio URL')
  entry.resultUrl = tracks[0].audio_url
  entry.alternateUrl = tracks[1]?.audio_url
  entry.alternateTaskAudioId = tracks[1]?.id
  entry.duration = tracks[0].duration
  entry.bytes = await download(entry.resultUrl, item.out)
  entry.status = 'success'
  entry.creditsConsumed = task.creditsConsumed
  delete entry.error
  persist()
  return 'generated'
}

const recoverOnly = process.argv.includes('--recover-only')
const speechOnly = process.argv.includes('--speech-only')
const pendingSongs = speechOnly ? [] : songItems.filter((item) => state.songs[item.id]?.status !== 'success' || !fs.existsSync(item.out))
const pendingSpeech = speech.filter((item) => (state.speech[item.id]?.status !== 'success' || !fs.existsSync(item.out)) && (!recoverOnly || state.speech[item.id]?.taskId))
const estimatedSpeech = pendingSpeech.filter((item) => !state.speech[item.id]?.taskId).reduce((sum, item) => sum + Math.ceil(item.text.length * 0.0112 * 100) / 100, 0)
const estimatedSongs = pendingSongs.filter((item) => !state.songs[item.id]?.taskId).length * 12
const estimatedTotal = Math.round((estimatedSpeech + estimatedSongs) * 100) / 100
const balanceResponse = await api('https://api.kie.ai/api/v1/chat/credit')
const balance = Number(balanceResponse.data.data)
if (!Number.isFinite(balance)) throw new Error('Could not read the KIE balance')
console.log(JSON.stringify({ balance, pendingSongs: pendingSongs.length, pendingSpeech: pendingSpeech.length, estimatedTotal }, null, 2))
if (estimatedTotal > balance) throw new Error(`Insufficient credits: approximately ${estimatedTotal} required, ${balance} available`)

let cursor = 0
let completed = 0
let failed = 0
const work = [...pendingSongs.map((item) => ({ type: 'song', item })), ...pendingSpeech.map((item) => ({ type: 'speech', item }))]
const total = work.length
async function worker() {
  while (cursor < work.length) {
    const current = work[cursor]
    cursor += 1
    try {
      const result = current.type === 'song' ? await processSong(current.item) : await processSpeech(current.item)
      completed += 1
      console.log(`[${completed + failed}/${total}] ${current.type} ${current.item.id}: ${result}`)
      if ((completed + failed) % 20 === 0) writeManifest()
    } catch (error) {
      failed += 1
      const target = current.type === 'song' ? state.songs[current.item.id] : state.speech[current.item.id]
      if (error.terminal && error.creditsConsumed === 0) target.taskId = undefined
      target.status = target.taskId ? 'error' : 'review'
      target.error = error.message
      persist()
      console.error(`[${completed + failed}/${total}] ${current.type} ${current.item.id}: ${error.message}`)
    }
  }
}
await Promise.all(Array.from({ length: 3 }, () => worker()))
writeManifest()
persist()
const finalBalance = await api('https://api.kie.ai/api/v1/chat/credit')
console.log(JSON.stringify({ completed, failed, balanceAfter: finalBalance.data.data }, null, 2))
if (failed) process.exitCode = 2
