import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type FormEvent } from 'react'
import {
  ArrowLeft, ArrowRight, Award, BarChart3, BookOpen, Calendar, Check, ChevronRight,
  Clock, Eye, EyeOff, Headphones, HelpCircle, Home, Lightbulb, ListChecks,
  Lock, LogOut, Menu, MessageCircle, Mic, Music2, Pause, Play, Plus, Printer, Repeat2, RotateCcw,
  ShieldCheck, Sparkles, Star, Target, Trophy, User, Volume2, VolumeX, X,
} from 'lucide-react'
import { levels, lessons, localWordAudio, totalWords, type Lesson } from './course'
import {
  buildExercises, freshProgress, speechMatch,
  updateWordStat, type Progress, type WordStat,
} from './learning'
import {
  createLearner, createParentPin, loadAccounts, parentPinExists, saveAccounts, verifyParentPin,
  type AccountsState,
} from './accounts'
import { generatedSongs, generatedSpeech } from './generated-media'
import { getLessonSong } from './songs'
import { getPhonics } from './phonics'
import { getGrammarGuide } from './grammar'
import { alphabet } from './alphabet'
import './App.css'

type View = 'home' | 'lesson' | 'review' | 'progress' | 'parent' | 'music'
type AudioControls = {
  rate: number
  setRate: (rate: number) => void
  activeKey: string | null
  playFile: (src: string, key: string) => void
  stop: () => void
}

type SoundButtonProps = {
  text: string
  src?: string
  audio: AudioControls
  label?: string
  compact?: boolean
  className?: string
}

function SoundButton({ text, src, audio, label = 'Прослушать', compact = false, className = '' }: SoundButtonProps) {
  const audioSrc = src ?? generatedSpeech[text]
  const key = audioSrc ?? `speech-${text}`
  const active = audio.activeKey === key
  if (!audioSrc) return <button type="button" className={`sound-button unavailable ${compact ? 'compact' : ''} ${className}`} disabled title="Локальная запись Sarah пока не добавлена" aria-label={`Запись Sarah пока недоступна: ${text}`}><VolumeX size={18} aria-hidden="true" />{!compact && <span>Нет записи Sarah</span>}</button>
  return (
    <button
      type="button"
      className={`sound-button ${compact ? 'compact' : ''} ${active ? 'is-playing' : ''} ${className}`}
      onClick={() => audio.playFile(audioSrc, key)}
      aria-label={`${label}: ${text}`}
    >
      {active ? <Pause size={18} aria-hidden="true" /> : <Volume2 size={18} aria-hidden="true" />}
      {!compact && <span>{active ? 'Пауза' : label}</span>}
    </button>
  )
}

function RateControl({ audio, dark = false }: { audio: AudioControls; dark?: boolean }) {
  return (
    <div className={`rate-control ${dark ? 'dark' : ''}`} aria-label="Скорость воспроизведения">
      <button type="button" className={audio.rate === 0.85 ? 'active' : ''} onClick={() => audio.setRate(0.85)} aria-pressed={audio.rate === 0.85}>0.85×</button>
      <button type="button" className={audio.rate === 1 ? 'active' : ''} onClick={() => audio.setRate(1)} aria-pressed={audio.rate === 1}>1×</button>
    </div>
  )
}

function LevelIcon({ level, size = 26 }: { level: number; size?: number }) {
  const props = { size, 'aria-hidden': true as const }
  if (level === 1) return <Volume2 {...props} />
  if (level === 2) return <BookOpen {...props} />
  if (level === 3) return <ListChecks {...props} />
  if (level === 4) return <MessageCircle {...props} />
  if (level === 5) return <Lightbulb {...props} />
  return <Mic {...props} />
}

function Stars({ count, small = false }: { count: number; small?: boolean }) {
  return <span className={`stars ${small ? 'small' : ''}`} aria-label={`${count} из 3 звёзд`}>{[1, 2, 3].map((star) => <Star key={star} size={small ? 13 : 20} fill={star <= count ? 'currentColor' : 'none'} aria-hidden="true" />)}</span>
}

function plural(count: number, forms: [string, string, string]) {
  const mod100 = Math.abs(count) % 100
  const mod10 = mod100 % 10
  if (mod100 >= 11 && mod100 <= 19) return forms[2]
  if (mod10 === 1) return forms[0]
  if (mod10 >= 2 && mod10 <= 4) return forms[1]
  return forms[2]
}

function ProgressBar({ value, color = '#ff5c9a', label }: { value: number; color?: string; label?: string }) {
  return <div className="progress-track" role="progressbar" aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={100} aria-label={label}><span style={{ width: `${Math.min(100, Math.max(0, value))}%`, background: color }} /></div>
}

function ProfilePicker({ accounts, onClose, onSwitch, onAdd, onParent }: {
  accounts: AccountsState
  onClose: () => void
  onSwitch: (id: string) => void
  onAdd: (name: string) => boolean
  onParent: () => void
}) {
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (name.trim().length < 2) { setError('Введите имя или короткий позывной — минимум 2 символа.'); return }
    if (!onAdd(name)) { setError('Такой профиль уже есть. Выберите его из списка.'); return }
    setName('')
    setError('')
  }
  return <div className="modal-backdrop" onClick={onClose}><section className="profile-dialog" role="dialog" aria-modal="true" aria-labelledby="profile-title" onClick={(event) => event.stopPropagation()}>
    <div className="dialog-heading"><div><span className="section-number">ОДНО УСТРОЙСТВО · РАЗНЫЕ МАРШРУТЫ</span><h2 id="profile-title">Кто сегодня занимается?</h2><p>У каждого профиля свои уроки, звёзды, сложные слова и время занятий.</p></div><button type="button" className="icon-button" onClick={onClose} aria-label="Закрыть выбор профиля"><X /></button></div>
    <div className="profile-list">{accounts.profiles.map((profile) => {
      const result = accounts.progressById[profile.id]
      const done = Object.keys(result?.completed ?? {}).length
      return <button type="button" key={profile.id} className={`profile-choice ${profile.id === accounts.activeId ? 'active' : ''}`} onClick={() => onSwitch(profile.id)}><span className="profile-avatar" style={{ background: profile.color }}>{profile.name.slice(0, 1).toUpperCase()}</span><span><strong>{profile.name}</strong><small>{done} {plural(done, ['урок', 'урока', 'уроков'])} · {Object.keys(result?.wordStats ?? {}).length} слов в работе</small></span>{profile.id === accounts.activeId ? <Check /> : <ChevronRight />}</button>
    })}</div>
    <form className="add-profile" onSubmit={submit}><label htmlFor="new-profile">Новый ученик</label><div><input id="new-profile" value={name} onChange={(event) => setName(event.target.value)} placeholder="Имя или позывной" maxLength={20} autoComplete="off" /><button type="submit" className="button button-ink"><Plus size={18} /> Добавить</button></div>{error && <p className="form-error" role="alert">{error}</p>}<small>Не нужны фамилия, почта или другие личные данные.</small></form>
    <button type="button" className="adult-entry-wide" onClick={onParent}><ShieldCheck size={22} /><span><strong>Отдельный вход для взрослого</strong><small>Результаты и методические материалы защищены PIN-кодом.</small></span><ChevronRight /></button>
  </section></div>
}

function ParentGate({ onUnlock, onBack }: { onUnlock: () => void; onBack: () => void }) {
  const [setup] = useState(() => !parentPinExists())
  const [pin, setPin] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setError('')
    if (!/^\d{6}$/.test(pin)) { setError('PIN-код должен состоять ровно из 6 цифр.'); return }
    if (setup && pin !== confirmation) { setError('PIN-коды не совпадают. Проверьте оба поля.'); return }
    setBusy(true)
    try {
      if (setup) { await createParentPin(pin); onUnlock(); return }
      if (await verifyParentPin(pin)) onUnlock()
      else { setError('Неверный PIN-код. Попробуйте ещё раз.'); setPin('') }
    } catch {
      setError('Браузер не смог защитить PIN. Откройте курс в актуальном Chrome, Edge или Safari.')
    } finally { setBusy(false) }
  }
  return <main id="main-content" className="simple-page page-shell parent-gate-page"><section className="parent-gate">
    <div className="gate-visual"><ShieldCheck size={54} /><span>PRIVATE ACCESS</span><h1>Только для взрослого.</h1><p>Прогресс всех детей, методическая программа и рекомендации находятся за отдельным входом.</p><button type="button" className="back-button" onClick={onBack}><ArrowLeft size={18} /> Вернуться к урокам</button></div>
    <form className="gate-form" onSubmit={submit}><span className="section-number">{setup ? 'ПЕРВЫЙ ЗАПУСК' : 'ВХОД ВЗРОСЛОГО'}</span><h2>{setup ? 'Создайте PIN-код' : 'Введите PIN-код'}</h2><p>{setup ? 'Шесть цифр, которые ребёнок не сможет угадать. Сам PIN нигде не сохраняется — только его защищённый хеш.' : 'Кабинет останется открытым только до выхода или перезагрузки страницы.'}</p>
      <label htmlFor="parent-pin">6-значный PIN</label><input id="parent-pin" type="password" inputMode="numeric" autoComplete={setup ? 'new-password' : 'current-password'} value={pin} onChange={(event) => setPin(event.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="••••••" maxLength={6} autoFocus />
      {setup && <><label htmlFor="parent-pin-confirm">Повторите PIN</label><input id="parent-pin-confirm" type="password" inputMode="numeric" autoComplete="new-password" value={confirmation} onChange={(event) => setConfirmation(event.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="••••••" maxLength={6} /></>}
      {error && <p className="form-error" role="alert">{error}</p>}<button type="submit" className="button button-ink full" disabled={busy}>{busy ? 'Проверяю…' : setup ? 'Создать и войти' : 'Открыть кабинет'}<ArrowRight size={18} /></button><small>Локальная защита для общего семейного устройства, не серверная учётная запись.</small>
    </form>
  </section></main>
}

function HomeView({ progress, onStart, onNavigate, selectedLevel, onSelectLevel }: {
  progress: Progress
  onStart: (id: number) => void
  onNavigate: (view: View) => void
  selectedLevel: number
  onSelectLevel: (level: number) => void
}) {
  const current = lessons[Math.min(progress.highestUnlocked, 72) - 1]
  const completedCount = Object.keys(progress.completed).length
  const stars = Object.values(progress.completed).reduce((sum, result) => sum + result.stars, 0)
  const currentLevel = levels[selectedLevel - 1]
  const selectedLessons = lessons.filter((lesson) => lesson.level === selectedLevel)
  const practicedWords = Object.keys(progress.wordStats).length
  const [now] = useState(() => Date.now())
  const dueWords = Object.values(progress.wordStats).filter((word) => word.wrong > 0 || new Date(word.due).getTime() <= now).length

  return (
    <main id="main-content">
      <section className="home-hero page-shell">
        <div className="hero-copy">
          <div className="eyebrow"><span>Курс на учебный год</span><span>10–12 лет · с нуля до A1</span></div>
          <h1>Английский,<br />который <em>звучит.</em></h1>
          <p className="hero-lead">72 урока, в которых ребёнок не просто выбирает ответы, а учится читать, понимать, говорить и создавать свои истории.</p>
          <div className="hero-actions">
            <button className="button button-ink" type="button" onClick={() => onStart(current.id)}><Play size={19} fill="currentColor" />{completedCount ? 'Продолжить курс' : 'Начать первый урок'}<ArrowRight size={19} /></button>
          </div>
          <div className="hero-facts" aria-label="Параметры курса"><span><b>36</b> недель</span><span><b>6</b> уровней</span><span><b>72</b> урока</span><span><b>{totalWords}</b> карточек</span></div>
        </div>
        <div className="hero-stage" aria-label="Следующий урок">
          <div className="stage-star"><Sparkles size={30} /></div>
          <div className="record-disc"><span>ENGLISH<br />POP!</span></div>
          <div className="next-ticket">
            <div className="ticket-top"><span>NEXT TRACK</span><span>{String(current.id).padStart(2, '0')} / 72</span></div>
            <div className="ticket-icon"><LevelIcon level={current.level} size={32} /></div>
            <p className="ticket-level">LEVEL {String(current.level).padStart(2, '0')} · {current.focus}</p>
            <h2>{current.title}</h2>
            <p>{current.goal}</p>
            <div className="ticket-bottom"><span><Clock size={16} /> {current.minutes} минут</span><button type="button" onClick={() => onStart(current.id)} aria-label={`Открыть урок ${current.title}`}><ArrowRight /></button></div>
          </div>
          <span className="stage-caption">LEARN IT · PLAY IT · SING IT · SPEAK IT</span>
        </div>
      </section>

      <section className="progress-ribbon page-shell" aria-label="Мой прогресс">
        <div><span className="ribbon-label">МОЙ МАРШРУТ</span><strong>{completedCount} из 72 уроков</strong></div>
        <div className="ribbon-progress"><ProgressBar value={completedCount / 72 * 100} label="Пройдено курса" /><span>{Math.round(completedCount / 72 * 100)}%</span></div>
        <div className="ribbon-stat"><Star size={21} /><span><b>{stars}</b> звёзд</span></div>
        <div className="ribbon-stat"><BookOpen size={21} /><span><b>{practicedWords}</b> слов в работе</span></div>
        <button className="review-link" type="button" onClick={() => onNavigate('review')}><Repeat2 size={20} /><span>Повторение<small>{dueWords ? `${dueWords} к повторению` : 'короткая тренировка'}</small></span><ChevronRight size={18} /></button>
      </section>

      <section className="course-section page-shell">
        <div className="section-heading"><div><span className="section-number">01 / ТВОЙ ПУТЬ</span><h2>Шесть уровней.<br />Один уверенный результат.</h2></div><p>Два новых урока в неделю и два коротких повторения. Следующий урок открывается после проверки от 80% и устной миссии.</p></div>
        <div className="level-albums">
          {levels.map((level) => {
            const done = lessons.filter((lesson) => lesson.level === level.id && progress.completed[lesson.id]).length
            return <button key={level.id} type="button" className={`level-album ${selectedLevel === level.id ? 'selected' : ''}`} style={{ '--level-color': level.color } as CSSProperties} onClick={() => onSelectLevel(level.id)} aria-pressed={selectedLevel === level.id}>
              <span className="album-top"><span>LEVEL {String(level.id).padStart(2, '0')}</span><LevelIcon level={level.id} /></span>
              <strong>{level.name}</strong><span className="album-ru">{level.ru}</span>
              <span className="album-bottom"><span>{done}/12</span><span className="mini-disc" /></span>
            </button>
          })}
        </div>

        <div className="level-detail" style={{ '--level-color': currentLevel.color } as CSSProperties}>
          <div className="level-intro">
            <span className="level-stamp">LEVEL {String(selectedLevel).padStart(2, '0')}</span>
            <h3>{currentLevel.name}</h3><h4>{currentLevel.ru}</h4>
            <p>{currentLevel.outcome}</p>
            <div className="project-note"><Trophy size={20} /><span>Финальный проект<strong>{currentLevel.project}</strong></span></div>
            {selectedLevel > 1 && lessons[(selectedLevel - 1) * 12 - 1] && !progress.completed[(selectedLevel - 1) * 12] && progress.highestUnlocked < (selectedLevel - 1) * 12 + 1 && <p className="locked-note"><Lock size={15} /> Откроется после предыдущего уровня</p>}
          </div>
          <div className="lesson-list">
            {selectedLessons.map((lesson) => {
              const result = progress.completed[lesson.id]
              const unlocked = lesson.id <= progress.highestUnlocked
              return <button type="button" key={lesson.id} className={`lesson-row ${result ? 'completed' : ''} ${lesson.id === current.id ? 'current' : ''}`} disabled={!unlocked} onClick={() => onStart(lesson.id)}>
                <span className="lesson-number">{result ? <Check size={18} /> : !unlocked ? <Lock size={16} /> : String(lesson.lessonInLevel).padStart(2, '0')}</span>
                <span className="lesson-row-main"><strong>{lesson.title}</strong><small>{lesson.ru} · {lesson.focus}</small></span>
                <span className="lesson-time">{result ? <Stars count={result.stars} small /> : `${lesson.minutes} мин`}</span><ChevronRight size={18} />
              </button>
            })}
          </div>
        </div>
      </section>

      <section className="method-section page-shell">
        <div className="method-title"><span className="section-number">02 / КАК ЗАНИМАТЬСЯ</span><h2>Маленький ритм.<br />Большой прогресс.</h2></div>
        <div className="week-track">
          <div><span>ДЕНЬ 1</span><BookOpen /><strong>Новый урок</strong><p>Слова, правило, чтение и диалог.</p></div>
          <div><span>ДЕНЬ 2</span><Repeat2 /><strong>10 минут повторения</strong><p>Только то, что уже начинает забываться.</p></div>
          <div><span>ДЕНЬ 3</span><MessageCircle /><strong>Новый урок</strong><p>Новая тема и разговорная миссия.</p></div>
          <div><span>ДЕНЬ 4</span><Mic /><strong>Говорим и поём</strong><p>Ритм, караоке и собственные фразы.</p></div>
        </div>
        <div className="method-footer"><p><strong>Реалистичная цель:</strong> базовый A1 при регулярных занятиях и самостоятельной практике. Приложение не заменяет живое общение, а помогает сделать его системным.</p></div>
      </section>
    </main>
  )
}

function GrammarConstructor({ lesson, onPractice }: { lesson: Lesson; onPractice: () => void }) {
  const guide = getGrammarGuide(lesson)
  return <section className="grammar-constructor">
    <div className="grammar-heading"><span className="section-number">SENTENCE BUILDER</span><h2>Как собрано предложение?</h2><p>Не переводим по одному слову. Смотрим на роль каждого блока и на время действия.</p></div>
    <div className="formula-blocks" aria-label={`Конструкция: ${lesson.sentence}`}>{guide.blocks.map((block, index) => <div className="formula-block-wrap" key={`${block.text}-${index}`}><div className="formula-block"><strong>{block.text}</strong><span>{block.role}</span></div>{index < guide.blocks.length - 1 && <Plus size={16} aria-hidden="true" />}</div>)}</div>
    <div className="tense-panel"><span>ВРЕМЯ И ФОРМА</span><h3>{guide.tense}</h3><strong>{guide.marker}</strong><p>{guide.why}</p></div>
    <div className="grammar-transform"><div><MessageCircle size={20} /><strong>Как задать вопрос?</strong><p>{guide.question}</p></div><div><X size={20} /><strong>Как сказать «не»?</strong><p>{guide.negative}</p></div></div>
    <div className="grammar-practice"><ListChecks size={21} /><p>Та же фраза ждёт в игровом конструкторе на этапе «Практика»: сначала понимаем формулу, затем собираем её сами.</p><button type="button" className="button button-ink small" onClick={onPractice}>Собрать предложение <ArrowRight size={17} /></button></div>
  </section>
}

function AlphabetStation({ audio }: { audio: AudioControls }) {
  return <section className="alphabet-station">
    <div className="alphabet-heading"><div><span className="section-number">FIRST STEP · A–Z</span><h2>Буква. Её имя. Её звук.</h2><p>Имя буквы помогает произнести слово по буквам, а основной звук помогает читать. Слушай Sarah: сначала буква, затем слово-пример.</p></div><span className="alphabet-badge">26 букв</span></div>
    <div className="alphabet-grid">{alphabet.map((item) => <article className="alphabet-card" key={item.letter}>
      <div className="alphabet-letter"><strong>{item.letter}</strong><span>{item.nameRu} · {item.nameIpa}</span></div>
      <div className="alphabet-sound">Основной звук <b>{item.sound}</b><span>как в <strong>{item.word}</strong></span></div>
      <div className="alphabet-audio"><SoundButton text={item.prompt} audio={audio} label={`Sarah · ${item.letter} + ${item.word}`} /><SoundButton text={item.word} audio={audio} compact label={`Слово ${item.word}`} /></div>
    </article>)}</div>
    <div className="alphabet-note"><BookOpen size={20} /><p><strong>Не нужно зубрить алфавит отдельно от чтения.</strong> Повторяй имя и звук, затем возвращайся к словам. У буквы может быть больше одного звука — следующие правила покажут их на конкретных словах.</p></div>
  </section>
}

function SoundGame({ lesson, audio, onRecordWord }: { lesson: Lesson; audio: AudioControls; onRecordWord: (word: string, correct: boolean) => void }) {
  const gameWords = useMemo(() => {
    const source = lesson.words.filter((word) => /^[A-Za-z]+$/.test(word.en) && word.en.length > 2)
    const selected: typeof lesson.words = []
    for (let step = 0; step < source.length && selected.length < 3; step += 1) {
      const word = source[(lesson.id + step * 2) % source.length]
      if (!selected.includes(word)) selected.push(word)
    }
    return selected
  }, [lesson])
  const [round, setRound] = useState(0)
  const [order, setOrder] = useState<number[]>([])
  const [status, setStatus] = useState<'playing' | 'correct' | 'wrong' | 'done'>('playing')
  const [hint, setHint] = useState(false)
  const [firstTry, setFirstTry] = useState(true)
  const [firstTryScore, setFirstTryScore] = useState(0)
  const currentWord = gameWords[round]
  const info = currentWord ? getPhonics(currentWord.en) : null
  const optionEntries = info?.chunks.map((chunk, index) => ({ chunk, index })) ?? []
  const offset = info?.chunks.length ? (lesson.id + round) % info.chunks.length : 0
  const options = [...optionEntries.slice(offset), ...optionEntries.slice(0, offset)]
  const selectedText = info ? order.map((index) => info.chunks[index]).join('') : ''
  const correctText = info?.chunks.join('') ?? ''

  if (!currentWord || !info) return null
  const check = () => {
    if (selectedText === correctText) {
      setStatus('correct')
      onRecordWord(currentWord.en, true)
      if (firstTry) setFirstTryScore((score) => score + 1)
    } else {
      setStatus('wrong')
      setFirstTry(false)
      onRecordWord(currentWord.en, false)
    }
  }
  const next = () => {
    if (round === gameWords.length - 1) { setStatus('done'); return }
    setRound((value) => value + 1)
    setOrder([])
    setStatus('playing')
    setHint(false)
    setFirstTry(true)
  }
  const restart = () => {
    setRound(0)
    setOrder([])
    setStatus('playing')
    setHint(false)
    setFirstTry(true)
    setFirstTryScore(0)
  }

  return <section className="sound-game">
    <div className="sound-game-heading"><div><span className="section-number">SOUND LAB · ИГРА</span><h2>Собери слово по звукам.</h2><p>Слушай Sarah, соединяй буквенные блоки и открывай правило. Ошибку можно исправить сразу.</p></div><span className="game-round">{Math.min(round + 1, gameWords.length)} / {gameWords.length}</span></div>
    {status === 'done' ? <div className="game-complete"><Award size={37} /><h3>Слух и буквы — одна команда!</h3><p>С первой попытки: {firstTryScore} из {gameWords.length}. Повтори игру или вернись к карточкам.</p><button type="button" className="button button-paper" onClick={restart}><RotateCcw size={17} /> Играть ещё раз</button></div> : <>
      <div className="sound-game-task"><span>{currentWord.ru}</span><SoundButton text={currentWord.en} audio={audio} label="Слушать слово · Sarah" className="big-sound" /><button type="button" className="hint-button" onClick={() => setHint((value) => !value)}><Lightbulb size={16} />{hint ? info.sound : 'Подсказка о звуке'}</button></div>
      <div className={`sound-answer ${status}`} aria-label="Собранное слово">{order.length ? order.map((index, position) => <button type="button" key={`${index}-${position}`} disabled={status === 'correct'} onClick={() => setOrder((items) => items.filter((_, itemIndex) => itemIndex !== position))}>{info.chunks[index]}<X size={12} /></button>) : <span>Нажимай на блоки в правильном порядке…</span>}</div>
      <div className="sound-chunks">{options.map(({ chunk, index }) => <button type="button" key={`${chunk}-${index}`} disabled={status === 'correct' || order.includes(index)} onClick={() => { setOrder((items) => [...items, index]); setStatus('playing') }}>{chunk}</button>)}</div>
      {status === 'wrong' && <div className="sound-feedback wrong" role="status"><Lightbulb size={20} /><p><strong>Пока не совпало.</strong> Прослушай ещё раз, убери лишний блок или начни заново. Ничего страшного!</p><button type="button" onClick={() => { setOrder([]); setStatus('playing') }}>Сначала</button></div>}
      {status === 'correct' && <div className="sound-feedback good" role="status"><Check size={22} /><div><strong>{currentWord.en} · {info.ipa ?? info.sound}</strong><p><b>{info.focus}.</b> {info.why}</p></div></div>}
      <div className="game-controls"><button type="button" className="text-link" disabled={!order.length || status === 'correct'} onClick={() => setOrder([])}><RotateCcw size={15} /> Сбросить блоки</button>{status === 'correct' ? <button type="button" className="button button-ink small" onClick={next}>{round === gameWords.length - 1 ? 'Завершить игру' : 'Следующее слово'}<ArrowRight size={17} /></button> : <button type="button" className="button button-ink small" disabled={order.length !== info.chunks.length} onClick={check}>Проверить слово <Check size={17} /></button>}</div>
    </>}
  </section>
}

function LessonSong({ lesson, audio, expanded = false }: { lesson: Lesson; audio: AudioControls; expanded?: boolean }) {
  const file = generatedSongs[lesson.id]
  if (!file) return null
  const song = getLessonSong(lesson)
  return <section className="lesson-song" aria-label={`Песня урока ${song.title}`}>
    <div className="lesson-song-art"><Music2 size={31} /><span>LESSON SONG</span><strong>{lesson.title}</strong><small>SUNO V6 · FEMALE POP</small></div>
    <div className="lesson-song-player"><span className="section-number">SING IT · {String(lesson.id).padStart(2, '0')}</span><h2>{song.title}</h2><p>Слова и фразы именно этого урока — в короткой песне с женским вокалом.</p><audio controls preload="metadata" src={file.src}>Ваш браузер не поддерживает аудио.</audio><div className="song-controls"><RateControl audio={audio} /><span>{file.duration ? `${Math.round(file.duration)} секунд` : 'Локальный MP3'}</span></div><details open={expanded}><summary>Текст для караоке</summary><pre>{song.lyrics}</pre></details><div className="song-mission"><Mic size={18} /><span><strong>Музыкальная миссия</strong>Слушай → читай строки → пой припев → произнеси его без подсказки.</span></div></div>
  </section>
}

const lessonSteps = ['Старт', 'Слова', 'Правило', 'Диалог и текст', 'Практика', 'Финиш']

function LessonView({ lesson, progress, audio, onBack, onStart, onRecordWord, onFinishLesson }: {
  lesson: Lesson
  progress: Progress
  audio: AudioControls
  onBack: () => void
  onStart: (id: number) => void
  onRecordWord: (word: string, correct: boolean) => void
  onFinishLesson: (lesson: Lesson, score: number, total: number, seconds: number) => void
}) {
  const [step, setStep] = useState(0)
  const [translations, setTranslations] = useState(true)
  const [readingTranslation, setReadingTranslation] = useState(false)
  const [showAlphabet, setShowAlphabet] = useState(lesson.id === 1)
  const [practiceStarted, setPracticeStarted] = useState(false)
  const [practiceKey, setPracticeKey] = useState(0)
  const [summary, setSummary] = useState<{ score: number; total: number } | null>(null)
  const [startedAt] = useState(() => Date.now())
  const level = levels[lesson.level - 1]
  const percent = summary ? Math.round(summary.score / summary.total * 100) : 0
  const passed = percent >= 80
  const existing = progress.completed[lesson.id]

  const goToStep = (next: number) => {
    if (next === 5 && !summary && !existing) return
    if (next === 4) setPracticeStarted(true)
    audio.stop()
    setStep(next)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const finish = (score: number, total: number) => {
    const result = { score, total }
    setSummary(result)
    onFinishLesson(lesson, score, total, Math.max(1, Math.round((Date.now() - startedAt) / 1000)))
    setStep(5)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const retry = () => {
    setSummary(null)
    setPracticeKey((key) => key + 1)
    setPracticeStarted(true)
    setStep(4)
  }

  return (
    <main id="main-content" className="lesson-page" style={{ '--level-color': level.color } as CSSProperties}>
      <div className="lesson-topbar page-shell">
        <button type="button" className="back-button" onClick={onBack}><ArrowLeft size={18} /> К карте курса</button>
        <span>LEVEL {String(lesson.level).padStart(2, '0')} · УРОК {lesson.lessonInLevel} / 12</span>
        <button type="button" className="alphabet-toggle" aria-pressed={showAlphabet} onClick={() => { const next = step === 0 ? !showAlphabet : true; setShowAlphabet(next); if (step !== 0) goToStep(0) }}><BookOpen size={17} /> A–Z алфавит</button>
        <button type="button" className="print-button" onClick={() => window.print()}><Printer size={17} /> Тетрадь / PDF</button>
      </div>
      <header className="lesson-header page-shell">
        <div><span className="lesson-focus">{lesson.focus}</span><h1>{lesson.title}</h1><p>{lesson.ru}. {lesson.goal}</p></div>
        <div className="lesson-duration"><Clock size={20} /><strong>{lesson.minutes}</strong><span>минут</span></div>
      </header>
      <nav className="lesson-stepper page-shell" aria-label="Этапы урока">
        {lessonSteps.map((name, index) => <button type="button" key={name} onClick={() => goToStep(index)} disabled={index === 5 && !summary && !existing} className={step === index ? 'active' : index < step ? 'visited' : ''} aria-current={step === index ? 'step' : undefined}><span>{index < step ? <Check size={14} /> : index + 1}</span><small>{name}</small></button>)}
      </nav>

      <div className="lesson-body page-shell">
        {step === 0 && <>{showAlphabet && <AlphabetStation audio={audio} />}<section className="lesson-intro-stage">
          <div className="intro-poster"><span>READY TO POP?</span><LevelIcon level={lesson.level} size={70} /><h2>{lesson.ru}</h2><p>{lesson.goal}</p><div className="poster-tags"><span>{lesson.words.length} слов и фраз</span><span>6 проверок</span><span>1 миссия</span></div></div>
          <div className="lesson-listen-panel">
            <span className="section-number">LISTEN FIRST</span><h2>Сначала услышь.<br />Потом повтори.</h2>
            <p>Не переводи каждое слово про себя. Слушай интонацию, смотри на пример и пробуй произнести целиком.</p>
            <RateControl audio={audio} />
            {lesson.audio ? <div className="native-audio-wrap"><div className="audio-source"><span>SARAH · ORIGINAL MP3</span><span>локальная запись</span></div><audio controls preload="metadata" src={lesson.audio}>Ваш браузер не поддерживает аудио.</audio></div> : <SoundButton text={lesson.sentence} audio={audio} label="Слушать фразу урока · Sarah" className="big-sound" />}
            <div className="voice-note"><Headphones size={18} /><span>{lesson.audio ? 'Оригинальная запись Sarah из вашего аудиопакета.' : 'Sarah · Eleven v4 Turbo. Диалог и текст также доступны в записи Sarah на следующих этапах.'}</span></div>
            <button type="button" className="button button-ink full" onClick={() => goToStep(1)}>Открыть слова <ArrowRight size={18} /></button>
          </div>
        </section></>}

        {step === 1 && <section>
          <div className="stage-heading"><div><span className="section-number">WORD DROP</span><h2>Слушай. Смотри. Произноси.</h2></div><button type="button" className="button button-paper small" onClick={() => setTranslations((value) => !value)}>{translations ? <EyeOff size={17} /> : <Eye size={17} />}{translations ? 'Скрыть переводы' : 'Показать переводы'}</button></div>
          <div className="word-card-grid">
            {lesson.words.map((word, index) => {
              const src = localWordAudio.has(word.en) ? `./audio/words/${word.en}.mp3` : undefined
              const phonics = getPhonics(word.en)
              return <article className="vocab-card" key={`${word.en}-${index}`}>
                <span className="vocab-index">{String(index + 1).padStart(2, '0')}</span>
                <h3>{word.en}</h3><p className={translations ? '' : 'translation-hidden'} aria-hidden={!translations}>{translations ? word.ru : '••••••••'}</p>
                <SoundButton text={word.en} src={src} audio={audio} label={src || generatedSpeech[word.en] ? 'Sarah · слушать' : 'Слушать и повторить'} />
                <details className="phonics-details"><summary>Почему так читается?</summary><div className="phonics-rule"><span>{phonics.focus}</span><strong>{phonics.ipa ?? phonics.sound}</strong><p>{phonics.why}</p>{phonics.parts && <div className="phonics-parts">{phonics.parts.map((part) => <span key={part.word}><b>{part.word}</b><small>{part.ipa ?? part.focus}</small></span>)}</div>}<small className="chunk-recipe">Собираем: {phonics.chunks.join(' + ')}</small></div></details>
              </article>
            })}
          </div>
          <SoundGame lesson={lesson} audio={audio} onRecordWord={onRecordWord} />
          <div className="learning-tip"><Lightbulb size={22} /><p><strong>Три круга памяти:</strong> прослушай каждое слово, повтори вслух, затем скрой перевод и проверь себя. Ошибся? Ничего страшного — слово попадёт в повторение.</p></div>
          <div className="stage-actions"><button type="button" className="button button-paper" onClick={() => goToStep(0)}><ArrowLeft size={18} /> Назад</button><button type="button" className="button button-ink" onClick={() => goToStep(2)}>К правилу <ArrowRight size={18} /></button></div>
        </section>}

        {step === 2 && <section className="rule-stage">
          <div className="rule-main"><span className="section-number">ONE SIMPLE RULE</span><h2>{lesson.rule.title}</h2><p className="rule-explanation">{lesson.rule.explanation}</p><div className="example-stack">
            {lesson.rule.examples.map((example) => <div className="example-row" key={example.en}><SoundButton text={example.en} audio={audio} compact /><div><strong>{example.en}</strong><span>{example.ru}</span></div></div>)}
          </div></div>
          <aside className="mistake-note"><span><HelpCircle size={22} /> НЕ ПОПАДИСЬ</span><p>{lesson.rule.pitfall}</p><div className="sentence-lab"><small>ПРЕДЛОЖЕНИЕ УРОКА</small><strong>{lesson.sentence}</strong><SoundButton text={lesson.sentence} audio={audio} label="Слушать модель" /></div></aside>
          <GrammarConstructor lesson={lesson} onPractice={() => goToStep(4)} />
          <div className="stage-actions full-row"><button type="button" className="button button-paper" onClick={() => goToStep(1)}><ArrowLeft size={18} /> К словам</button><button type="button" className="button button-ink" onClick={() => goToStep(3)}>К диалогу <ArrowRight size={18} /></button></div>
        </section>}

        {step === 3 && <section>
          <div className="stage-heading"><div><span className="section-number">READ · LISTEN · ROLE-PLAY</span><h2>Понимаем живой разговор.</h2></div><button type="button" className="button button-paper small" onClick={() => setTranslations((value) => !value)}>{translations ? <EyeOff size={17} /> : <Eye size={17} />}{translations ? 'Скрыть переводы' : 'Показать переводы'}</button></div>
          <div className="dialogue-layout">
            <div className="dialogue-card"><div className="dialogue-title"><MessageCircle size={22} /><strong>Диалог урока</strong><span>Выбери роль и читай с выражением</span></div>
              {lesson.dialogue.map((line, index) => <div className={`dialogue-line speaker-${index % 2}`} key={`${line.speaker}-${index}`}><span className="speaker-avatar">{line.speaker.slice(0, 1)}</span><div><small>{line.speaker}</small><strong>{line.en}</strong>{translations && <p>{line.ru}</p>}</div><SoundButton text={line.en} audio={audio} compact /></div>)}
            </div>
            <article className="reading-card"><span className="reading-label"><BookOpen size={17} /> READING TRACK</span><h3>{lesson.reading.title}</h3><p className="reading-text">{lesson.reading.text}</p><SoundButton text={lesson.reading.text} audio={audio} label="Слушать текст" />
              <button type="button" className="translation-toggle" onClick={() => setReadingTranslation((value) => !value)}>{readingTranslation ? <EyeOff size={16} /> : <Eye size={16} />}{readingTranslation ? 'Скрыть перевод' : 'Проверить понимание'}</button>
              {readingTranslation && <p className="reading-translation">{lesson.reading.translation}</p>}
              <div className="reading-question"><Target size={19} /><span>Запомни вопрос для практики:<strong>{lesson.reading.question}</strong></span></div>
            </article>
          </div>
          <LessonSong lesson={lesson} audio={audio} />
          <div className="stage-actions"><button type="button" className="button button-paper" onClick={() => goToStep(2)}><ArrowLeft size={18} /> К правилу</button><button type="button" className="button button-ink" onClick={() => goToStep(4)}>Начать практику <ArrowRight size={18} /></button></div>
        </section>}

        {practiceStarted && <div style={{ display: step === 4 ? 'block' : 'none' }}><Practice key={`${lesson.id}-${practiceKey}`} lesson={lesson} audio={audio} onRecordWord={onRecordWord} onDone={finish} onOpenReading={() => goToStep(3)} /></div>}

        {step === 5 && <section className="finish-stage">
          <div className={`result-burst ${summary && !passed ? 'needs-work' : ''}`}><Trophy size={52} /><span>{summary ? `${percent}%` : existing ? `${existing.percent}%` : '—'}</span><small>{summary ? (passed ? 'УРОК ПРОЙДЕН' : 'НУЖНО ЕЩЁ ОДИН КРУГ') : 'ЛУЧШИЙ РЕЗУЛЬТАТ'}</small></div>
          <div className="finish-copy"><span className="section-number">YOUR SPEAKING MISSION</span><h2>{summary ? (passed ? 'Вот это звучит!' : 'Почти получилось.') : 'Закрепим ещё раз?'}</h2><p>{summary ? (passed ? `Верно: ${summary.score} из ${summary.total}. Следующий урок открыт.` : `Верно: ${summary.score} из ${summary.total}. Для перехода нужно не меньше 80%. Ошибки уже добавлены в повторение.`) : 'Повторение помогает закрепить результат и поднять количество звёзд.'}</p><div className="mission-card"><Mic size={25} /><div><strong>Миссия в реальной жизни</strong><p>{lesson.mission}</p></div></div>
            <div className="finish-actions">{summary && !passed ? <button type="button" className="button button-ink" onClick={retry}><RotateCcw size={18} /> Исправить ошибки</button> : lesson.id < 72 ? <button type="button" className="button button-ink" disabled={lesson.id + 1 > progress.highestUnlocked} onClick={() => onStart(lesson.id + 1)}>Следующий урок <ArrowRight size={18} /></button> : <button type="button" className="button button-ink" onClick={() => window.print()}><Award size={18} /> Итоговый лист</button>}<button type="button" className="button button-paper" onClick={onBack}>К карте курса</button></div>
          </div>
        </section>}
      </div>
      <PrintableLesson lesson={lesson} />
    </main>
  )
}

type RecognitionEventLike = { results: { [index: number]: { [index: number]: { transcript: string } } } }
type RecognitionLike = {
  lang: string
  interimResults: boolean
  maxAlternatives: number
  onresult: ((event: RecognitionEventLike) => void) | null
  onend: (() => void) | null
  onerror: (() => void) | null
  start: () => void
}
type RecognitionConstructor = new () => RecognitionLike

function Practice({ lesson, audio, onRecordWord, onDone, onOpenReading }: {
  lesson: Lesson
  audio: AudioControls
  onRecordWord: (word: string, correct: boolean) => void
  onDone: (score: number, total: number) => void
  onOpenReading: () => void
}) {
  const exercises = useMemo(() => buildExercises(lesson), [lesson])
  const [index, setIndex] = useState(0)
  const [selected, setSelected] = useState('')
  const [answered, setAnswered] = useState(false)
  const [correctCount, setCorrectCount] = useState(0)
  const [order, setOrder] = useState<number[]>([])
  const [speaking, setSpeaking] = useState(false)
  const [listening, setListening] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [selfCheck, setSelfCheck] = useState<'done' | 'retry' | null>(null)
  const exercise = exercises[index]
  const isOrder = exercise?.kind === 'order'
  const selectedOrder = order.map((item) => exercise.options[item]).join(' ')
  const isCorrect = answered && (isOrder ? selectedOrder === exercise.correct : selected === exercise.correct)
  const recognitionAvailable = typeof window !== 'undefined' && Boolean((window as unknown as { SpeechRecognition?: RecognitionConstructor; webkitSpeechRecognition?: RecognitionConstructor }).SpeechRecognition || (window as unknown as { webkitSpeechRecognition?: RecognitionConstructor }).webkitSpeechRecognition)

  const answer = (value: string) => {
    if (answered) return
    setSelected(value)
    const correct = value === exercise.correct
    setAnswered(true)
    if (correct) setCorrectCount((count) => count + 1)
    if (exercise.word) onRecordWord(exercise.word, correct)
  }
  const checkOrder = () => {
    if (answered || order.length !== exercise.options.length) return
    const correct = selectedOrder === exercise.correct
    setAnswered(true)
    if (correct) setCorrectCount((count) => count + 1)
  }
  const next = () => {
    audio.stop()
    if (index === exercises.length - 1) setSpeaking(true)
    else setIndex((value) => value + 1)
    setSelected('')
    setAnswered(false)
    setOrder([])
  }
  const startRecognition = () => {
    const scope = window as unknown as { SpeechRecognition?: RecognitionConstructor; webkitSpeechRecognition?: RecognitionConstructor }
    const Recognition = scope.SpeechRecognition || scope.webkitSpeechRecognition
    if (!Recognition || listening) return
    const recognition = new Recognition()
    recognition.lang = 'en-US'
    recognition.interimResults = false
    recognition.maxAlternatives = 1
    recognition.onresult = (event) => setTranscript(event.results[0][0].transcript)
    recognition.onend = () => setListening(false)
    recognition.onerror = () => setListening(false)
    setTranscript('')
    setListening(true)
    recognition.start()
  }

  if (speaking) return <section className="practice-shell speaking-practice">
    <div className="practice-progress"><span>ФИНАЛЬНАЯ МИССИЯ</span><strong>{correctCount} / {exercises.length} верно</strong></div>
    <div className="speaking-grid"><div className="speaking-model"><span className="section-number">SAY IT YOURSELF</span><h2>Теперь — твой голос.</h2><p>Произнеси предложение, затем выполни миссию. Можно сначала послушать модель.</p><div className="target-sentence"><strong>{lesson.sentence}</strong><SoundButton text={lesson.sentence} audio={audio} label="Образец" /></div>
      <button type="button" className="button button-paper" onClick={startRecognition} disabled={!recognitionAvailable || listening}><Mic size={18} />{listening ? 'Слушаю…' : 'Проверить слова голосом'}</button>
      {!recognitionAvailable && <small className="field-note">В этом браузере нет распознавания речи. Выполни вслух и отметь результат самостоятельно.</small>}
      {transcript && <div className="transcript"><small>РАСПОЗНАННЫЙ ТЕКСТ</small><p>{transcript}</p><strong>Совпадение слов: {speechMatch(lesson.sentence, transcript)}%</strong><span>Это проверка распознанных слов, а не оценка произношения.</span></div>}
    </div><div className="speaking-mission"><Mic size={31} /><span>МИССИЯ</span><h3>{lesson.mission}</h3><p>Отметь честно: повторение — часть обучения, а не наказание.</p><div className="self-check"><button type="button" className={selfCheck === 'retry' ? 'selected' : ''} onClick={() => setSelfCheck('retry')}><RotateCcw size={17} /> Нужно повторить</button><button type="button" className={selfCheck === 'done' ? 'selected done' : ''} onClick={() => setSelfCheck('done')}><Check size={17} /> Выполнил(а) вслух</button></div>{selfCheck === 'retry' && <p className="retry-hint">Послушай модель на 0.85×, раздели фразу на части и попробуй ещё раз.</p>}<button type="button" className="button button-ink full" disabled={selfCheck !== 'done'} onClick={() => onDone(correctCount, exercises.length)}>Показать результат <ArrowRight size={18} /></button></div></div>
  </section>

  return <section className="practice-shell">
    <div className="practice-progress"><span>ЗАДАНИЕ {index + 1} ИЗ {exercises.length}</span><strong>{correctCount} верно</strong></div><ProgressBar value={(index + (answered ? 1 : 0)) / exercises.length * 100} color={levels[lesson.level - 1].color} label="Прогресс практики" />
    <div className="exercise-card" key={exercise.id}>
      <div className="exercise-type">{exercise.kind === 'listen' ? <Headphones /> : exercise.kind === 'order' ? <ListChecks /> : <Target />}<span>{exercise.kind === 'listen' ? 'LISTENING' : exercise.kind === 'order' ? 'SENTENCE BUILDER' : 'QUICK CHECK'}</span></div>
      <h2>{exercise.prompt}</h2>
      {exercise.kind === 'listen' && <SoundButton text={exercise.audioText ?? exercise.correct} src={exercise.audioSrc} audio={audio} label="Воспроизвести слово" className="big-sound" />}
      {exercise.hint && <div className={`exercise-hint ${exercise.id.includes('meaning') || exercise.id.includes('dialogue') ? 'large' : ''}`}>{exercise.hint}</div>}
      {exercise.id.includes('reading') && <button type="button" className="text-link" onClick={onOpenReading}><BookOpen size={16} /> Вернуться к тексту</button>}
      {isOrder ? <>
        <div className="order-answer" aria-label="Собранное предложение">{order.length ? order.map((optionIndex, position) => <button type="button" key={`${optionIndex}-${position}`} disabled={answered} onClick={() => setOrder((items) => items.filter((_, itemIndex) => itemIndex !== position))}>{exercise.options[optionIndex]}<X size={13} /></button>) : <span>Здесь появится предложение…</span>}</div>
        <div className="word-options">{exercise.options.map((option, optionIndex) => <button type="button" key={`${option}-${optionIndex}`} disabled={answered || order.includes(optionIndex)} onClick={() => setOrder((items) => [...items, optionIndex])}>{option}</button>)}</div>
        {!answered && <div className="order-controls"><button type="button" className="text-link" onClick={() => setOrder([])} disabled={!order.length}><RotateCcw size={15} /> Сначала</button><button type="button" className="button button-ink small" disabled={order.length !== exercise.options.length} onClick={checkOrder}>Проверить</button></div>}
      </> : <div className="answer-options">{exercise.options.map((option, optionIndex) => {
        const chosen = selected === option
        const correct = answered && option === exercise.correct
        const wrong = answered && chosen && option !== exercise.correct
        return <button type="button" key={`${option}-${optionIndex}`} disabled={answered} className={`${chosen ? 'chosen' : ''} ${correct ? 'correct' : ''} ${wrong ? 'wrong' : ''}`} onClick={() => answer(option)}>{option}{correct && <Check size={18} />}{wrong && <X size={18} />}</button>
      })}</div>}
      {answered && <div className={`answer-feedback ${isCorrect ? 'good' : 'bad'}`} role="status"><span>{isCorrect ? <Check /> : <Lightbulb />}</span><div><strong>{isCorrect ? 'Точно!' : 'Разберём, а не наказываем.'}</strong>{!isCorrect && <p>Правильный ответ: <b>{exercise.correct}</b></p>}<p>{exercise.explanation}</p>{isOrder && <SoundButton text={exercise.audioText ?? exercise.correct} audio={audio} label="Слушать предложение" />}</div></div>}
      {answered && <button type="button" className="button button-ink next-exercise" onClick={next}>{index === exercises.length - 1 ? 'К разговорной миссии' : 'Следующее задание'}<ArrowRight size={18} /></button>}
    </div>
  </section>
}

function PrintableLesson({ lesson }: { lesson: Lesson }) {
  return <section className="print-sheet">
    <header><div><small>ENGLISH POP! · LEVEL {lesson.level} · LESSON {lesson.lessonInLevel}</small><h1>{lesson.title}</h1><p>{lesson.ru} · {lesson.goal}</p></div><strong>Имя: __________________</strong></header>
    <div className="print-words"><h2>1. Слова</h2>{lesson.words.map((word) => <p key={word.en}><b>{word.en}</b> — {word.ru}<span> ✓</span></p>)}</div>
    <div className="print-rule"><h2>2. Правило: {lesson.rule.title}</h2><p>{lesson.rule.explanation}</p>{lesson.rule.examples.map((example) => <p key={example.en}><b>{example.en}</b><br />{example.ru}</p>)}</div>
    <div className="print-reading"><h2>3. {lesson.reading.title}</h2><p>{lesson.reading.text}</p><p><b>{lesson.reading.question}</b></p>{lesson.reading.options.map((option) => <p key={option}>□ {option}</p>)}</div>
    <div className="print-writing"><h2>4. Напиши предложение</h2><p>{lesson.sentence}</p><div /><div /><h2>5. Разговорная миссия</h2><p>{lesson.mission}</p><div /><div /></div>
    <footer>English POP! · Learn it. Play it. Sing it. Speak it.</footer>
  </section>
}

type ReviewItem = { en: string; ru: string; lessonId: number; listen: boolean; options: string[] }
function makeReviewItems(progress: Progress): ReviewItem[] {
  const entries = lessons.flatMap((lesson) => lesson.words.map((word) => ({ ...word, lessonId: lesson.id, stat: progress.wordStats[word.en] as WordStat | undefined })))
  const practiced = entries.filter((entry) => entry.stat)
  const due = practiced.filter((entry) => entry.stat && (entry.stat.wrong > 0 || new Date(entry.stat.due).getTime() <= Date.now()))
  const pool = (due.length ? due : practiced.filter((entry) => entry.lessonId <= progress.highestUnlocked)).sort((a, b) => (b.stat?.wrong ?? 0) - (a.stat?.wrong ?? 0))
  const fallback = lessons[Math.min(progress.highestUnlocked, 72) - 1].words.map((word) => ({ ...word, lessonId: Math.min(progress.highestUnlocked, 72), stat: undefined }))
  return (pool.length ? pool : fallback).slice(0, 5).map((entry, index) => {
    const sameLesson = lessons[entry.lessonId - 1].words.filter((word) => word.en !== entry.en).map((word) => word.ru)
    const other = entries.filter((word) => word.en !== entry.en && !sameLesson.includes(word.ru)).map((word) => word.ru)
    const distractors = [...sameLesson, ...other].filter((value, position, array) => array.indexOf(value) === position && value !== entry.ru).slice(index, index + 2)
    while (distractors.length < 2) distractors.push(entries[(index + distractors.length + 3) % entries.length].ru)
    const options = [entry.ru, ...distractors]
    const offset = index % 3
    return { en: entry.en, ru: entry.ru, lessonId: entry.lessonId, listen: index % 2 === 1, options: [...options.slice(offset), ...options.slice(0, offset)] }
  })
}

function ReviewView({ progress, audio, onBack, onRecordWord }: { progress: Progress; audio: AudioControls; onBack: () => void; onRecordWord: (word: string, correct: boolean) => void }) {
  const [items] = useState<ReviewItem[]>(() => makeReviewItems(progress))
  const [index, setIndex] = useState(0)
  const [selected, setSelected] = useState('')
  const [correctCount, setCorrectCount] = useState(0)
  const [done, setDone] = useState(false)
  const item = items[index]
  const answered = Boolean(selected)
  const correct = selected === item?.ru
  const choose = (answer: string) => {
    if (answered) return
    setSelected(answer)
    const isCorrect = answer === item.ru
    if (isCorrect) setCorrectCount((value) => value + 1)
    onRecordWord(item.en, isCorrect)
  }
  if (done) return <main id="main-content" className="simple-page page-shell"><div className="review-complete"><div className="result-burst"><Repeat2 size={48} /><span>{correctCount}/{items.length}</span><small>ПОВТОРЕНИЕ ЗАВЕРШЕНО</small></div><h1>Память любит ритм.</h1><p>{correctCount === items.length ? 'Все слова узнаны верно. Следующее повторение появится по расписанию.' : 'Сложные слова останутся в очереди и встретятся ещё раз.'}</p><button type="button" className="button button-ink" onClick={onBack}>Вернуться к курсу <ArrowRight size={18} /></button></div></main>
  return <main id="main-content" className="simple-page page-shell"><div className="simple-top"><button type="button" className="back-button" onClick={onBack}><ArrowLeft size={18} /> К курсу</button><span>УМНОЕ ПОВТОРЕНИЕ · {index + 1}/{items.length}</span></div><section className="review-card"><span className="section-number">{item.listen ? 'LISTEN & REMEMBER' : 'RECALL'}</span><h1>{item.listen ? 'Что ты услышал(а)?' : 'Вспомни перевод'}</h1>{item.listen ? <SoundButton text={item.en} src={localWordAudio.has(item.en) ? `./audio/words/${item.en}.mp3` : undefined} audio={audio} label="Прослушать" className="big-sound" /> : <div className="review-word">{item.en}</div>}<div className="answer-options">{item.options.map((option) => <button type="button" key={option} disabled={answered} className={answered && option === item.ru ? 'correct' : answered && option === selected ? 'wrong' : ''} onClick={() => choose(option)}>{option}{answered && option === item.ru && <Check size={18} />}</button>)}</div>{answered && <div className={`answer-feedback ${correct ? 'good' : 'bad'}`}><span>{correct ? <Check /> : <Lightbulb />}</span><div><strong>{correct ? 'Слово закрепляется!' : `Верно: ${item.en} — ${item.ru}`}</strong><p>{correct ? 'Интервал до следующего показа стал больше.' : 'Это слово появится снова в ближайшем повторении.'}</p></div></div>}{answered && <button type="button" className="button button-ink next-exercise" onClick={() => { audio.stop(); setSelected(''); if (index === items.length - 1) setDone(true); else setIndex((value) => value + 1) }}>{index === items.length - 1 ? 'Завершить' : 'Дальше'}<ArrowRight size={18} /></button>}</section></main>
}

function ProgressView({ progress, onNavigate }: { progress: Progress; onNavigate: (view: View) => void }) {
  const results = Object.values(progress.completed)
  const completedCount = results.length
  const stars = results.reduce((sum, result) => sum + result.stars, 0)
  const average = completedCount ? Math.round(results.reduce((sum, result) => sum + result.percent, 0) / completedCount) : 0
  const mastered = Object.entries(progress.wordStats).filter(([, stat]) => stat.box >= 2 && stat.correct > stat.wrong).length
  const recent = progress.attempts.slice(-5).reverse()
  return <main id="main-content" className="simple-page page-shell"><div className="page-title-row"><div><span className="section-number">MY BACKSTAGE</span><h1>Мой прогресс</h1><p>Здесь виден не только счёт, но и реальные навыки по каждому уровню.</p></div><Trophy size={62} /></div>
    <section className="stat-board"><div><BookOpen /><span>Уроков завершено<strong>{completedCount}<small> / 72</small></strong></span></div><div><Star /><span>Собрано звёзд<strong>{stars}<small> / 216</small></strong></span></div><div><Target /><span>Средний результат<strong>{average}<small>%</small></strong></span></div><div><MessageCircle /><span>Слова закреплены<strong>{mastered}<small> слов</small></strong></span></div></section>
    <section className="skills-board"><div className="section-heading compact"><div><span className="section-number">SKILL MAP</span><h2>Мои шесть треков</h2></div><button type="button" className="button button-paper small" onClick={() => onNavigate('review')}><Repeat2 size={17} /> Повторить слова</button></div>{levels.map((level) => { const levelLessons = lessons.filter((lesson) => lesson.level === level.id); const done = levelLessons.filter((lesson) => progress.completed[lesson.id]).length; return <div className="skill-row" key={level.id}><span className="skill-icon" style={{ background: level.color }}><LevelIcon level={level.id} /></span><div><strong>{level.name}</strong><p>{level.outcome}</p><ProgressBar value={done / 12 * 100} color={level.color} label={`${level.name}: ${done} из 12`} /></div><span className="skill-count">{done}/12</span>{done === 12 && <Award size={24} className="award-icon" />}</div> })}</section>
    <section className="recent-board"><div className="section-heading compact"><div><span className="section-number">LAST SESSIONS</span><h2>Последние проверки</h2></div><span>{Math.floor(progress.totalSeconds / 60)} мин активного времени</span></div>{recent.length ? <div className="recent-list">{recent.map((attempt, index) => { const lesson = lessons[attempt.lessonId - 1]; return <div key={`${attempt.completedAt}-${index}`}><span className="lesson-number">{String(attempt.lessonId).padStart(2, '0')}</span><span><strong>{lesson.title}</strong><small>{new Date(attempt.completedAt).toLocaleDateString('ru-RU')} · {attempt.percent >= 80 ? 'урок пройден' : 'нужно повторение'}</small></span><b className={attempt.percent >= 80 ? 'pass' : 'retry'}>{attempt.percent}%</b></div> })}</div> : <div className="empty-state"><BarChart3 size={34} /><p>После первой проверки здесь появятся результаты и динамика.</p></div>}</section>
  </main>
}

function ParentView({ accounts, activeId, onLock, onReviewChild }: { accounts: AccountsState; activeId: string; onLock: () => void; onReviewChild: (id: string) => void }) {
  const [selectedId, setSelectedId] = useState(activeId)
  const selectedProfile = accounts.profiles.find((profile) => profile.id === selectedId) ?? accounts.profiles[0]
  const progress = accounts.progressById[selectedProfile.id] ?? freshProgress(selectedProfile.name)
  const completedCount = Object.keys(progress.completed).length
  const current = lessons[Math.min(progress.highestUnlocked, 72) - 1]
  const weak = Object.entries(progress.wordStats).filter(([, stat]) => stat.wrong > 0).sort((a, b) => b[1].wrong - a[1].wrong).slice(0, 8)
  const masteredTopics = Object.keys(progress.completed).slice(-6).map((id) => lessons[Number(id) - 1])
  const mastered = Object.values(progress.wordStats).filter((stat) => stat.box >= 2 && stat.correct > stat.wrong).length
  return <main id="main-content" className="simple-page page-shell parent-page"><div className="page-title-row"><div><span className="section-number">ДЛЯ ВЗРОСЛЫХ · {selectedProfile.name}</span><h1>Не контроль ради оценки.<br />Понятный следующий шаг.</h1><p>Методическая программа и фактические результаты выбранного ученика на этом устройстве.</p></div><div className="parent-actions"><button type="button" className="button button-paper" onClick={() => window.print()}><Printer size={18} /> Печать отчёта</button><button type="button" className="button button-ink" onClick={onLock}><LogOut size={18} /> Заблокировать и выйти</button></div></div>
    <div className="parent-child-picker" aria-label="Выбрать ученика">{accounts.profiles.map((profile) => <button type="button" key={profile.id} className={selectedId === profile.id ? 'active' : ''} onClick={() => setSelectedId(profile.id)} aria-pressed={selectedId === profile.id}><span className="profile-avatar" style={{ background: profile.color }}>{profile.name.slice(0, 1).toUpperCase()}</span><span>{profile.name}<small>{Object.keys(accounts.progressById[profile.id]?.completed ?? {}).length} / 72 уроков</small></span></button>)}</div>
    <section className="parent-status"><div className="parent-summary"><span className="section-number">СЕЙЧАС</span><h2>{current.title}</h2><p>{current.goal}</p><div className="parent-metrics"><span><b>{completedCount}</b> {plural(completedCount, ['урок', 'урока', 'уроков'])}</span><span><b>{mastered}</b> слов закреплено</span><span><b>{Math.floor(progress.totalSeconds / 60)}</b> {plural(Math.floor(progress.totalSeconds / 60), ['минута', 'минуты', 'минут'])}</span></div><ProgressBar value={completedCount / 72 * 100} label="Пройдено курса" /></div><div className="parent-recommendation"><Lightbulb size={26} /><span>РЕКОМЕНДАЦИЯ</span><h3>{weak.length ? 'Повторить сложные слова до нового урока' : completedCount ? 'Продолжить маршрут и добавить живой диалог' : 'Начать с короткого урока без проверки взрослым каждого действия'}</h3><p>{weak.length ? `В очереди: ${weak.slice(0, 3).map(([word]) => word).join(', ')}. Достаточно 5–10 минут.` : 'Взрослому достаточно один раз показать формат, затем попросить ребёнка рассказать, что он может сказать по-английски.'}</p><button type="button" className="text-link" onClick={() => onReviewChild(selectedId)}>Открыть повторение для {selectedProfile.name} <ArrowRight size={17} /></button></div></section>
    {(weak.length > 0 || masteredTopics.length > 0) && <section className="parent-details"><div><span className="section-number">ТРЕБУЕТ ВНИМАНИЯ</span><h2>Сложные слова</h2>{weak.length ? <div className="weak-word-list">{weak.map(([word, stat]) => <span key={word}><b>{word}</b><small>{stat.wrong} {plural(stat.wrong, ['ошибка', 'ошибки', 'ошибок'])}</small></span>)}</div> : <p>Ошибок пока не зарегистрировано.</p>}</div><div><span className="section-number">ПОСЛЕДНИЕ ОСВОЕННЫЕ ТЕМЫ</span><h2>Что уже получается</h2>{masteredTopics.length ? <ul className="topic-list">{masteredTopics.map((lesson) => <li key={lesson.id}><Check size={16} />{lesson.title} — {lesson.goal}</li>)}</ul> : <p>Завершите первый урок, чтобы увидеть темы.</p>}</div></section>}
    <section className="curriculum-section"><div className="section-heading"><div><span className="section-number">ПРОГРАММА · 36 НЕДЕЛЬ</span><h2>Не список тем.<br />Последовательность навыков.</h2></div><p>Нагрузка: 2 урока по 18–25 минут в неделю, 2 повторения по 5–10 минут и еженедельная песня или ритмическая практика.</p></div><div className="curriculum-list">{levels.map((level) => <article key={level.id} style={{ '--level-color': level.color } as CSSProperties}><span className="curriculum-number">{String(level.id).padStart(2, '0')}</span><div><h3>{level.name}</h3><p>{level.outcome}</p></div><div><small>ФИНАЛЬНЫЙ ПРОЕКТ</small><strong>{level.project}</strong></div><span className="curriculum-lessons">12 уроков</span></article>)}</div></section>
    <section className="adult-guide"><div><User size={30} /><h2>Роль взрослого</h2><p>Не подсказывайте ответ во время проверки. После урока попросите показать миссию, ответьте на английский вопрос или разыграйте диалог. Ошибку разбирайте через пример из правила.</p></div><div><Calendar size={30} /><h2>Когда двигаться дальше</h2><p>Автоматический переход открывается от 80% и устной миссии. Для реального результата важны регулярность, повторения и живое использование языка вне экрана.</p></div><div><Lock size={30} /><h2>Данные и ограничения</h2><p>У каждого профиля отдельный прогресс в этом браузере. PIN разблокирует кабинет только на текущий сеанс. Распознавание речи сравнивает слова, но не оценивает произношение. Курс не является официальным сертификатом CEFR.</p></div></section>
  </main>
}

const karaokeLines = [
  'Hello! Hi! Ready? Let us go!', 'Tap, pat, sat — tap, pat, sat!', 'Sit, pin, pan, tin — say them once again!',
  'Map, mat, dad, sad — say the words, feel glad!', 'Cat, cap, pot, dot — we can read a lot!',
  'Dog, pig, tag, dig — English POP! Let us sing!', 'Yes! No! My name is…', 'Please! Thank you! Bye! Bye! Bye!',
  'Tap, pat, sat!', 'Sit, pin, pan, tin!', 'Map, mat, dad, sad!', 'Cat, cap, pot, dot!',
  'Dog, pig, tag, dig!', 'English POP! We did it!',
]

function MusicView({ audio, currentLessonId }: { audio: AudioControls; currentLessonId: number }) {
  const [track, setTrack] = useState(1)
  const [loop, setLoop] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [chantLessonId, setChantLessonId] = useState(currentLessonId)
  const audioRef = useRef<HTMLAudioElement>(null)
  const activeLine = duration ? Math.min(karaokeLines.length - 1, Math.floor(currentTime / duration * karaokeLines.length)) : 0
  const chantLesson = lessons[chantLessonId - 1]
  const changeTrack = (next: number) => { setTrack(next); setCurrentTime(0); setDuration(0); audio.stop() }
  const jumpToLine = (index: number) => {
    if (!audioRef.current || !duration) return
    audioRef.current.currentTime = duration * index / karaokeLines.length
    audioRef.current.play().catch(() => undefined)
  }
  return <main id="main-content" className="simple-page page-shell music-page"><div className="page-title-row"><div><span className="section-number">THE SOUNDTRACK</span><h1>Слушай. Подпевай.<br />Говори в ритме.</h1><p>Музыка закрепляет уже изученные слова: у каждого урока есть собственная тематическая песня с текстом для караоке.</p></div><Music2 size={66} /></div>
    <section className="music-studio"><div className="album-art"><span>ENGLISH POP!</span><div className="album-vinyl"><i /></div><h2>REPEAT<br />BEAT!</h2><p>LEVEL 01 · ORIGINAL SONG</p></div><div className="player-panel"><div className="track-tabs"><button type="button" className={track === 1 ? 'active' : ''} aria-pressed={track === 1} onClick={() => changeTrack(1)}>01 · Pop version</button><button type="button" className={track === 2 ? 'active' : ''} aria-pressed={track === 2} onClick={() => changeTrack(2)}>02 · Dreamy pop</button></div><audio key={track} ref={audioRef} controls preload="metadata" loop={loop} src={`./audio/song/Repeat_Beat_V${track}.mp3`} onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)} onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)} />
      <div className="player-tools"><RateControl audio={audio} /><button type="button" className={loop ? 'loop-toggle active' : 'loop-toggle'} onClick={() => setLoop((value) => !value)} aria-pressed={loop}><Repeat2 size={17} /> Повторять трек</button></div><div className="karaoke"><div className="karaoke-title"><span>KARAOKE</span><small>Нажми на строку для перехода к её части трека</small></div>{karaokeLines.map((line, index) => <button type="button" key={line} className={activeLine === index ? 'active' : ''} onClick={() => jumpToLine(index)}><span>{String(index + 1).padStart(2, '0')}</span>{line}</button>)}</div>
    </div></section>
    <section className="lesson-library"><div className="library-heading"><div><span className="section-number">ПЕСНИ ПО ТЕМАМ · УРОВНИ 1–6</span><h2>У каждого урока — своя музыкальная миссия.</h2><p>Выбери урок: в песне используются его слова, диалог и ключевое предложение.</p></div><label>Песня из урока<select value={chantLessonId} onChange={(event) => setChantLessonId(Number(event.target.value))}>{levels.map((level) => <optgroup key={level.id} label={`Level ${level.id} · ${level.name}`}>{lessons.filter((lesson) => lesson.level === level.id).map((lesson) => <option key={lesson.id} value={lesson.id}>{lesson.id}. {lesson.title}</option>)}</optgroup>)}</select></label></div><LessonSong lesson={chantLesson} audio={audio} expanded /></section>
  </main>
}

function useAudioControls(): AudioControls {
  const [rate, setRate] = useState(1)
  const [activeKey, setActiveKey] = useState<string | null>(null)
  useEffect(() => {
    document.querySelectorAll('audio').forEach((audio) => { audio.playbackRate = rate })
  }, [rate])
  useEffect(() => {
    const handlePlay = (event: Event) => {
      const target = event.target as HTMLAudioElement
      document.querySelectorAll('audio').forEach((audio) => { if (audio !== target) audio.pause() })
      target.playbackRate = rate
      if (!target.dataset.popManaged) setActiveKey(null)
    }
    document.addEventListener('play', handlePlay, true)
    return () => document.removeEventListener('play', handlePlay, true)
  }, [rate])
  const stop = useCallback(() => {
    document.querySelectorAll('audio').forEach((audio) => audio.pause())
    document.querySelectorAll('audio[data-pop-managed]').forEach((audio) => audio.remove())
    setActiveKey(null)
  }, [])
  const playFile = (src: string, key: string) => {
    if (activeKey === key) { stop(); return }
    stop()
    const player = new Audio()
    player.dataset.popManaged = 'true'
    player.style.display = 'none'
    player.src = src
    player.playbackRate = rate
    document.body.appendChild(player)
    player.onended = () => { setActiveKey(null); player.remove() }
    player.onerror = () => { setActiveKey(null); player.remove() }
    setActiveKey(key)
    player.play().catch(() => { setActiveKey(null); player.remove() })
  }
  return { rate, setRate, activeKey, playFile, stop }
}

function App() {
  const [accounts, setAccounts] = useState<AccountsState>(loadAccounts)
  const [view, setView] = useState<View>('home')
  const [activeLessonId, setActiveLessonId] = useState(1)
  const [selectedLevel, setSelectedLevel] = useState(1)
  const [mobileMenu, setMobileMenu] = useState(false)
  const [profilePicker, setProfilePicker] = useState(false)
  const [parentUnlocked, setParentUnlocked] = useState(false)
  const audio = useAudioControls()
  const stopAudio = audio.stop
  const activeProfile = accounts.profiles.find((profile) => profile.id === accounts.activeId) ?? accounts.profiles[0]
  const progress = accounts.progressById[activeProfile.id] ?? freshProgress(activeProfile.name)
  const activeLesson = lessons[activeLessonId - 1]
  const currentLesson = lessons[Math.min(progress.highestUnlocked, 72) - 1]
  const stars = Object.values(progress.completed).reduce((sum, result) => sum + result.stars, 0)

  const setProgress = useCallback((updater: (previous: Progress) => Progress) => {
    const profileId = activeProfile.id
    setAccounts((previous) => {
      const current = previous.progressById[profileId] ?? freshProgress(activeProfile.name)
      return { ...previous, progressById: { ...previous.progressById, [profileId]: updater(current) } }
    })
  }, [activeProfile.id, activeProfile.name])

  useEffect(() => {
    try { saveAccounts(accounts) } catch { /* Storage may be unavailable in private mode. */ }
  }, [accounts])
  useEffect(() => {
    if (view !== 'lesson') return
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') setProgress((previous) => ({ ...previous, totalSeconds: previous.totalSeconds + 15 }))
    }, 15000)
    return () => window.clearInterval(timer)
  }, [view, setProgress])
  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => { if (event.key === 'Escape') { stopAudio(); setMobileMenu(false); setProfilePicker(false) } }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [stopAudio])

  const switchProfile = (id: string) => {
    const nextProgress = accounts.progressById[id] ?? freshProgress()
    setAccounts((previous) => ({ ...previous, activeId: id }))
    setParentUnlocked(false)
    setProfilePicker(false)
    setActiveLessonId(nextProgress.highestUnlocked)
    setSelectedLevel(lessons[nextProgress.highestUnlocked - 1].level)
    setView('home')
    audio.stop()
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const addProfile = (name: string) => {
    if (accounts.profiles.some((profile) => profile.name.toLocaleLowerCase() === name.trim().toLocaleLowerCase())) return false
    const profile = createLearner(name, accounts.profiles.length)
    setAccounts((previous) => ({ ...previous, profiles: [...previous.profiles, profile], progressById: { ...previous.progressById, [profile.id]: freshProgress(profile.name) } }))
    switchProfile(profile.id)
    return true
  }
  const openParent = () => {
    audio.stop()
    setProfilePicker(false)
    setMobileMenu(false)
    setView('parent')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const lockParent = () => { setParentUnlocked(false); setView('home'); window.scrollTo({ top: 0, behavior: 'smooth' }) }
  const reviewChild = (id: string) => { switchProfile(id); setView('review') }

  const navigate = (next: View) => {
    audio.stop()
    setView(next)
    setMobileMenu(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const startLesson = (id: number) => {
    if (id > progress.highestUnlocked || id < 1 || id > 72) return
    audio.stop()
    setActiveLessonId(id)
    setSelectedLevel(lessons[id - 1].level)
    setView('lesson')
    setMobileMenu(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const recordWord = (word: string, correct: boolean) => {
    setProgress((previous) => ({ ...previous, wordStats: { ...previous.wordStats, [word]: updateWordStat(previous.wordStats[word], correct) } }))
  }
  const finishLesson = (lesson: Lesson, score: number, total: number, seconds: number) => {
    const percent = Math.round(score / total * 100)
    const passed = percent >= 80
    setProgress((previous) => {
      const oldResult = previous.completed[lesson.id]
      const result = { score, total, percent, stars: percent === 100 ? 3 : percent >= 80 ? 2 : 1, completedAt: new Date().toISOString(), seconds }
      return {
        ...previous,
        completed: passed ? { ...previous.completed, [lesson.id]: oldResult && oldResult.percent >= percent ? oldResult : result } : previous.completed,
        highestUnlocked: passed ? Math.min(72, Math.max(previous.highestUnlocked, lesson.id + 1)) : previous.highestUnlocked,
        attempts: [...previous.attempts, { lessonId: lesson.id, percent, completedAt: new Date().toISOString() }].slice(-100),
      }
    })
  }
  return <>
    <a href="#main-content" className="skip-link">Перейти к содержанию</a>
    <header className="site-header"><div className="header-inner page-shell">
      <button type="button" className="brand" onClick={() => navigate('home')} aria-label="English POP! — на главную"><span className="brand-mark"><span>ENGLISH</span><strong>POP!</strong></span><span className="brand-tagline">LEARN · PLAY · SING · SPEAK</span></button>
      <nav className={mobileMenu ? 'main-nav open' : 'main-nav'} aria-label="Основная навигация">
        <button type="button" className={view === 'home' || view === 'lesson' ? 'active' : ''} onClick={() => navigate('home')}><Home size={17} />Мой курс</button>
        <button type="button" className={view === 'music' ? 'active' : ''} onClick={() => navigate('music')}><Music2 size={17} />Музыка</button>
        <button type="button" className={view === 'progress' ? 'active' : ''} onClick={() => navigate('progress')}><BarChart3 size={17} />Прогресс</button>
      </nav>
      <div className="header-actions"><button type="button" className="profile-chip" onClick={() => setProfilePicker(true)} aria-label={`Профиль ${activeProfile.name}. Сменить ученика`}><span className="header-avatar" style={{ background: activeProfile.color }}>{activeProfile.name.slice(0, 1).toUpperCase()}</span><span className="header-profile-name">{activeProfile.name}</span><span><Star size={15} fill="currentColor" />{stars}</span><span>LVL {currentLesson.level}</span></button><button type="button" className="parent-entry" onClick={openParent} aria-label="Отдельный вход для взрослого" title="Вход для взрослого"><Lock size={17} /></button><button type="button" className="menu-button" onClick={() => setMobileMenu((value) => !value)} aria-expanded={mobileMenu} aria-label={mobileMenu ? 'Закрыть меню' : 'Открыть меню'}>{mobileMenu ? <X /> : <Menu />}</button></div>
    </div></header>

    {view === 'home' && <HomeView progress={progress} onStart={startLesson} onNavigate={navigate} selectedLevel={selectedLevel} onSelectLevel={setSelectedLevel} />}
    {view === 'lesson' && <LessonView key={activeLesson.id} lesson={activeLesson} progress={progress} audio={audio} onBack={() => navigate('home')} onStart={startLesson} onRecordWord={recordWord} onFinishLesson={finishLesson} />}
    {view === 'review' && <ReviewView progress={progress} audio={audio} onBack={() => navigate('home')} onRecordWord={recordWord} />}
    {view === 'progress' && <ProgressView progress={progress} onNavigate={navigate} />}
    {view === 'parent' && (parentUnlocked ? <ParentView accounts={accounts} activeId={accounts.activeId} onLock={lockParent} onReviewChild={reviewChild} /> : <ParentGate onUnlock={() => setParentUnlocked(true)} onBack={() => navigate('home')} />)}
    {view === 'music' && <MusicView audio={audio} currentLessonId={progress.highestUnlocked} />}

    {view !== 'lesson' && <footer className="site-footer"><div className="page-shell"><div className="footer-brand">ENGLISH <span>POP!</span></div><p>От первого звука к собственной истории.</p><span>Learn it. Play it. Sing it. Speak it.</span><small>Отдельный прогресс каждого ученика сохраняется в этом браузере · Кабинет взрослого закрыт PIN-кодом</small></div></footer>}
    {profilePicker && <ProfilePicker accounts={accounts} onClose={() => setProfilePicker(false)} onSwitch={switchProfile} onAdd={addProfile} onParent={openParent} />}
  </>
}

export default App
