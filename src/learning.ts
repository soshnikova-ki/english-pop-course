import { localWordAudio, type Lesson } from './course.ts'

export type Exercise = {
  id: string
  kind: 'choice' | 'listen' | 'order'
  prompt: string
  hint?: string
  options: string[]
  correct: string
  explanation: string
  audioText?: string
  audioSrc?: string
  word?: string
}
export type WordStat = { correct: number; wrong: number; box: number; due: string }
export type LessonResult = { score: number; total: number; percent: number; stars: number; completedAt: string; seconds: number }
export type Attempt = { lessonId: number; percent: number; completedAt: string }
export type Progress = {
  name: string
  highestUnlocked: number
  completed: Record<string, LessonResult>
  wordStats: Record<string, WordStat>
  attempts: Attempt[]
  totalSeconds: number
}

export const initialProgress: Progress = {
  name: 'POP learner', highestUnlocked: 1, completed: {}, wordStats: {}, attempts: [], totalSeconds: 0,
}

export function freshProgress(name = 'Ученик 1'): Progress {
  return { ...initialProgress, name, completed: {}, wordStats: {}, attempts: [] }
}

export function normalizeProgress(value?: Partial<Progress>): Progress {
  const parsed = value ?? {}
  return {
    ...freshProgress(parsed.name),
    ...parsed,
    completed: parsed.completed ?? {},
    wordStats: parsed.wordStats ?? {},
    attempts: parsed.attempts ?? [],
    totalSeconds: Math.max(0, Number(parsed.totalSeconds) || 0),
    highestUnlocked: Math.min(72, Math.max(1, Number(parsed.highestUnlocked) || 1)),
  }
}

export function loadProgress(): Progress {
  try {
    const saved = localStorage.getItem('english-pop-progress-v1')
    return saved ? normalizeProgress(JSON.parse(saved) as Partial<Progress>) : freshProgress()
  } catch {
    return freshProgress()
  }
}

function rotate<T>(items: T[], amount: number): T[] {
  const offset = amount % items.length
  return [...items.slice(offset), ...items.slice(0, offset)]
}

const grammarDistractors: Record<string, string[]> = {
  is: ['are', 'am'], are: ['is', 'am'], am: ['is', 'are'],
  can: ['cans', 'to can'], 'can’t': ['don’t', 'doesn’t'],
  do: ['does', 'is'], does: ['do', 'is'], 'don’t': ['doesn’t', 'didn’t'], 'doesn’t': ['don’t', 'didn’t'],
  should: ['shoulds', 'should to'], must: ['musts', 'must to'], could: ['coulds', 'could to'], will: ['wills', 'will to'],
  was: ['were', 'is'], were: ['was', 'are'], going: ['goes', 'go'],
  on: ['in', 'under'], in: ['on', 'at'], at: ['in', 'on'], under: ['on', 'between'],
  my: ['me', 'I'], this: ['these', 'those'], these: ['this', 'that'], those: ['that', 'this'],
  to: ['for', 'of'], from: ['of', 'at'], with: ['by', 'of'], and: ['but', 'or'], because: ['so', 'why'], than: ['then', 'that'],
}

function clozeFor(lesson: Lesson): Exercise {
  const tokens = lesson.sentence.split(/\s+/)
  const targetIndex = tokens.findIndex((token) => grammarDistractors[token.toLowerCase().replace(/[.,!?]/g, '')])
  const fallbackIndex = tokens.reduce((best, token, index) => token.length > tokens[best].length ? index : best, 0)
  const index = targetIndex >= 0 ? targetIndex : fallbackIndex
  const correct = tokens[index]
  const key = correct.toLowerCase().replace(/[.,!?]/g, '')
  const hasPunctuation = /[.,!?]$/.test(correct)
  const alternatives = grammarDistractors[key] ?? lesson.words.filter((word) => word.en.toLowerCase() !== key).slice(0, 2).map((word) => word.en)
  const options = [correct, ...alternatives.map((option) => hasPunctuation && !/[.,!?]$/.test(option) ? `${option}${correct.slice(-1)}` : option)]
  const display = tokens.map((token, tokenIndex) => tokenIndex === index ? '_____' : token).join(' ')
  return {
    id: `${lesson.id}-cloze`, kind: 'choice', prompt: 'Вставь пропущенное слово', hint: display,
    options: rotate(options, lesson.id + 1), correct,
    explanation: `${lesson.sentence}. ${lesson.rule.explanation}`,
  }
}

export function buildExercises(lesson: Lesson): Exercise[] {
  const meaningWord = lesson.words[0]
  const listeningWord = lesson.words[1]
  const dialogueLine = lesson.dialogue[1]
  const dialogueOptions = Array.from(new Set(lesson.dialogue.map((line) => line.ru)))
  const readingCorrect = lesson.reading.options[lesson.reading.answer]
  const tokens = lesson.sentence.split(/\s+/)
  const listenAudio = localWordAudio.has(listeningWord.en) ? `./audio/words/${listeningWord.en}.mp3` : undefined
  return [
    {
      id: `${lesson.id}-meaning`, kind: 'choice', prompt: 'Что означает это слово?', hint: meaningWord.en,
      options: rotate(lesson.words.slice(0, 4).map((word) => word.ru), lesson.id), correct: meaningWord.ru,
      explanation: `${meaningWord.en} — ${meaningWord.ru}. Прослушай ещё раз и повтори.`, word: meaningWord.en,
    },
    {
      id: `${lesson.id}-listen`, kind: 'listen', prompt: 'Прослушай и выбери слово', audioText: listeningWord.en, audioSrc: listenAudio,
      options: rotate(lesson.words.slice(1, 5).map((word) => word.en), lesson.id + 1), correct: listeningWord.en,
      explanation: `Ты услышал(а): ${listeningWord.en} — ${listeningWord.ru}.`, word: listeningWord.en,
    },
    {
      id: `${lesson.id}-reading`, kind: 'choice', prompt: lesson.reading.question, hint: 'Ответ найдётся в тексте урока',
      options: rotate(lesson.reading.options, lesson.id + 2), correct: readingCorrect,
      explanation: `${readingCorrect}. Перечитай ключевое предложение в тексте «${lesson.reading.title}».`,
    },
    clozeFor(lesson),
    {
      id: `${lesson.id}-order`, kind: 'order', prompt: 'Собери предложение по порядку', hint: 'Нажимай на слова. Можно начать заново.',
      options: rotate(tokens, lesson.id + 2), correct: lesson.sentence, explanation: `${lesson.sentence}. Прослушай образец и повтори целиком.`,
      audioText: lesson.sentence,
    },
    {
      id: `${lesson.id}-dialogue`, kind: 'choice', prompt: 'Выбери правильный перевод реплики', hint: dialogueLine.en,
      options: rotate(dialogueOptions, lesson.id + 1), correct: dialogueLine.ru,
      explanation: `${dialogueLine.en} — ${dialogueLine.ru}. Сыграй эту реплику с выражением.`,
    },
  ]
}

export function updateWordStat(stat: WordStat | undefined, isCorrect: boolean): WordStat {
  const current = stat ?? { correct: 0, wrong: 0, box: 0, due: new Date().toISOString() }
  const intervals = [0, 1, 3, 7, 14, 30]
  const box = isCorrect ? Math.min(5, current.box + 1) : Math.max(0, current.box - 1)
  const due = new Date()
  due.setDate(due.getDate() + intervals[box])
  return {
    correct: current.correct + (isCorrect ? 1 : 0),
    wrong: current.wrong + (isCorrect ? 0 : 1),
    box,
    due: isCorrect ? due.toISOString() : new Date().toISOString(),
  }
}

export function normalizeSpeech(value: string) {
  return value.toLowerCase().replace(/[.,!?;:"'’]/g, '').replace(/\s+/g, ' ').trim()
}

export function speechMatch(expected: string, actual: string) {
  const expectedWords = normalizeSpeech(expected).split(' ').filter(Boolean)
  const actualWords = new Set(normalizeSpeech(actual).split(' ').filter(Boolean))
  if (!expectedWords.length || !actualWords.size) return 0
  return Math.round(expectedWords.filter((word) => actualWords.has(word)).length / expectedWords.length * 100)
}

