export type AlphabetLetter = {
  letter: string
  nameRu: string
  nameIpa: string
  sound: string
  word: string
  prompt: string
}

const rows = [
  ['A', 'эй', '/eɪ/', '/æ/', 'cat'],
  ['B', 'би', '/biː/', '/b/', 'bag'],
  ['C', 'си', '/siː/', '/k/', 'cap'],
  ['D', 'ди', '/diː/', '/d/', 'dog'],
  ['E', 'и', '/iː/', '/e/', 'pen'],
  ['F', 'эф', '/ef/', '/f/', 'fish'],
  ['G', 'джи', '/dʒiː/', '/g/', 'pig'],
  ['H', 'эйч', '/eɪtʃ/', '/h/', 'hat'],
  ['I', 'ай', '/aɪ/', '/ɪ/', 'pin'],
  ['J', 'джей', '/dʒeɪ/', '/dʒ/', 'jug'],
  ['K', 'кей', '/keɪ/', '/k/', 'kite'],
  ['L', 'эл', '/el/', '/l/', 'leg'],
  ['M', 'эм', '/em/', '/m/', 'map'],
  ['N', 'эн', '/en/', '/n/', 'no'],
  ['O', 'оу', '/əʊ/', '/ɑː/ у Sarah', 'pot'],
  ['P', 'пи', '/piː/', '/p/', 'pat'],
  ['Q', 'кью', '/kjuː/', '/kw/', 'queen'],
  ['R', 'ар', '/ɑːr/', '/r/', 'red'],
  ['S', 'эс', '/es/', '/s/', 'sit'],
  ['T', 'ти', '/tiː/', '/t/', 'tap'],
  ['U', 'ю', '/juː/', '/ʌ/', 'sun'],
  ['V', 'ви', '/viː/', '/v/', 'van'],
  ['W', 'дабл-ю', '/ˈdʌbəljuː/', '/w/', 'web'],
  ['X', 'экс', '/eks/', '/ks/', 'box'],
  ['Y', 'вай', '/waɪ/', '/j/', 'yes'],
  ['Z', 'зи', '/ziː/', '/z/', 'zip'],
] as const

export const alphabet: AlphabetLetter[] = rows.map(([letter, nameRu, nameIpa, sound, word]) => ({
  letter, nameRu, nameIpa, sound, word, prompt: `Letter ${letter}. ${word}.`,
}))
