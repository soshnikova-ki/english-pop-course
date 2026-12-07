export type PhonicsPart = { word: string; ipa?: string; focus: string }
export type PhonicsInfo = {
  ruleId: string
  focus: string
  sound: string
  ipa?: string
  why: string
  chunks: string[]
  parts?: PhonicsPart[]
}
type Special = { ipa: string; focus: string; why: string; chunks?: string[] }
type Rule = { ruleId: string; focus: string; sound: string; why: string }

const special: Record<string, Special> = {
  'one': { ipa: '/wʌn/', focus: 'ONE — особое слово', why: 'Хотя слово начинается с O, его звук начинается с /w/. Это историческое исключение, которое запоминаем целиком.' },
  'two': { ipa: '/tuː/', focus: 'WO — /uː/', why: 'W здесь не произносится. Сочетание wo даёт /uː/, поэтому two звучит как too.' },
  'three': { ipa: '/θriː/', focus: 'TH + EE', why: 'TH требует язык между зубами, а EE даёт долгий /iː/. Не заменяй первый звук на /s/.' },
  'four': { ipa: '/fɔːr/', focus: 'OUR — /ɔːr/', why: 'В слове four сочетание our читается /ɔːr/. Это устойчивое чтение, отличное от our в слове our.' },
  'eight': { ipa: '/eɪt/', focus: 'EIGH — /eɪ/', why: 'EIGH — единая буквенная команда: она даёт /eɪ/, а GH не произносится.' },
  'nine': { ipa: '/naɪn/', focus: 'I…E — /aɪ/', why: 'Немая E открывает I: буква читается как /aɪ/. Конечная E сама не звучит.' },
  'eleven': { ipa: '/ɪˈlevən/', focus: 'Ударение на LEV', why: 'Делим на e–lev–en. Главный слог lev начинается с /l/ и произносится сильнее остальных.' },
  'twelve': { ipa: '/twelv/', focus: 'E — /e/', why: 'В коротком слоге между согласными E даёт /e/. Финальная E отсутствует: слышим /v/ в конце.' },
  'thirteen': { ipa: '/ˌθɜːrˈtiːn/', focus: 'TH + IR + EE', why: 'TH — /θ/, IR — /ɜːr/, EE — /iː/. Основное ударение падает на teen.' },
  'twenty': { ipa: '/ˈtwenti/', focus: 'E + финальная Y', why: 'E в закрытом слоге — /e/, а Y в конце слова — /i/.' },
  'hello': { ipa: '/həˈləʊ/', focus: 'Ударение на LO', why: 'Первый слог слабый: he читается /hə/. Основной слог lo получает ударение и долгий /əʊ/.' },
  'hi': { ipa: '/haɪ/', focus: 'I в открытом слоге', why: 'Слово состоит из одного открытого слога: I читает своё алфавитное имя /aɪ/.' },
  'bye': { ipa: '/baɪ/', focus: 'YE — /aɪ/', why: 'В коротком слове bye сочетание ye даёт /aɪ/. Это устойчивое чтение.' },
  'my': { ipa: '/maɪ/', focus: 'Y — /aɪ/', why: 'В коротком ударном слове my буква Y передаёт /aɪ/, а не конечное /i/.' },
  'yes': { ipa: '/jes/', focus: 'Y в начале — /j/', why: 'В начале слова Y обычно согласная /j/, а E между согласными даёт /e/.' },
  'no': { ipa: '/nəʊ/', focus: 'O в открытом слоге', why: 'Слог заканчивается на гласную, поэтому O читает своё имя /əʊ/.' },
  'old': { ipa: '/əʊld/', focus: 'O перед LD', why: 'Перед сочетанием ld буква O часто даёт долгий /əʊ/: old, cold. Это исключение из короткого закрытого слога.' },
  'cold': { ipa: '/kəʊld/', focus: 'O перед LD', why: 'O перед LD читается /əʊ/. Поэтому cold не имеет короткого /ɒ/.' },
  'call': { ipa: '/kɔːl/', focus: 'ALL — /ɔːl/', why: 'Сочетание all даёт /ɔːl/: A меняет обычный короткий звук перед двумя L.' },
  'ball': { ipa: '/bɔːl/', focus: 'ALL — /ɔːl/', why: 'ALL читается /ɔːl/ как единое сочетание. Не используй здесь короткое /æ/.' },
  'small': { ipa: '/smɔːl/', focus: 'ALL — /ɔːl/', why: 'Финальное all даёт /ɔːl/, а начальные s и m произносятся слитно.' },
  'hall': { ipa: '/hɔːl/', focus: 'ALL — /ɔːl/', why: 'Как и в ball, сочетание all даёт /ɔːl/.' },
  'warm': { ipa: '/wɔːrm/', focus: 'W + AR', why: 'W перед AR меняет его чтение: в warm слышится /wɔːr/, а не /wɑːr/.' },
  'water': { ipa: '/ˈwɔːtər/', focus: 'WA + ER', why: 'Первый слог wa даёт /wɔː/, а невыделенное er в конце — короткое /ər/.' },
  'wash': { ipa: '/wɑːʃ/', focus: 'WA + SH', why: 'После W буква A здесь даёт /ɑː/, а SH работает как один звук /ʃ/.' },
  'watch': { ipa: '/wɑːtʃ/', focus: 'WA + TCH', why: 'WA даёт /ɑː/, а TCH передаёт один звук /tʃ/.' },
  'was': { ipa: '/wʌz/', focus: 'WAS — особая форма', why: 'Это прошлая форма be с особым чтением: A даёт /ʌ/, а S звонкое /z/.' },
  'were': { ipa: '/wɜːr/', focus: 'WERE — /wɜːr/', why: 'Were — особая форма be. Сочетание ere здесь даёт /ɜːr/, а не /eər/.' },
  'is': { ipa: '/ɪz/', focus: 'S — /z/', why: 'I короткое /ɪ/, а S между голосовыми звуками звонкое /z/.' },
  'are': { ipa: '/ɑːr/', focus: 'ARE — /ɑːr/', why: 'В слове are буква E не произносится, а A даёт /ɑː/.' },
  'the': { ipa: '/ðə/', focus: 'TH + слабое E', why: 'TH звонкое /ð/. Обычно перед согласным звуком the произносится /ðə/; перед гласной возможно /ði/.' },
  'this': { ipa: '/ðɪs/', focus: 'TH звонкое + I', why: 'В this TH даёт /ð/, а I в закрытом слоге — короткое /ɪ/.' },
  'that': { ipa: '/ðæt/', focus: 'TH звонкое + A', why: 'TH — /ð/, A в закрытом слоге — /æ/.' },
  'these': { ipa: '/ðiːz/', focus: 'E…E — /iː/', why: 'TH — /ð/, немая E делает первую E долгой /iː/, а финальная S звонкая /z/.' },
  'those': { ipa: '/ðəʊz/', focus: 'O…E — /əʊ/', why: 'Немая E открывает O в /əʊ/, TH — /ð/, финальная S — /z/.' },
  'can’t': { ipa: '/kænt/', focus: 'CAN + сокращение', why: 'Can’t — сокращение cannot. Апостроф заменяет пропущенные буквы, а A сохраняет /æ/.', chunks: ['ca', 'n’t'] },
  'don’t': { ipa: '/dəʊnt/', focus: 'DO + сокращение', why: 'Don’t — сокращение do not. O здесь даёт /əʊ/, апостроф заменяет пропущенное O.', chunks: ['do', 'n’t'] },
  'doesn’t': { ipa: '/ˈdʌzənt/', focus: 'DOES + сокращение', why: 'Основа does читается /dʌz/, к ней добавляется /ənt/. Не читай каждую букву отдельно.', chunks: ['does', 'n’t'] },
  'do': { ipa: '/duː/', focus: 'DO — особое чтение', why: 'В слове do буква O даёт долгий /uː/. Это исключение, а не короткое O.' },
  'does': { ipa: '/dʌz/', focus: 'DOES — /dʌz/', why: 'У does особое чтение: oe даёт /ʌ/, а S звонкое /z/.' },
  'could': { ipa: '/kʊd/', focus: 'OUL + немая L', why: 'OUL даёт /ʊ/, а L не произносится. То же правило работает в should и would.' },
  'should': { ipa: '/ʃʊd/', focus: 'SH + OUL + немая L', why: 'SH — /ʃ/, OUL — /ʊ/, L не произносится.' },
  'would': { ipa: '/wʊd/', focus: 'WOUL + немая L', why: 'Начальное W даёт /w/, OUL — /ʊ/, L молчит.' },
  'what': { ipa: '/wʌt/', focus: 'WH + особое A', why: 'WH здесь даёт /w/, а A после него — /ʌ/. Это частотное исключение.' },
  'where': { ipa: '/wer/', focus: 'WH + ERE', why: 'WH даёт /w/, а ERE — /er/. Конечная E не читается отдельно.' },
  'when': { ipa: '/wen/', focus: 'WH + E', why: 'WH даёт /w/, E между согласными — короткое /e/.' },
  'who': { ipa: '/huː/', focus: 'WHO — /huː/', why: 'В who слышится /h/, а W не произносится. O даёт долгий /uː/.' },
  'why': { ipa: '/waɪ/', focus: 'WH + Y', why: 'WH даёт /w/, а ударная Y в коротком слове — /aɪ/.' },
  'how': { ipa: '/haʊ/', focus: 'OW — /aʊ/', why: 'Здесь OW передаёт дифтонг /aʊ/, а не /əʊ/ как в slow.' },
  'now': { ipa: '/naʊ/', focus: 'OW — /aʊ/', why: 'OW в now даёт /aʊ/. Сравни с slow, где OW читается /əʊ/.' },
  'today': { ipa: '/təˈdeɪ/', focus: 'Слабое TO + AY', why: 'Первый слог без ударения читается /tə/, а AY в ударном слоге даёт /eɪ/.' },
  'tomorrow': { ipa: '/təˈmɑːrəʊ/', focus: 'Ударение на MOR', why: 'Начальное to слабое /tə/. Ударный слог mor и финальное ow дают /mɑːrəʊ/.' },
  'tonight': { ipa: '/təˈnaɪt/', focus: 'Слабое TO + IGH', why: 'Первый слог — /tə/, а IGH в ударном слоге — /aɪ/.' },
  'yesterday': { ipa: '/ˈjɛstərdeɪ/', focus: 'Y + ER + AY', why: 'Начальная Y — /j/. ER без сильного ударения — /ər/, AY — /eɪ/.' },
  'ago': { ipa: '/əˈɡəʊ/', focus: 'Слабое A + открытое O', why: 'Первая A без ударения почти исчезает в /ə/. O в конце читает /əʊ/.' },
  'again': { ipa: '/əˈɡen/', focus: 'Слабое A + особое AIN', why: 'В американском варианте Sarah again обычно звучит /əˈɡen/. Начальное A слабое /ə/.' },
  'later': { ipa: '/ˈleɪtər/', focus: 'Открытый слог LA + ER', why: 'A в открытом слоге la даёт /eɪ/, а конечное ER без ударения — /ər/.' },
  'any': { ipa: '/ˈeni/', focus: 'ANY — особое A', why: 'A в any даёт /e/, хотя обычное короткое A было бы /æ/. Финальная Y — /i/.' },
  'many': { ipa: '/ˈmeni/', focus: 'MANY — особое A', why: 'Как и any, many читается с /e/. Это исключение запоминаем целиком.' },
  'some': { ipa: '/sʌm/', focus: 'O…E — /ʌ/', why: 'В some O перед немой E даёт /ʌ/, а не /əʊ/. Это частотное исключение.' },
  'come': { ipa: '/kʌm/', focus: 'O…E — /ʌ/', why: 'Как и some, come читается с /ʌ/. Немая E не создаёт здесь долгий звук.' },
  'live': { ipa: '/lɪv/', focus: 'LIVE — глагол', why: 'Глагол live («жить») читается с коротким /ɪv/. Долгий /laɪv/ относится к другому значению — «живой эфир».' },
  'have': { ipa: '/hæv/', focus: 'HAVE — особое A', why: 'В have A остаётся коротким /æ/, несмотря на финальную E. Это очень частотное исключение.' },
  'friend': { ipa: '/frend/', focus: 'IE — /e/', why: 'В friend сочетание IE даёт короткое /e/, а не /iː/. Это исключение.' },
  'head': { ipa: '/hed/', focus: 'EA — /e/', why: 'EA обычно может дать /iː/, но в head читается /e/. То же сочетание встречается в bread.' },
  'bread': { ipa: '/bred/', focus: 'EA — /e/', why: 'EA здесь даёт /e/. Сравни read /riːd/: одинаковые буквы могут читаться по-разному.' },
  'breakfast': { ipa: '/ˈbrekfəst/', focus: 'BREAK + FAST', why: 'Первая часть break имеет особое чтение /brek/, а второй слог без ударения — /fəst/.' },
  'tired': { ipa: '/ˈtaɪərd/', focus: 'TIRE + ED', why: 'База tire даёт /taɪə/, а ED добавляет /d/. Это не форма с отдельным слогом /ɪd/.' },
  'excited': { ipa: '/ɪkˈsaɪtɪd/', focus: 'Ударение на CI + ED', why: 'Основной слог ci читается /saɪ/. После /t/ окончание ED даёт отдельный /ɪd/.' },
  'worried': { ipa: '/ˈwʌrid/', focus: 'WOR + IE + ED', why: 'WOR здесь даёт /wʌr/, а не /wɔːr/. Финальная часть -ied звучит /id/.' },
  'busy': { ipa: '/ˈbɪzi/', focus: 'U — /ɪ/, S — /z/', why: 'В busy буква U необычно даёт /ɪ/, S звонкая /z/, финальная Y — /i/.' },
  'usually': { ipa: '/ˈjuːʒuəli/', focus: 'U + S + LY', why: 'Начальная U даёт /juː/, а S между гласными передаёт мягкий /ʒ/. Не читай её как /s/.' },
  'always': { ipa: '/ˈɔːlweɪz/', focus: 'AL + WAY', why: 'AL даёт /ɔːl/, way — /weɪ/. Слово состоит из двух знакомых частей.' },
  'often': { ipa: '/ˈɔːfən/', focus: 'OFTEN — выбери тихий вариант', why: 'Буква T может молчать: /ˈɔːfən/. Вариант с /t/ тоже существует, но для ясной речи используем тихий T.' },
  'sometimes': { ipa: '/ˈsʌmtaɪmz/', focus: 'SOME + TIME + S', why: 'Some даёт /sʌm/, time — /taɪm/. Финальная S звонкая /z/.' },
  'never': { ipa: '/ˈnevər/', focus: 'E + ER', why: 'E в закрытом слоге — /e/, ER в конце без ударения — /ər/.' },
  'answer': { ipa: '/ˈænsər/', focus: 'ANSWER — немая W', why: 'W в answer не произносится. Слово звучит /ˈænsər/, а не «ансвер».' },
  'question': { ipa: '/ˈkwɛstʃən/', focus: 'QU + TION', why: 'QU даёт /kw/. После S сочетание TION здесь звучит /tʃən/, а не обычное /ʃən/.' },
  'listen': { ipa: '/ˈlɪsən/', focus: 'LISTEN — немая T', why: 'T в середине listen не произносится. Остаётся /ˈlɪsən/.' },
  'castle': { ipa: '/ˈkæsəl/', focus: 'CASTLE — немая T', why: 'T в castle молчит, а финальное LE даёт слабый /əl/.' },
  'island': { ipa: '/ˈaɪlənd/', focus: 'ISLAND — немая S', why: 'Начальное I открытое /aɪ/, а S в середине не произносится.' },
  'guess': { ipa: '/ɡes/', focus: 'GU + E', why: 'U после G помогает сохранить твёрдый /ɡ/ и сама не читается. E даёт /e/.' },
  'guest': { ipa: '/ɡest/', focus: 'GU + E', why: 'U в guest не произносится, а G остаётся твёрдым /ɡ/. E короткое /e/.' },
  'guide': { ipa: '/ɡaɪd/', focus: 'GU + I…E', why: 'U после G не читается, а немая E открывает I в /aɪ/.' },
  'fruit': { ipa: '/fruːt/', focus: 'UI — /uː/', why: 'UI в fruit передаёт долгий /uː/. Начальные f и r произносятся слитно.' },
  'true': { ipa: '/truː/', focus: 'UE — /uː/', why: 'UE в конце true даёт /uː/.' },
  'buy': { ipa: '/baɪ/', focus: 'UY — /aɪ/', why: 'UY в buy читается /aɪ/: это особое короткое слово.' },
  'right': { ipa: '/raɪt/', focus: 'IGH — /aɪ/', why: 'IGH образует /aɪ/, а GH не произносится. Финальное T слышно чётко.' },
  'straight': { ipa: '/streɪt/', focus: 'AIGH — /eɪ/', why: 'AIGH в straight даёт /eɪ/. Начальные s, t, r соединяются без лишних гласных.' },
  'night': { ipa: '/naɪt/', focus: 'IGH — /aɪ/', why: 'IGH даёт /aɪ/, GH молчит.' },
  'near': { ipa: '/nɪr/', focus: 'EAR — /ɪr/', why: 'В near сочетание EAR передаёт /ɪr/.' },
  'dear': { ipa: '/dɪr/', focus: 'EAR — /ɪr/', why: 'Как и near, EAR читается /ɪr/.' },
  'opposite': { ipa: '/ˈɑːpəzət/', focus: 'Три слога', why: 'Делим op–o–site. Ударение на первый слог, последние два произносятся слабее.' },
  'between': { ipa: '/bɪˈtwiːn/', focus: 'Слабое BE + EE', why: 'Первый слог be слабый /bɪ/, EE в ударном слоге — долгий /iː/.' },
  'menu': { ipa: '/ˈmenjuː/', focus: 'ME + NU', why: 'Первый слог me — /me/, а финальное U даёт /juː/.' },
  'order': { ipa: '/ˈɔːrdər/', focus: 'OR + ER', why: 'OR даёт /ɔːr/, а конечное ER без ударения — /ər/.' },
  'sandwich': { ipa: '/ˈsænwɪtʃ/', focus: 'SAND + WICH', why: 'В быстром естественном слове D ослабляется. Сначала учим ясное /ˈsænwɪtʃ/ без лишнего ударения.' },
  'tea': { ipa: '/tiː/', focus: 'EA — /iː/', why: 'EA даёт долгий /iː/.' },
  'cheap': { ipa: '/tʃiːp/', focus: 'CH + EA', why: 'CH — /tʃ/, EA — /iː/.' },
  'expensive': { ipa: '/ɪkˈspensɪv/', focus: 'Ударение на SPEN', why: 'Начальное ex читается /ɪk/ перед /s/. Ударение падает на spen, остальные слоги слабее.' },
  'change': { ipa: '/tʃeɪndʒ/', focus: 'A…E + мягкое G', why: 'Немая E открывает A в /eɪ/ и делает G мягким /dʒ/.' },
  'phone': { ipa: '/fəʊn/', focus: 'PH + O…E', why: 'PH даёт /f/, а немая E открывает O в /əʊ/.' },
  'message': { ipa: '/ˈmesɪdʒ/', focus: 'E + мягкое G', why: 'E в первом слоге короткое /e/. Перед E буква G даёт мягкое /dʒ/.' },
  'speak': { ipa: '/spiːk/', focus: 'EA — /iː/', why: 'EA даёт долгий /iː/, а начальные s и p идут слитно.' },
  'doctor': { ipa: '/ˈdɑːktər/', focus: 'O + OR', why: 'O в первом закрытом слоге даёт /ɑː/ у Sarah, а ER в конце — /ər/.' },
  'headache': { ipa: '/ˈhedeɪk/', focus: 'HEAD + ACHE', why: 'Head имеет особое /hed/, а ache — /eɪk/. Вместе: /ˈhedeɪk/.' },
  'cough': { ipa: '/kɔːf/', focus: 'OUGH — /ɔːf/', why: 'OUGH в cough неожиданно даёт /ɔːf/. Это одно из особых чтений, которые нужно запомнить.' },
  'stomach ache': { ipa: '/ˈstʌmək eɪk/', focus: 'Две части: STOMACH + ACHE', why: 'Stomach имеет особое /ˈstʌmək/, ache читается /eɪk/. Сначала произнеси каждую часть отдельно.' },
  'medicine': { ipa: '/ˈmedəsɪn/', focus: 'Ударение на первый слог', why: 'Основной слог med — /med/. Следующие слоги короче и слабее.' },
  'cinema': { ipa: '/ˈsɪnəmə/', focus: 'Мягкое C', why: 'Перед I буква C даёт /s/. Ударение на первый слог sin.' },
  'picnic': { ipa: '/ˈpɪknɪk/', focus: 'Два закрытых слога', why: 'pic–nic: обе буквы I читаются коротко /ɪ/, а C в обоих случаях — /k/.' },
  'instrument': { ipa: '/ˈɪnstrəmənt/', focus: 'IN + STRU + MENT', why: 'Начальный слог in — /ɪn/. Сочетание str произносится слитно, ударение на первом слоге.' },
  'collect': { ipa: '/kəˈlekt/', focus: 'Слабое CO + E', why: 'Первый слог co без ударения — /kə/. В ударном lect буква E даёт /e/.' },
  'repeat': { ipa: '/rɪˈpiːt/', focus: 'Слабое RE + EE', why: 'Первый слог re — /rɪ/, а EE в ударном слоге даёт /iː/.' },
  'understand': { ipa: '/ˌʌndərˈstænd/', focus: 'UNDER + STAND', why: 'U в under даёт /ʌ/, а A в stand — /æ/. Слово легче прочитать по двум знакомым частям.' },
  'mean': { ipa: '/miːn/', focus: 'EA — /iː/', why: 'EA даёт долгий /iː/.' },
  'slowly': { ipa: '/ˈsləʊli/', focus: 'OW + LY', why: 'OW даёт /əʊ/, а финальное LY — /li/.' },
  'arrive': { ipa: '/əˈraɪv/', focus: 'Слабое A + I…E', why: 'Первая A без ударения — /ə/, немая E открывает I в /aɪ/.' },
  'leave': { ipa: '/liːv/', focus: 'EA — /iː/', why: 'EA даёт долгий /iː/, финальная E не произносится.' },
  'played': { ipa: '/pleɪd/', focus: 'AY + ED = /d/', why: 'AY даёт /eɪ/. После звонкого звука /eɪ/ окончание ED произносится как /d/, без отдельного слога.' },
  'watched': { ipa: '/wɑːtʃt/', focus: 'WATCH + ED = /t/', why: 'После глухого /tʃ/ окончание ED тоже глухое /t/. Отдельного /ɪd/ нет.' },
  'visited': { ipa: '/ˈvɪzɪtɪd/', focus: 'VISIT + ED = /ɪd/', why: 'После конечного /t/ окончание ED образует отдельный слог /ɪd/. Иначе два /t/ слились бы.' },
  'helped': { ipa: '/helpt/', focus: 'HELP + ED = /t/', why: 'После глухого /p/ окончание ED звучит /t/, без дополнительного слога.' },
  'cleaned': { ipa: '/kliːnd/', focus: 'CLEAN + ED = /d/', why: 'EA даёт /iː/. После звонкого /n/ окончание ED произносится /d/.' },
  'cooked': { ipa: '/kʊkt/', focus: 'COOK + ED = /t/', why: 'OO даёт короткое /ʊ/. После глухого /k/ окончание ED — /t/.' },
  'went': { ipa: '/went/', focus: 'GO → WENT', why: 'Went — особая прошлая форма go. Её нельзя образовать добавлением -ed; читаем с коротким /e/.' },
  'saw': { ipa: '/sɔː/', focus: 'AW — /ɔː/', why: 'AW даёт долгий /ɔː/. Saw — прошлая форма see.' },
  'had': { ipa: '/hæd/', focus: 'A — /æ/', why: 'A в закрытом слоге даёт /æ/. Had — особая прошлая форма have.' },
  'ate': { ipa: '/eɪt/', focus: 'ATE — особая форма', why: 'Ate — прошлая форма eat и читается /eɪt/, как eight.' },
  'made': { ipa: '/meɪd/', focus: 'A…E — /eɪ/', why: 'Немая E открывает A в /eɪ/. Made — прошлая форма make.' },
  'took': { ipa: '/tʊk/', focus: 'OO — /ʊ/', why: 'OO здесь короткое /ʊ/, а не долгое /uː/. Took — прошлая форма take.' },
  'soon': { ipa: '/suːn/', focus: 'OO — /uː/', why: 'OO в soon даёт долгий /uː/. Сравни took, где OO короткое.' },
  'future': { ipa: '/ˈfjuːtʃər/', focus: 'FU + TURE', why: 'U даёт /juː/, а сочетание ture в слабом слоге — /tʃər/.' },
  'young': { ipa: '/jʌŋ/', focus: 'YOU + NG', why: 'Начальная Y даёт /j/, OU здесь /ʌ/, а NG — один носовой /ŋ/ без отдельного /g/.' },
  'slow': { ipa: '/sləʊ/', focus: 'OW — /əʊ/', why: 'OW в slow даёт /əʊ/. Сравни now, где то же сочетание читается /aʊ/.' },
  'worst': { ipa: '/wɜːrst/', focus: 'WOR — /wɜːr/', why: 'WOR в worst даёт /wɜːr/. Это особая форма сравнения bad.' },
  'biggest': { ipa: '/ˈbɪɡɪst/', focus: 'BIG + EST', why: 'При добавлении -est G удваивается: big → biggest. Обе I краткие /ɪ/.' },
  'fastest': { ipa: '/ˈfæstɪst/', focus: 'FAST + EST', why: 'A сохраняет /æ/, а -est добавляет слабый слог /ɪst/.' },
  'funniest': { ipa: '/ˈfʌniɪst/', focus: 'FUNNY + EST', why: 'U в fun — /ʌ/. При образовании funny → funniest меняем Y на I и добавляем -est.' },
  'easiest': { ipa: '/ˈiːziɪst/', focus: 'EASY + EST', why: 'Первый слог easy начинается с /iː/. При добавлении -est Y меняется на I.' },
  'character': { ipa: '/ˈkærəktər/', focus: 'CH — /k/', why: 'В character сочетание CH необычно даёт /k/, а не /tʃ/. Это слово греческого происхождения.' },
  'event': { ipa: '/ɪˈvent/', focus: 'Слабое E + ударное VENT', why: 'Первый слог e — /ɪ/. В ударном vent буква E даёт /e/.' },
  'problem': { ipa: '/ˈprɑːbləm/', focus: 'PRO + слабое BLEM', why: 'Начальные p и r идут слитно. Ударение на первый слог, второй слабый /bləm/.' },
  'solution': { ipa: '/səˈluːʃən/', focus: 'LU + TION', why: 'U в ударном слоге даёт /uː/, а TION образует /ʃən/.' },
  'ending': { ipa: '/ˈendɪŋ/', focus: 'END + ING', why: 'E короткое /e/, а ING даёт /ɪŋ/ без отдельного /g/.' },
  'setting': { ipa: '/ˈsetɪŋ/', focus: 'SET + ING', why: 'При set → setting T удваивается. E остаётся /e/, ING — /ɪŋ/.' },
  'dream': { ipa: '/driːm/', focus: 'EA — /iː/', why: 'EA даёт долгий /iː/, начальные d и r идут слитно.' },
  'family': { ipa: '/ˈfæməli/', focus: 'FAM + I + LY', why: 'Первый слог fam ударный с /æ/. Средние слоги произносятся слабее.' },
  'email': { ipa: '/ˈiːmeɪl/', focus: 'E + MAIL', why: 'Начальная E открытая /iː/, а AI в mail даёт /eɪ/.' },
  'subject': { ipa: '/ˈsʌbdʒɪkt/', focus: 'SUB + JECT', why: 'U в первом слоге — /ʌ/. Перед E буква G даёт мягкое /dʒ/.' },
  'reply': { ipa: '/rɪˈplaɪ/', focus: 'Слабое RE + Y', why: 'Первый слог re слабый /rɪ/. В ударном ply финальная Y даёт /aɪ/.' },
  'attach': { ipa: '/əˈtætʃ/', focus: 'Слабое A + TCH', why: 'Первая A без ударения — /ə/. В ударном слоге A — /æ/, TCH — /tʃ/.' },
  'journey': { ipa: '/ˈdʒɜːrni/', focus: 'JOUR + NEY', why: 'JOUR здесь даёт /dʒɜːr/, а NEY в слабом конце — /ni/.' },
  'arrived': { ipa: '/əˈraɪvd/', focus: 'ARRIVE + ED = /d/', why: 'I…E даёт /aɪ/. После звонкого /v/ окончание ED произносится /d/.' },
  'stayed': { ipa: '/steɪd/', focus: 'STAY + ED = /d/', why: 'AY даёт /eɪ/. После гласного звука ED произносится /d/, без нового слога.' },
  'explored': { ipa: '/ɪkˈsplɔːrd/', focus: 'EX + PLOR + ED', why: 'Ударный слог plor даёт /plɔːr/. После /r/ окончание ED звонкое /d/.' },
  'returned': { ipa: '/rɪˈtɜːrnd/', focus: 'RETURN + ED = /d/', why: 'UR в ударном слоге даёт /ɜːr/. ED после /n/ произносится /d/.' },
  'souvenir': { ipa: '/ˌsuːvəˈnɪr/', focus: 'SOU + VE + NIR', why: 'Первый слог sou даёт /suː/. Основное ударение падает на последний слог nir.' },
  'station': { ipa: '/ˈsteɪʃən/', focus: 'A + TION', why: 'A даёт /eɪ/, а TION в слабом слоге — /ʃən/.' },
  'square': { ipa: '/skwer/', focus: 'QU + ARE', why: 'QU даёт /kw/, ARE в конце — /er/.' },
  'local': { ipa: '/ˈləʊkəl/', focus: 'Открытое O + CAL', why: 'O в открытом слоге lo даёт /əʊ/. Конечное CAL без ударения — /kəl/.' },
  'password': { ipa: '/ˈpæswɜːrd/', focus: 'PASS + WORD', why: 'PASS читается с /æs/. WORD имеет особое /wɜːrd/, а не /wɔːrd/.' },
  'website': { ipa: '/ˈwebsaɪt/', focus: 'WEB + SITE', why: 'E в web — /e/. В site немая E открывает I в /aɪ/.' },
  'share': { ipa: '/ʃer/', focus: 'SH + ARE', why: 'SH даёт /ʃ/, ARE в конце — /er/.' },
  'private': { ipa: '/ˈpraɪvət/', focus: 'PRI + слабое VATE', why: 'В ударном pri буква I даёт /aɪ/. Второй слог слабый /vət/.' },
  'safe': { ipa: '/seɪf/', focus: 'A…E — /eɪ/', why: 'Немая E открывает A в /eɪ/, финальная F слышна /f/.' },
  'nature': { ipa: '/ˈneɪtʃər/', focus: 'A + TURE', why: 'A в открытом ударном слоге — /eɪ/, а TURE — /tʃər/.' },
  'river': { ipa: '/ˈrɪvər/', focus: 'I + ER', why: 'I в закрытом слоге — /ɪ/, ER в конце — /ər/.' },
  'forest': { ipa: '/ˈfɔːrɪst/', focus: 'OR + EST', why: 'OR даёт /ɔːr/. Второй слог без сильного ударения — /ɪst/.' },
  'protect': { ipa: '/prəˈtekt/', focus: 'Слабое PRO + ECT', why: 'Первый слог pro — /prə/. В ударном tect буква E даёт /e/.' },
  'opinion': { ipa: '/əˈpɪnjən/', focus: 'Слабое O + PIN + ION', why: 'Начальное O слабое /ə/. Ударение на pin, а финальное ion — /jən/.' },
  'agree': { ipa: '/əˈɡriː/', focus: 'Слабое A + EE', why: 'Первая A — /ə/, EE в ударном слоге — /iː/.' },
  'disagree': { ipa: '/ˌdɪsəˈɡriː/', focus: 'DIS + A + GREE', why: 'Приставка dis даёт /dɪs/, средняя A слабая /ə/, EE ударное /iː/.' },
  'because': { ipa: '/bɪˈkɔːz/', focus: 'Слабое BE + CAUSE', why: 'Первый слог be — /bɪ/. Основная часть cause даёт /kɔːz/ с финальным звонким /z/.' },
  'idea': { ipa: '/aɪˈdɪə/', focus: 'Ударение на DE', why: 'Начальная I открытая /aɪ/. Ударение падает на второй слог de.' },
  'choose': { ipa: '/tʃuːz/', focus: 'CH + OO + SE', why: 'CH — /tʃ/, OO — /uː/, финальная SE звонкая /z/.' },
  'decide': { ipa: '/dɪˈsaɪd/', focus: 'Слабое DE + I…E + мягкое C', why: 'Первый слог de — /dɪ/. Немая E открывает I, а C перед E даёт /s/.' },
  'solve': { ipa: '/sɑːlv/', focus: 'O + LVE', why: 'O в закрытом слоге у Sarah даёт /ɑː/. Финальная E не звучит.' },
  'together': { ipa: '/təˈɡeðər/', focus: 'Слабое TO + GE + THER', why: 'Первый слог to — /tə/. TH в together звонкое /ð/, а не /θ/.' },
  'podcast': { ipa: '/ˈpɑːdkæst/', focus: 'POD + CAST', why: 'Два закрытых слога: O даёт /ɑː/ у Sarah, A — /æ/.' },
  'microphone': { ipa: '/ˈmaɪkrəˌfəʊn/', focus: 'MICRO + PHONE', why: 'I в micro — /aɪ/. PH — /f/, а O…E в phone — /əʊ/.' },
  'record': { ipa: '/rɪˈkɔːrd/', focus: 'RECORD — глагол', why: 'Здесь record — «записывать», поэтому ударение на второй слог /kɔːrd/. У существительного оно было бы на первом.' },
  'carefully': { ipa: '/ˈkerfəli/', focus: 'CARE + FULLY', why: 'В care сочетание ARE даёт /er/. Суффикс fully произносится слабее /fəli/.' },
  'check': { ipa: '/tʃek/', focus: 'CH + E + CK', why: 'CH и CK передают по одному звуку: /tʃ/ и /k/. E между ними короткое /e/.' },
  'context': { ipa: '/ˈkɑːntekst/', focus: 'CON + TEXT', why: 'O в первом слоге — /ɑː/ у Sarah, E во втором — /e/.' },
  'introduction': { ipa: '/ˌɪntrəˈdʌkʃən/', focus: 'INTRO + DUC + TION', why: 'U в ударном duc даёт /ʌ/, а TION — /ʃən/.' },
  'story': { ipa: '/ˈstɔːri/', focus: 'OR + Y', why: 'OR даёт /ɔːr/, финальная Y — /i/.' },
  'celebrate': { ipa: '/ˈseləˌbreɪt/', focus: 'CEL + E + BRATE', why: 'C перед E мягкое /s/. В последнем слоге A…E даёт /eɪt/.' },
  'perform': { ipa: '/pərˈfɔːrm/', focus: 'Слабое PER + FORM', why: 'Первый слог per — /pər/. OR в ударном form даёт /ɔːr/.' },
  'confident': { ipa: '/ˈkɑːnfɪdənt/', focus: 'Ударение на CON', why: 'Первый слог con ударный. Следующие слоги слабее: /fɪdənt/.' },
  'achieve': { ipa: '/əˈtʃiːv/', focus: 'Слабое A + CH + IE', why: 'Начальная A — /ə/, CH — /tʃ/, IE в ударном слоге — /iː/.' },
  'goodbye': { ipa: '/ˌɡʊdˈbaɪ/', focus: 'GOOD + BYE', why: 'OO в good короткое /ʊ/, а BYE — /baɪ/. Основное ударение на bye.' },
  'seven': { ipa: '/ˈsevən/', focus: 'E + слабый EN', why: 'Первый слог sev ударный с /e/. Второй слог без ударения звучит /ən/.' },
  'pencil': { ipa: '/ˈpensəl/', focus: 'PEN + слабый CIL', why: 'Первый слог pen читается с /e/. Финальное cil слабое /səl/, C перед I мягкое /s/.' },
  'robot': { ipa: '/ˈrəʊbət/', focus: 'Открытое RO + слабый BOT', why: 'O в открытом ударном слоге ro даёт /əʊ/. Второй слог слабый /bət/.' },
  'rabbit': { ipa: '/ˈræbɪt/', focus: 'RAB + BIT', why: 'Два закрытых слога: A — /æ/, I — /ɪ/. Двойная B не создаёт двух отдельных звуков.' },
  'music': { ipa: '/ˈmjuzɪk/', focus: 'MU + SIC', why: 'U даёт /mjuː/, S между гласными звонкая /z/, а I в слабом слоге короткое /ɪ/.' },
  'museum': { ipa: '/mjuˈziːəm/', focus: 'MU + SE + UM', why: 'Начальное mu — /mju/. Основное ударение на se с долгим /iː/.' },
  'present': { ipa: '/ˈprezənt/', focus: 'PRE + слабый SENT', why: 'E в ударном present — /e/, S между гласными — /z/. Второй слог слабый /ənt/.' },
  'vegetables': { ipa: '/ˈvedʒtəbəlz/', focus: 'VEG + E + TABLES', why: 'В естественном слове средние гласные сокращаются. Слышим /ˈvedʒtəbəlz/, а не читаем каждую букву по отдельности.' },
  'comic': { ipa: '/ˈkɑːmɪk/', focus: 'COM + IC', why: 'O в закрытом слоге у Sarah — /ɑː/, I во втором слабом слоге — /ɪ/.' },
  'moment': { ipa: '/ˈməʊmənt/', focus: 'Открытое MO + MENT', why: 'O в открытом ударном слоге mo даёт /əʊ/. Второй слог слабый /mənt/.' },
  'you': { ipa: '/juː/', focus: 'YOU — /juː/', why: 'Y в начале даёт /j/, а OU в этом слове — долгий /uː/, а не /aʊ/.' },
  'to': { ipa: '/tuː/ или /tə/', focus: 'TO — сильная и слабая форма', why: 'Отдельно произносим /tuː/. В фразе без ударения to часто становится /tə/: go to school.' },
  'i': { ipa: '/aɪ/', focus: 'Личное местоимение I', why: 'Отдельная буква I в значении «я» всегда пишется с заглавной и читается /aɪ/.' },
  'a': { ipa: '/ə/ или /eɪ/', focus: 'Артикль A — слабая форма', why: 'В обычной фразе a не акцентируется и звучит /ə/: a cat. Отдельно как буква она называется /eɪ/.' },
  'of': { ipa: '/ʌv/ или /əv/', focus: 'OF — особое O и звонкое V', why: 'O здесь даёт слабое /ʌ/ или /ə/, а F необычно звонкая /v/.' },
  'few': { ipa: '/fjuː/', focus: 'EW — /juː/', why: 'EW в few передаёт /juː/. Это отличается от короткого E в pen.' },
  'every': { ipa: '/ˈevri/', focus: 'EV + ERY', why: 'В естественном every средняя E почти исчезает. Произносим два компактных слога /ˈevri/.' },
  't-shirt': { ipa: '/ˈtiː ʃɜːrt/', focus: 'Буква T + SHIRT', why: 'T — это название буквы /tiː/. В shirt сочетания SH и IR дают /ʃ/ и /ɜːr/.' },
  'pe': { ipa: '/ˌpiː ˈiː/', focus: 'PE — читаем буквы', why: 'PE — сокращение school subject. Называем каждую букву английским именем: P /piː/, E /iː/.' },
  'english': { ipa: '/ˈɪŋɡlɪʃ/', focus: 'NG + L + SH', why: 'В English после носового /ŋ/ слышится /ɡ/ — это отличается от sing. SH в конце даёт /ʃ/.' },
  'science': { ipa: '/ˈsaɪəns/', focus: 'SCI + ENCE', why: 'SC перед I даёт /s/, а I открытое /aɪ/. Финальное ence слабое /əns/.' },
  'drawing': { ipa: '/ˈdrɔːɪŋ/', focus: 'DRAW + ING', why: 'AW даёт /ɔː/, а ING добавляет /ɪŋ/. Начальные d и r идут слитно.' },
  'cycling': { ipa: '/ˈsaɪklɪŋ/', focus: 'CYCLE + ING', why: 'При добавлении -ing финальная E исчезает. Y в первом слоге даёт /aɪ/, C перед Y мягкое /s/.' },
  'angry': { ipa: '/ˈæŋɡri/', focus: 'ANG + RY', why: 'A — /æ/, NG здесь даёт /ŋɡ/ с слышимым /ɡ/, а финальная Y — /i/.' },
  'monday': { ipa: '/ˈmʌndeɪ/', focus: 'MON + DAY', why: 'O в mon даёт /ʌ/, а DAY — /deɪ/. День недели пишется с заглавной.' },
  'tuesday': { ipa: '/ˈtuːzdeɪ/', focus: 'TUE + DAY', why: 'В американском Sarah первая часть — /tuːz/, а DAY — /deɪ/.' },
  'wednesday': { ipa: '/ˈwɛnzdeɪ/', focus: 'WEDNESDAY — немая первая D', why: 'Первая D не произносится. Читаем /ˈwɛnzdeɪ/, а не каждую букву подряд.' },
  'thursday': { ipa: '/ˈθɜːrzdeɪ/', focus: 'TH + UR + DAY', why: 'TH — /θ/, UR — /ɜːr/, DAY — /deɪ/.' },
  'friday': { ipa: '/ˈfraɪdeɪ/', focus: 'FRI + DAY', why: 'I в открытом ударном слоге fri даёт /aɪ/, а DAY — /deɪ/.' },
  'saturday': { ipa: '/ˈsætərdeɪ/', focus: 'SATUR + DAY', why: 'Первый слог sat — /sæt/. Середина слабая /ər/, а DAY — /deɪ/.' },
  'sunday': { ipa: '/ˈsʌndeɪ/', focus: 'SUN + DAY', why: 'U в sun даёт /ʌ/, а DAY — /deɪ/.' },
  'routine': { ipa: '/ruːˈtiːn/', focus: 'ROU + TINE', why: 'OU здесь даёт /uː/, а не /aʊ/. Основное ударение на второй слог /tiːn/.' },
  'surname': { ipa: '/ˈsɜːrneɪm/', focus: 'SUR + NAME', why: 'UR в первом слоге — /ɜːr/. Во втором слоге немая E открывает A в /eɪ/.' },
  'country': { ipa: '/ˈkʌntri/', focus: 'OU + TRY', why: 'OU в country даёт /ʌ/, а не /aʊ/. Финальная Y — /i/.' },
  'from': { ipa: '/frʌm/ или /frəm/', focus: 'FROM — сильная и слабая форма', why: 'Отдельно from читается /frʌm/. В быстрой фразе O часто ослабляется до /ə/.' },
  'price': { ipa: '/praɪs/', focus: 'I…E + мягкое C', why: 'Немая E открывает I в /aɪ/ и делает C мягким /s/.' },
  'favourite': { ipa: '/ˈfeɪvrət/', focus: 'FAV + OUR + ITE', why: 'A в ударном слоге — /eɪ/. Окончание произносится коротко и слабо, без чтения каждой гласной.' },
  'cook': { ipa: '/kʊk/', focus: 'OO — короткое /ʊ/', why: 'OO в cook короткое /ʊ/. Сравни school, где OO долгое /uː/.' },
  'look': { ipa: '/lʊk/', focus: 'OO — короткое /ʊ/', why: 'OO в look даёт /ʊ/, как в cook и took.' },
  'book': { ipa: '/bʊk/', focus: 'OO — короткое /ʊ/', why: 'OO в book короткое /ʊ/. Это важная пара для сравнения с долгим soon.' },
  'sorry': { ipa: '/ˈsɑːri/', focus: 'SOR + RY', why: 'O в закрытом слоге у Sarah — /ɑː/, финальная Y — /i/.' },
  'much': { ipa: '/mʌtʃ/', focus: 'U + CH', why: 'U в закрытом слоге — /ʌ/, CH — один звук /tʃ/.' },
  'brother': { ipa: '/ˈbrʌðər/', focus: 'BRO + THER', why: 'O здесь даёт /ʌ/, TH звонкое /ð/, а ER в конце — /ər/.' },
  'grandma': { ipa: '/ˈɡrænmɑː/', focus: 'GRAND + MA', why: 'Первый слог имеет /æ/. В естественном grandma D ослабляется, финальное MA — /mɑː/.' },
  'grandpa': { ipa: '/ˈɡrænpɑː/', focus: 'GRAND + PA', why: 'Первый слог имеет /æ/. D часто ослабляется, а PA в конце — /pɑː/.' },
  'ruler': { ipa: '/ˈruːlər/', focus: 'RU + LER', why: 'U в открытом слоге ru даёт /uː/. ER в конце без ударения — /lər/.' },
  'notebook': { ipa: '/ˈnəʊtbʊk/', focus: 'NOTE + BOOK', why: 'Немая E в note открывает O в /əʊ/, а OO в book короткое /ʊ/.' },
  'apple': { ipa: '/ˈæpəl/', focus: 'APP + LE', why: 'A в ударном слоге — /æ/. Конечное LE образует слабый /əl/, а не читает E как отдельную букву.' },
  'cover': { ipa: '/ˈkʌvər/', focus: 'CO + VER', why: 'O в cover необычно даёт /ʌ/, а ER в конце — /ər/.' },
  'title': { ipa: '/ˈtaɪtəl/', focus: 'TI + TLE', why: 'I в ударном слоге ti — /aɪ/. Конечное TLE образует слабый /təl/.' },
  'picture': { ipa: '/ˈpɪktʃər/', focus: 'PIC + TURE', why: 'I в первом слоге короткое /ɪ/, а TURE даёт /tʃər/. Не используй здесь правило немой E.' },
  'author': { ipa: '/ˈɔːθər/', focus: 'AU + TH + OR', why: 'AU даёт /ɔː/, TH — /θ/, а финальное OR без сильного ударения — /ər/.' },
  'door': { ipa: '/dɔːr/', focus: 'OOR — /ɔːr/', why: 'OOR в door даёт /ɔːr/, а не долгий /uː/ как в soon.' },
  'shoes': { ipa: '/ʃuːz/', focus: 'SH + OE + S', why: 'SH — /ʃ/, OE в shoes — /uː/, а финальная S звонкая /z/.' },
  'yellow': { ipa: '/ˈjeləʊ/', focus: 'E + OW', why: 'E в первом слоге — /e/, а OW в конце — /əʊ/.' },
  'café': { ipa: '/kæˈfeɪ/', focus: 'CA + FÉ — ударение в конце', why: 'Первая A — /æ/, а ударное É в конце даёт /eɪ/. Акцент показывает особое чтение буквы.' },
  'circle': { ipa: '/ˈsɜːrkəl/', focus: 'Мягкое C + IR', why: 'C перед I даёт /s/. IR образует /ɜːr/, а финальное LE — слабый /əl/.' },
  'library': { ipa: '/ˈlaɪbreri/', focus: 'LI + BRARY', why: 'I в открытом ударном слоге li даёт /aɪ/. Начальные b и r в следующем слоге идут слитно.' },
  'room': { ipa: '/ruːm/', focus: 'OO — долгое /uː/', why: 'OO в room даёт долгий /uː/, в отличие от короткого звука в book.' },
  'foot': { ipa: '/fʊt/', focus: 'OO — короткое /ʊ/', why: 'OO в foot короткое /ʊ/. Сравни foot и room: одинаковое написание, разная длительность.' },
  'bedroom': { ipa: '/ˈbedruːm/', focus: 'BED + ROOM', why: 'E в bed короткое /e/, а OO в room долгое /uː/. Читаем два знакомых компонента вместе.' },
  'afternoon': { ipa: '/ˌæftərˈnuːn/', focus: 'AFTER + NOON', why: 'Основное ударение на noon. OO в нём долгое /uː/, а после R слышим /n/.' },
  'exercise': { ipa: '/ˈeksərˌsaɪz/', focus: 'EX + ER + CISE', why: 'Начальное ex — /eks/. В последнем слоге I…E даёт /aɪ/, а C перед E мягкое /s/.' },
  'invite': { ipa: '/ɪnˈvaɪt/', focus: 'Слабое IN + VITE', why: 'Первый слог in слабый /ɪn/. Во втором немая E открывает I в /aɪ/; ударение на втором слоге.' },
  'white': { ipa: '/waɪt/', focus: 'WH + I…E', why: 'WH здесь даёт /w/, а немая E открывает I в /aɪ/. Финальное T произносится чётко.' },
  'page': { ipa: '/peɪdʒ/', focus: 'A…E + мягкое G', why: 'Немая E открывает A в /eɪ/ и делает G мягким /dʒ/.' },
  'rice': { ipa: '/raɪs/', focus: 'I…E + мягкое C', why: 'Немая E открывает I в /aɪ/, а C перед E даёт /s/.' },
}

const vowelNames: Record<string, string> = { a: '/eɪ/', i: '/aɪ/', o: '/əʊ/', u: '/juː/', e: '/iː/' }
const shortVowels: Record<string, Rule> = {
  a: { ruleId: 'short-a', focus: 'A в закрытом слоге', sound: '/æ/', why: 'A между согласными обычно даёт короткое /æ/. Рот широко открыт, звук не растягиваем.' },
  e: { ruleId: 'short-e', focus: 'E в закрытом слоге', sound: '/e/', why: 'E между согласными обычно читается как короткое /e/.' },
  i: { ruleId: 'short-i', focus: 'I в закрытом слоге', sound: '/ɪ/', why: 'I в закрытом слоге даёт короткое расслабленное /ɪ/, а не долгое русское «и».' },
  o: { ruleId: 'short-o', focus: 'O в закрытом слоге', sound: '/ɑː/ у Sarah · /ɒ/ в Британии', why: 'В американском голосе Sarah короткое O приближается к /ɑː/. В британском варианте ты услышишь /ɒ/.' },
  u: { ruleId: 'short-u', focus: 'U в закрытом слоге', sound: '/ʌ/', why: 'U между согласными обычно даёт короткое /ʌ/. Губы расслаблены, звук не превращается в «у».' },
}

function ruleFor(word: string): Rule {
  const lower = word.toLowerCase()
  if (/tion$/.test(lower)) return { ruleId: 'tion', focus: 'TION', sound: '/ʃən/', why: 'TION в конце слова обычно образует один слабый слог /ʃən/. Буквы T и I не читаются отдельно.' }
  if (/ph/.test(lower)) return { ruleId: 'ph', focus: 'PH', sound: '/f/', why: 'PH работает как одна буквенная команда и даёт /f/.' }
  if (/tch|ch/.test(lower)) return { ruleId: 'ch', focus: 'CH / TCH', sound: '/tʃ/', why: 'CH или TCH передают один звук /tʃ/. Не разделяй его на /t/ и /sh/.' }
  if (/sh/.test(lower)) return { ruleId: 'sh', focus: 'SH', sound: '/ʃ/', why: 'SH — одна буквенная команда со звуком /ʃ/.' }
  if (/th/.test(lower)) return { ruleId: 'th', focus: 'TH', sound: '/θ/ или /ð/', why: 'TH требует кончик языка между зубами. В новых словах чаще слышен /θ/, а в служебных this, that, the — /ð/.' }
  if (/ck/.test(lower)) return { ruleId: 'ck', focus: 'CK', sound: '/k/', why: 'CK после короткой гласной даёт один звук /k/. Обе буквы вместе не удваивают звук.' }
  if (/ng/.test(lower)) return { ruleId: 'ng', focus: 'NG', sound: '/ŋ/', why: 'NG обычно даёт носовой /ŋ/. Не добавляй после него отдельное /g/.' }
  if (/nk/.test(lower)) return { ruleId: 'nk', focus: 'NK', sound: '/ŋk/', why: 'Перед K буква N становится носовой /ŋ/, поэтому NK звучит /ŋk/.' }
  if (/qu/.test(lower)) return { ruleId: 'qu', focus: 'QU', sound: '/kw/', why: 'QU почти всегда работает вместе и передаёт /kw/.' }
  if (/eigh|aigh/.test(lower)) return { ruleId: 'eigh', focus: 'EIGH / AIGH', sound: '/eɪ/', why: 'Эти длинные сочетания образуют один звук /eɪ/, а GH не произносится.' }
  if (/igh/.test(lower)) return { ruleId: 'igh', focus: 'IGH', sound: '/aɪ/', why: 'IGH даёт /aɪ/, а GH молчит.' }
  if (/ai|ay/.test(lower)) return { ruleId: 'ai-ay', focus: 'AI / AY', sound: '/eɪ/', why: 'AI обычно стоит в середине, AY — в конце. Обе команды дают /eɪ/.' }
  if (/ee/.test(lower)) return { ruleId: 'ee', focus: 'EE', sound: '/iː/', why: 'Две EE образуют один долгий звук /iː/.' }
  if (/ea/.test(lower)) return { ruleId: 'ea', focus: 'EA', sound: '/iː/', why: 'EA часто даёт долгий /iː/. Исключения вроде head и bread разбираются отдельно.' }
  if (/oa/.test(lower)) return { ruleId: 'oa', focus: 'OA', sound: '/əʊ/', why: 'OA обычно передаёт /əʊ/ как единое сочетание.' }
  if (/ou/.test(lower)) return { ruleId: 'ou', focus: 'OU', sound: '/aʊ/', why: 'OU часто передаёт дифтонг /aʊ/. Некоторые слова вроде could и young имеют особое чтение.' }
  if (/ow/.test(lower)) return { ruleId: 'ow', focus: 'OW', sound: '/əʊ/ или /aʊ/', why: 'OW может читаться /əʊ/ как в slow или /aʊ/ как в now. Сверяйся с записью Sarah и правилом карточки.' }
  if (/oi|oy/.test(lower)) return { ruleId: 'oi-oy', focus: 'OI / OY', sound: '/ɔɪ/', why: 'OI и OY образуют один дифтонг /ɔɪ/.' }
  if (/oo/.test(lower)) return { ruleId: 'oo', focus: 'OO', sound: '/uː/ или /ʊ/', why: 'OO может быть долгим /uː/ как в soon или коротким /ʊ/ как in took. Используй подсказку слова и запись.' }
  if (/ui/.test(lower)) return { ruleId: 'ui', focus: 'UI', sound: '/uː/ или немая U', why: 'UI в fruit даёт /uː/, но после G в guest буква U молчит и сохраняет твёрдое /g/.' }
  if (/ue/.test(lower)) return { ruleId: 'ue', focus: 'UE', sound: '/uː/', why: 'UE в конце слова часто передаёт /uː/.' }
  if (/ie/.test(lower)) return { ruleId: 'ie', focus: 'IE', sound: '/iː/', why: 'IE часто даёт долгий /iː/. Слово friend — важное исключение с /e/.' }
  if (/air/.test(lower)) return { ruleId: 'air', focus: 'AIR', sound: '/er/', why: 'AIR читается как единое сочетание /er/.' }
  if (/ear/.test(lower)) return { ruleId: 'ear', focus: 'EAR', sound: '/ɪr/', why: 'EAR в near и dear даёт /ɪr/. Другие слова с EAR могут иметь другое чтение.' }
  if (/ar/.test(lower)) return { ruleId: 'ar', focus: 'AR', sound: '/ɑːr/', why: 'AR обычно образует долгий /ɑːr/, а E после него не нужна.' }
  if (/or/.test(lower)) return { ruleId: 'or', focus: 'OR', sound: '/ɔːr/', why: 'OR обычно даёт /ɔːr/.' }
  if (/ir|ur/.test(lower)) return { ruleId: 'ir-ur', focus: 'IR / UR', sound: '/ɜːr/', why: 'IR и UR в ударном слоге обычно передают /ɜːr/.' }
  if (/er$/.test(lower)) return { ruleId: 'er', focus: 'ER в конце слова', sound: '/ər/', why: 'ER в конце без сильного ударения обычно читается коротко /ər/.' }
  if (/[aieou][^aeiou]e$/.test(lower)) {
    const vowel = lower.match(/[aieou](?=[^aeiou]e$)/)?.[0] ?? 'a'
    return { ruleId: 'magic-e', focus: `${vowel.toUpperCase()}…E — немая E`, sound: vowelNames[vowel], why: 'Финальная E сама не звучит, но открывает предыдущую гласную: она читает своё алфавитное имя.' }
  }
  if (/ing$/.test(lower)) return { ruleId: 'ing', focus: 'ING', sound: '/ɪŋ/', why: 'ING образует окончание /ɪŋ/. NG внутри него даёт один носовой звук /ŋ/.' }
  if (/[bcdfghjklmnpqrstvwxyz]y$/.test(lower)) return { ruleId: 'final-y', focus: 'Финальная Y', sound: '/i/', why: 'В конце многосложного слова Y обычно даёт короткое /i/. В коротких ударных my и why чтение другое — /aɪ/.' }
  if (/^[^aeiou]*[aeiou][^aeiou]+$/.test(lower)) {
    const vowel = lower.match(/[aeiou]/)?.[0] ?? 'a'
    return shortVowels[vowel]
  }
  if (/^[^aeiou]*[aieou]$/.test(lower)) {
    const vowel = lower.slice(-1)
    return { ruleId: 'open-vowel', focus: `Открытый слог с ${vowel.toUpperCase()}`, sound: vowelNames[vowel], why: 'Слог заканчивается на гласную, поэтому она может читать своё алфавитное имя.' }
  }
  return { ruleId: 'syllables', focus: 'Читаем по слогам', sound: 'Слушай Sarah по частям', why: 'Раздели слово на показанные буквенные части, произнеси их вместе и сверь с записью. Не добавляй русские гласные между согласными.' }
}

function chunkWord(word: string) {
  if (/\s/.test(word.trim())) return word.trim().split(/\s+/)
  const clusters = ['eigh', 'aigh', 'tion', 'ough', 'augh', 'tch', 'sh', 'ch', 'th', 'ph', 'wh', 'ck', 'ng', 'nk', 'qu', 'ee', 'ea', 'ai', 'ay', 'oa', 'ow', 'oi', 'oy', 'ou', 'oo', 'ie', 'ei', 'ey', 'ui', 'ue', 'air', 'ear', 'ar', 'or', 'er', 'ir', 'ur']
  const lower = word.toLowerCase()
  const chunks: string[] = []
  let index = 0
  while (index < word.length) {
    const cluster = clusters.find((item) => lower.startsWith(item, index))
    if (cluster) {
      chunks.push(word.slice(index, index + cluster.length))
      index += cluster.length
    } else {
      chunks.push(word[index])
      index += 1
    }
  }
  return chunks
}

export function getPhonics(word: string): PhonicsInfo {
  const key = word.trim().toLowerCase().replace(/['‘]/g, '’')
  const fixed = special[key]
  if (fixed) return { ruleId: 'special', focus: fixed.focus, sound: fixed.ipa, ipa: fixed.ipa, why: fixed.why, chunks: fixed.chunks ?? chunkWord(word) }
  if (/\s/.test(key)) {
    const parts = key.split(/\s+/).map((part) => {
      const info = getPhonics(part)
      return { word: part, ipa: info.ipa, focus: info.focus }
    })
    return { ruleId: 'phrase', focus: 'Фраза по словам', sound: 'Связная речь', why: 'Сначала произнеси каждое слово по отдельному правилу, затем соедини их без длинной паузы. Слабые служебные слова не нужно произносить сильнее главных.', chunks: chunkWord(word), parts }
  }
  const rule = ruleFor(key)
  return { ...rule, chunks: chunkWord(word) }
}
