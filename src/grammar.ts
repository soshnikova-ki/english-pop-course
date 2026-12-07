import type { Lesson } from './course.ts'

export type GrammarBlock = { text: string; role: string }
export type GrammarGuide = {
  blocks: GrammarBlock[]
  tense: string
  marker: string
  why: string
  question: string
  negative: string
}

const patterns: Record<number, string> = {
  1: 'Tap, pat, sat|Пока список слов: здесь ещё нет подлежащего и действия',
  2: 'Yes,|Короткий ответ;I|Кто выполняет действие;can sit|Возможность + действие без to',
  3: 'My name|Кого представляем;is|Связка;Max|Имя',
  4: 'A cat|Кто;has|Что имеет;a cap|Какой предмет',
  5: 'I|Кто;can read|Умение;now|Когда',
  6: 'It|Предмет;is|Связка «есть / является»;a red pen|Что это и какого цвета',
  7: 'We|Кто;run|Действие;in the sun|Где',
  8: 'A fox|Кто;is|Связка;in a box|Где',
  9: 'This fish|Какой предмет;is|Связка;with me|С кем',
  10: 'I|Кто;can|Умение, после него действие без to;read and sing|Два действия',
  11: 'I|Кто;am|Связка;ten years old|Возраст',
  12: 'My name is Ava|Первая законченная мысль;and|Соединяем;I am ten|Вторая законченная мысль',
  13: 'It|Предмет;is|Связка;a blue circle|Предмет + цвет',
  14: 'This|Указание на человека;is|Связка;my sister|Кто это',
  15: 'The lamp|Предмет;is|Связка;on the desk|Где',
  16: 'These|Несколько предметов рядом;are|Связка во множественном числе;my new books|Что именно',
  17: 'Let’s|Предложение «давай»;play|Действие без to;with my robot|С чем',
  18: 'A rabbit|Кто;can jump|Возможность + действие;high|Как',
  19: 'I|Кто;like|Отношение;apples and juice|Что нравится',
  20: 'My robot|Кто;has got|Чем обладает;four arms|Сколько и чего',
  21: 'These shoes|Какие вещи;are|Связка;new|Какие они',
  22: 'It|Время без конкретного лица;is|Связка;twelve o’clock now|Который час',
  23: 'I|Кто;can see|Умение + действие;a cute cat|Что видим',
  24: 'Finally,|Когда в истории;the cat|Кто;sleeps|Действие;at home|Где',
  25: 'I|Кто;get up|Действие;at eight o’clock|Когда',
  26: 'She|Кто;studies|Действие с -s для she;English at school|Что и где',
  27: 'I|Кто;like|Отношение в настоящем;drawing and dancing|Чем нравится заниматься: после like глагол-ing',
  28: 'We|Кто;go|Действие;to the library|Куда;together|С кем / как',
  29: 'Dad|Кто;is cooking|Действие прямо сейчас: is + verb-ing;in the kitchen|Где',
  30: 'I stay home|Первая мысль: кто + действие + где;because|Присоединяем причину;it is rainy|Что является причиной',
  31: 'I am excited|Кто + be + чувство;because|Связка причины;it is Friday|Причина',
  32: 'Would|Вежливая модель;you|Кого приглашаем;like to come|Что предлагаем;to my party|Куда',
  33: 'You|Кому советуем;should drink|Совет + действие без to;more water|Что и сколько',
  34: 'I|Кто;have|Что есть в расписании;music|Предмет;on Wednesdays|Когда регулярно',
  35: 'Where|О чём спрашиваем;does|Помощник вопроса для he / she;your friend|Кто;live|Действие без -s после does',
  36: 'In the evening,|Когда;I|Кто;read|Действие;because I like stories|Причина со своим подлежащим и глаголом',
  37: 'I am from Russia|Откуда я;and|Соединяем;I live in Moscow|Где живу сейчас',
  38: 'I|Кто;would like|Вежлое желание;a sandwich and some tea|Что заказываем',
  39: 'How much|Сколько стоит;are|Связка во множественном числе;these shoes|Какой товар',
  40: 'Go straight|Команда без подлежащего;and|Соединяем;turn left|Вторая команда',
  41: 'Can|Вежлая просьба;I|Кто просит;speak|Действие без to;to Mia, please|С кем + вежливость',
  42: 'I|Кто;have|Какое состояние;a headache and a cough|Два симптома',
  43: 'We|Кто;are going to have|План: are + going to + действие;a picnic|Что;tomorrow|Когда',
  44: 'I|Кто;collect|Действие;comics|Что;twice a month|Как часто',
  45: 'I|Кто;have to tidy|Необходимость + действие;my room|Что;today|Когда',
  46: 'Shall|Предложение совместного действия;we|Кто;meet|Действие;at eleven on Sunday|Время + день',
  47: 'Could|Мягкая просьба;you|Кого просим;repeat|Действие без to;that, please|Что повторить',
  48: 'Let’s|Давай;check the map|Первое действие;and buy a ticket|Второе действие без повторения let’s',
  49: 'She|Кто;usually|Как часто, перед действием;walks|Действие с -s;to school|Куда',
  50: 'Does|Помощник вопроса;she|Кто;like music|Действие без -s после does',
  51: 'I usually walk|Обычная привычка в Present Simple;but|Противопоставляем;today I am cycling|Действие сегодня в Present Continuous',
  52: 'We|Кто;were|Be в прошлом для we;at the park|Где;yesterday|Когда',
  53: 'I|Кто;helped Dad|Первое прошлое действие;and cooked dinner|Второе действие, тоже в прошлом',
  54: 'We|Кто;went to the zoo|Первое прошлое действие;and saw a tiger|Второе действие, saw от see',
  55: 'We|Кто;are going to travel|План на будущее;next week|Когда',
  56: 'We|Кто;have|Что есть;some apples and some juice|Исчисляемые и неисчисляемые предметы',
  57: 'A bus|Что сравниваем;is bigger|Сравнительная степень;than a car|С чем сравниваем',
  58: 'This|Что выделяем;is|Связка;the funniest story|Самый среди группы;in the book|Где / в какой группе',
  59: 'Could|Вежлая просьба;you|Кого просим;help|Действие без to;me with this task|Кому и с чем',
  60: 'Finally,|Когда в истории;he|Кто;is going to tell|План;his friends|Кому',
  61: 'In the future,|Когда;I|Кто;am going to be|Планируемая будущая роль;a designer|Кем',
  62: 'Thanks for your email and your photos|Устойчивая благодарность, не полное предложение с глаголом',
  63: 'We|Кто;arrived early|Первое прошлое событие;and explored the old town|Второе прошлое событие',
  64: 'You should visit the castle|Рекомендация;because|Связка причины;it is beautiful|Почему стоит посетить',
  65: 'You|Кого предупреждаем;should not share|Запрет совета: should + not + действие;private photos|Что;online|Где',
  66: 'If we protect forests|Реальное условие в настоящем;we|Кто получит результат;will help|Результат в будущем;animals|Кому',
  67: 'I disagree|Мнение в настоящем;because|Причина;the character had another choice|Событие истории в прошлом',
  68: 'What if|Предлагаем возможность;we|Кто;make|Действие в настоящем;a map together|Что и как',
  69: 'Can|Просьба рассказать;you|Кого спрашиваем;tell|Действие без to;us more about your project|Кому и о чём',
  70: 'Check|Команда без подлежащего;your answers|Что проверить;before you finish|До какого момента: второй блок имеет you + finish',
  71: 'I usually read|Обычное действие;What about you?|Короткий встречный вопрос без нового глагола',
  72: 'Now|Когда;I|Кто;can read, write and speak|Три умения после одного can;in English|На каком языке',
}

type TenseGroup = {
  ids: number[]
  tense: string
  marker: string
  why: string
  question: string
  negative: string
}
const present: TenseGroup = {
  ids: [], tense: 'Present Simple · настоящее', marker: 'I / you / we / they + глагол; he / she / it + глагол-s',
  why: 'Используем для фактов, привычек и регулярных действий. Время не равно «прямо сейчас»: это общая модель действия.',
  question: 'Вопрос: Do / Does + кто + глагол без -s? Например: Does she like music?',
  negative: 'Отрицание: don’t / doesn’t + глагол без -s. Например: She doesn’t like music.',
}
const groups: TenseGroup[] = [
  { ...present, ids: [25, 26, 28, 31, 34, 35, 36, 37, 39, 44, 49, 50, 56, 69] },
  { ids: [29], tense: 'Present Continuous · сейчас', marker: 'am / is / are + глагол-ing', why: 'Действие происходит в момент речи. Без is конструкция не работает: Dad is cooking.', question: 'Вопрос: Is / Are + кто + глагол-ing? Например: Is Dad cooking?', negative: 'Отрицание: not ставится после be: Dad is not cooking.' },
  { ids: [51], tense: 'Present Simple + Present Continuous', marker: 'usually / every day ↔ now / today', why: 'Сравниваем привычку и действие сегодня. Выбираем форму по смыслу, а не только по одному слову.', question: 'Для привычки: Do you walk? Для текущего действия: Are you cycling?', negative: 'I don’t walk — привычка; I am not cycling — сейчас.' },
  { ids: [52], tense: 'Past Simple · be в прошлом', marker: 'I / he / she / it → was; you / we / they → were', why: 'Yesterday и ago указывают на прошлое. Меняется только be, дополнительный did не нужен.', question: 'Вопрос: Were you at the park? — be ставится перед подлежащим.', negative: 'Отрицание: was not / weren’t. Например: We weren’t at home.' },
  { ids: [53, 54, 63], tense: 'Past Simple · прошлое', marker: 'правильные глаголы + -ed; went, saw, had, ate — особые формы', why: 'Действие завершено в прошлом. В вопросе did уже несёт прошлое, поэтому основной глагол возвращается к начальной форме.', question: 'Вопрос: Did + кто + начальная форма? Например: Did you go?', negative: 'Отрицание: didn’t + начальная форма: We didn’t go. Не didn’t went.' },
  { ids: [43, 55, 61], tense: 'Future · план на будущее', marker: 'am / is / are + going to + действие', why: 'Going to показывает намерение или план. Be меняется по подлежащему, после going to используется начальная форма глагола.', question: 'Вопрос: Are you going to travel? — be ставится в начало.', negative: 'Отрицание: not после be: We aren’t going to travel.' },
  { ids: [46], tense: 'Shall we · предложение на будущее', marker: 'Shall + we + действие', why: 'Используем для предложения совместного действия: Shall we meet? Это не обычное утверждение, а вопрос-предложение.', question: 'Сама конструкция уже является вопросом. Время и место добавляем после действия.', negative: 'Для отказа используем вежливый ответ: Sorry, I can’t. Не собираем отрицание внутри Shall we.' },
  { ids: [62], tense: 'Формула вежливости · не полное предложение', marker: 'Thanks for + предмет / действие-ing', why: 'Thanks for your email — устойчивая благодарность, а не предложение с подлежащим и сказуемым. Если после for нужно действие, используем его с -ing: Thanks for helping.', question: 'Вопрос с этой благодарностью не строим. Для развития темы используем полное предложение: Did you like my photos?', negative: 'Для отрицания нужна полная мысль: I don’t like the photos. Саму Thanks for… не превращаем в отрицание.' },
  { ids: [66], tense: 'If + Present → will + действие', marker: 'If we protect forests, we will help animals.', why: 'Условие стоит в Present Simple, а результат — с will. После if в этой модели will не ставим.', question: 'Вопрос о результате: What will happen if we protect forests?', negative: 'Отрицание по смыслу: If we don’t protect…, we won’t help….' },
  { ids: [57, 58], tense: 'Сравнение в настоящем', marker: 'bigger than · the funniest', why: 'Сравнительная степень сравнивает два предмета. Превосходная выделяет один из группы и обычно использует the.', question: 'Вопрос: Is a bus bigger than a car? Сохраняем форму bigger.', negative: 'Отрицание: isn’t bigger / isn’t the funniest. Форма сравнения не меняется.' },
  { ids: [30, 60, 67, 68, 71, 72], tense: 'Связываем разные времена', marker: 'Смотрим, когда происходит каждая часть мысли', why: 'В одной истории могут быть настоящее, прошлое и будущее. Сначала определяем время каждого события, затем выбираем форму глагола.', question: 'Вопрос строится по времени той части, о которой спрашиваем, а не по первому слову всей фразы.', negative: 'Not / don’t / didn’t / won’t выбираются по времени конкретного действия.' },
]
const modalGroup: TenseGroup = {
  ids: [32, 33, 38, 41, 42, 47, 59, 64, 65], tense: 'Модальные конструкции · отношение к действию', marker: 'can / could / should / would + действие без to',
  why: 'Модальное слово показывает возможность, совет или вежливую просьбу. Оно не означает прошлое само по себе: could часто просто мягче can. Исключение: would like + предмет или would like + to + действие.',
  question: 'Вопрос: модальное слово + кто + действие? Например: Could you help me?',
  negative: 'Отрицание: модальное слово + not + действие: You should not share.',
}

function baseGuide(id: number): Omit<GrammarGuide, 'blocks'> {
  if (id <= 12) return { tense: 'Сначала — простая модель', marker: 'Кто + действие / связка + деталь', why: 'Начинаем не с перевода по словам, а с роли каждой части. Сначала понимаем, кто или что выполняет действие, затем добавляем детали.', question: 'С can вопрос строится перестановкой: Can you read? С be: Is it a cat?', negative: 'С can добавляем not: I can not / can’t swim. С be: It is not a cat.' }
  if (id <= 24) return { tense: 'Настоящее · описание и действие', marker: 'Кто / что + is / are / can / действие + детали', why: 'Описываем текущие факты и умеем добавлять место, цвет, количество и время. Слова идут не в русском порядке, а по роли.', question: 'Be выносится вперёд: Are these books new? Can — Can you see?', negative: 'Not ставится после be или can: These are not new. I can not swim.' }
  return present
}

export function getGrammarGuide(lesson: Lesson): GrammarGuide {
  const pattern = patterns[lesson.id]
  const blocks = pattern.split(';').map((row) => {
    const [text, role] = row.split('|')
    return { text, role }
  })
  const group = [...groups, modalGroup].find((item) => item.ids.includes(lesson.id))
  const guide = group ?? baseGuide(lesson.id)
  return { blocks, tense: guide.tense, marker: guide.marker, why: guide.why, question: guide.question, negative: guide.negative }
}
