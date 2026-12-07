import type { Lesson } from './course.ts'

const levelStyles = [
  'bright phonics pop, 102 BPM, playful sound-letter cues',
  'upbeat reading-club pop, 100 BPM, clean melodic phrasing',
  'modern dance-pop, 106 BPM, energetic everyday rhythm',
  'light conversational funk-pop, 104 BPM, call-and-response hooks',
  'dynamic electro-pop, 108 BPM, clear structural contrasts',
  'confident contemporary pop, 104 BPM, expressive but precise diction',
]

export function getLessonSong(lesson: Lesson) {
  if (lesson.id === 1) return {
    title: 'First Beat - Tap Pat Sat',
    style: 'Modern light teen pop, clear beginner English diction, young adult female lead, 105 BPM',
    lyrics: '[Intro]\nHello! Hi!\n\n[Verse]\nTap, tap, tap.\nPat, pat, pat.\nSat, sat, sat.\nListen, say it, play it back.\n\n[Chorus]\nHello! Hi!\nTap, pat, sat.\nHello! Hi!\nWe can say it, we can play.\n\n[Bridge]\nTap. Pat. Sat.\nHear the sounds and say them back.\n\n[Final Chorus]\nHello! Hi!\nTap, pat, sat.\nBye! Bye!\nEnglish POP! We did it!',
  }
  const words = lesson.words.map((word) => word.en)
  const title = `${String(lesson.id).padStart(2, '0')} - ${lesson.title} Pop`.slice(0, 80)
  const lyrics = [
    '[Intro]', 'English POP!', lesson.title,
    '[Verse 1]', words.slice(0, Math.ceil(words.length / 2)).join(', '), lesson.dialogue[0].en, lesson.dialogue[1].en,
    '[Verse 2]', words.slice(Math.ceil(words.length / 2)).join(', '), lesson.dialogue[2].en, lesson.dialogue[3].en,
    '[Chorus]', lesson.sentence, lesson.sentence, 'Listen, sing it, make it yours.',
    '[Bridge]', lesson.rule.examples[0].en, 'Slowly first, then find the beat.',
    '[Final Chorus]', lesson.sentence, 'English POP! We did it!',
  ].join('\n')
  return {
    title,
    lyrics,
    style: `Modern light teen pop for ages 10-12, ${levelStyles[lesson.level - 1]}, exceptionally clear beginner English diction, consistent warm young-adult female lead, catchy but not childish, bright synths, tight drums, short educational song, minimal backing vocals. Topic: ${lesson.title}. Focus: ${lesson.focus}`,
  }
}
