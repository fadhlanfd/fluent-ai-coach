import type { Lesson, Tier, Unit } from '../types'

/**
 * Progressive curriculum. Lessons inside a tier unlock one after another;
 * a tier is open when the learner's CEFR level reaches it.
 */
export const CURRICULUM: Unit[] = [
  /* ================= BEGINNER (A1–A2) ================= */
  {
    id: 'b1',
    tier: 'beginner',
    title: 'Hello, World!',
    subtitle: 'Greetings, introductions & the verb "to be"',
    icon: 'coffee',
    lessons: [
      {
        id: 'b1-l1',
        title: 'Introduce yourself',
        description: 'Say who you are, where you are from and what you do.',
        xp: 20,
        exercises: [
          {
            kind: 'flashcards',
            cards: [
              { word: 'introduce', phonetic: '/ˌɪn.trəˈdjuːs/', meaningId: 'memperkenalkan', example: 'Let me introduce myself.', partOfSpeech: 'verb' },
              { word: 'nice to meet you', phonetic: '/naɪs tə miːt juː/', meaningId: 'senang bertemu denganmu', example: 'Hi, I’m Dina. Nice to meet you!', partOfSpeech: 'phrase' },
              { word: 'originally', phonetic: '/əˈrɪdʒ.ən.əl.i/', meaningId: 'aslinya / berasal dari', example: 'I’m originally from Bandung.', partOfSpeech: 'adverb' },
            ],
          },
          {
            kind: 'fill',
            sentence: 'My name ___ Budi and I am a designer.',
            options: ['is', 'am', 'are', 'be'],
            answer: 'is',
            explanation: '"My name" is third person singular, so we use "is". (Kata "my name" = dia/itu → pakai "is".)',
          },
          {
            kind: 'fill',
            sentence: 'I ___ from Indonesia.',
            options: ['am', 'is', 'are', 'have'],
            answer: 'am',
            explanation: '"I" always pairs with "am". Never say "I is" or "I are".',
          },
          { kind: 'reorder', answer: 'Nice to meet you too', translation: 'Senang bertemu denganmu juga' },
          { kind: 'speak', phrase: 'Hi, my name is Sarah. Nice to meet you.', tip: 'Link "meet you" smoothly: “mee-chu”.' },
        ],
      },
      {
        id: 'b1-l2',
        title: 'Small talk basics',
        description: 'Ask how someone is and keep a friendly chat going.',
        xp: 20,
        exercises: [
          {
            kind: 'flashcards',
            cards: [
              { word: 'how’s it going?', phonetic: '/haʊz ɪt ˈɡoʊ.ɪŋ/', meaningId: 'apa kabar? (santai)', example: 'Hey Tom, how’s it going?', partOfSpeech: 'phrase' },
              { word: 'pretty good', phonetic: '/ˈprɪt.i ɡʊd/', meaningId: 'cukup baik', example: 'Pretty good, thanks. And you?', partOfSpeech: 'phrase' },
              { word: 'weekend', phonetic: '/ˌwiːkˈend/', meaningId: 'akhir pekan', example: 'What did you do last weekend?', partOfSpeech: 'noun' },
            ],
          },
          {
            kind: 'fill',
            sentence: 'How ___ you today?',
            options: ['are', 'is', 'do', 'am'],
            answer: 'are',
            explanation: '"You" always takes "are" — "How are you?"',
          },
          {
            kind: 'fill',
            sentence: 'She ___ coffee every morning.',
            options: ['drinks', 'drink', 'drinking', 'is drink'],
            answer: 'drinks',
            explanation: 'Present simple with he/she/it adds -s: she drinks. (Subjek tunggal orang ketiga → kata kerja + s.)',
          },
          { kind: 'reorder', answer: 'What do you do for fun', translation: 'Apa yang kamu lakukan untuk bersenang-senang?' },
          { kind: 'speak', phrase: 'Pretty good, thanks. How about you?', tip: 'Rise your tone at the end of "How about you?"' },
        ],
      },
    ],
  },
  {
    id: 'b2',
    tier: 'beginner',
    title: 'Daily Life',
    subtitle: 'Routines, time & essential verbs',
    icon: 'book',
    lessons: [
      {
        id: 'b2-l1',
        title: 'My daily routine',
        description: 'Describe what you do every day using present simple.',
        xp: 20,
        exercises: [
          {
            kind: 'flashcards',
            cards: [
              { word: 'wake up', phonetic: '/weɪk ʌp/', meaningId: 'bangun tidur', example: 'I usually wake up at six.', partOfSpeech: 'phrasal verb' },
              { word: 'commute', phonetic: '/kəˈmjuːt/', meaningId: 'perjalanan pulang-pergi kerja', example: 'My commute takes forty minutes.', partOfSpeech: 'noun / verb' },
              { word: 'usually', phonetic: '/ˈjuː.ʒu.ə.li/', meaningId: 'biasanya', example: 'I usually eat breakfast at home.', partOfSpeech: 'adverb' },
            ],
          },
          {
            kind: 'fill',
            sentence: 'He ___ to work by train.',
            options: ['goes', 'go', 'going', 'gone'],
            answer: 'goes',
            explanation: 'Verbs ending in -o add -es with he/she/it: go → goes.',
          },
          {
            kind: 'fill',
            sentence: 'I ___ like spicy food.',
            options: ["don't", "doesn't", 'not', "isn't"],
            answer: "don't",
            explanation: 'Negative present simple: I/you/we/they + don’t + verb. He/she/it + doesn’t.',
          },
          { kind: 'reorder', answer: 'I usually wake up at seven', translation: 'Saya biasanya bangun jam tujuh' },
          { kind: 'speak', phrase: 'I usually wake up at seven and take the train to work.', tip: 'Stress the content words: WAKE, SEVEN, TRAIN, WORK.' },
        ],
      },
      {
        id: 'b2-l2',
        title: 'Telling the time',
        description: 'Schedules, appointments and prepositions of time.',
        xp: 20,
        exercises: [
          {
            kind: 'flashcards',
            cards: [
              { word: 'appointment', phonetic: '/əˈpɔɪnt.mənt/', meaningId: 'janji temu', example: 'I have a doctor’s appointment at 3 pm.', partOfSpeech: 'noun' },
              { word: 'quarter past', phonetic: '/ˈkwɔː.tər pɑːst/', meaningId: 'lewat seperempat (x:15)', example: 'It’s quarter past nine.', partOfSpeech: 'phrase' },
              { word: 'on time', phonetic: '/ɒn taɪm/', meaningId: 'tepat waktu', example: 'The train arrived on time.', partOfSpeech: 'phrase' },
            ],
          },
          {
            kind: 'fill',
            sentence: 'The meeting is ___ Monday.',
            options: ['on', 'in', 'at', 'by'],
            answer: 'on',
            explanation: 'Use "on" for days and dates, "in" for months/years, "at" for clock times.',
          },
          {
            kind: 'fill',
            sentence: 'Let’s meet ___ 5 o’clock.',
            options: ['at', 'on', 'in', 'for'],
            answer: 'at',
            explanation: 'Clock times take "at": at 5 o’clock, at noon.',
          },
          { kind: 'reorder', answer: 'The class starts at nine thirty', translation: 'Kelasnya mulai jam setengah sepuluh' },
          { kind: 'speak', phrase: 'Can we move our appointment to Friday at ten?', tip: '"Appointment" has stress on the 2nd syllable: a-POINT-ment.' },
        ],
      },
    ],
  },
  {
    id: 'b3',
    tier: 'beginner',
    title: 'Out & About',
    subtitle: 'Ordering food, directions & shopping',
    icon: 'plane',
    lessons: [
      {
        id: 'b3-l1',
        title: 'At the café',
        description: 'Order politely and ask about the menu.',
        xp: 25,
        exercises: [
          {
            kind: 'flashcards',
            cards: [
              { word: "I'd like", phonetic: '/aɪd laɪk/', meaningId: 'saya mau (sopan)', example: 'I’d like a latte, please.', partOfSpeech: 'phrase' },
              { word: 'to go', phonetic: '/tə ɡoʊ/', meaningId: 'dibawa pulang (take away)', example: 'Can I get that to go?', partOfSpeech: 'phrase' },
              { word: 'receipt', phonetic: '/rɪˈsiːt/', meaningId: 'struk / nota', example: 'Could I have the receipt?', partOfSpeech: 'noun' },
            ],
          },
          {
            kind: 'fill',
            sentence: 'Could I ___ a glass of water, please?',
            options: ['have', 'having', 'to have', 'had'],
            answer: 'have',
            explanation: 'After modal verbs (could, can, would) use the base verb: could I have…',
          },
          {
            kind: 'fill',
            sentence: 'I’d like ___ orange juice.',
            options: ['an', 'a', 'the', 'some of'],
            answer: 'an',
            explanation: 'Use "an" before vowel sounds: an orange, an apple, an hour.',
          },
          { kind: 'reorder', answer: 'Can I get the bill please', translation: 'Boleh minta tagihannya?' },
          { kind: 'speak', phrase: "I'd like an iced latte to go, please.", tip: 'Note: "receipt" — the p is silent: ri-SEET.' },
        ],
      },
      {
        id: 'b3-l2',
        title: 'Finding your way',
        description: 'Ask for and understand directions.',
        xp: 25,
        exercises: [
          {
            kind: 'flashcards',
            cards: [
              { word: 'turn left', phonetic: '/tɜːrn left/', meaningId: 'belok kiri', example: 'Turn left at the traffic lights.', partOfSpeech: 'phrase' },
              { word: 'next to', phonetic: '/nekst tuː/', meaningId: 'di sebelah', example: 'The bank is next to the pharmacy.', partOfSpeech: 'preposition' },
              { word: 'nearby', phonetic: '/ˌnɪəˈbaɪ/', meaningId: 'di dekat sini', example: 'Is there an ATM nearby?', partOfSpeech: 'adverb' },
            ],
          },
          {
            kind: 'fill',
            sentence: 'Excuse me, how do I get ___ the station?',
            options: ['to', 'at', 'in', 'on'],
            answer: 'to',
            explanation: '"Get to" a place means arrive there. "Get at" is wrong here.',
          },
          {
            kind: 'fill',
            sentence: 'The museum is ___ the park and the library.',
            options: ['between', 'among', 'next', 'across'],
            answer: 'between',
            explanation: 'Use "between" for two things; "among" for three or more.',
          },
          { kind: 'reorder', answer: 'Is there a pharmacy near here', translation: 'Apakah ada apotek di dekat sini?' },
          { kind: 'speak', phrase: 'Excuse me, is there a train station nearby?', tip: 'Polite intonation: start "Excuse me" high and friendly.' },
        ],
      },
    ],
  },

  /* ================= INTERMEDIATE (B1–B2) ================= */
  {
    id: 'i1',
    tier: 'intermediate',
    title: 'Workplace English',
    subtitle: 'Meetings, emails & status updates',
    icon: 'briefcase',
    lessons: [
      {
        id: 'i1-l1',
        title: 'Status updates',
        description: 'Report progress clearly in stand-ups and meetings.',
        xp: 30,
        exercises: [
          {
            kind: 'flashcards',
            cards: [
              { word: 'on track', phonetic: '/ɒn træk/', meaningId: 'sesuai rencana', example: 'The release is still on track for Friday.', partOfSpeech: 'idiom' },
              { word: 'blocker', phonetic: '/ˈblɒk.ər/', meaningId: 'hambatan', example: 'My main blocker is the missing API spec.', partOfSpeech: 'noun' },
              { word: 'follow up', phonetic: '/ˈfɒl.oʊ ʌp/', meaningId: 'menindaklanjuti', example: 'I’ll follow up with the design team.', partOfSpeech: 'phrasal verb' },
            ],
          },
          {
            kind: 'fill',
            sentence: 'I ___ on the login feature since Monday.',
            options: ['have been working', 'am working', 'worked', 'work'],
            answer: 'have been working',
            explanation: 'Present perfect continuous for an action that started in the past and continues now (“since Monday”).',
          },
          {
            kind: 'fill',
            sentence: 'We ___ the bug yesterday, so the build is green now.',
            options: ['fixed', 'have fixed', 'fix', 'had fix'],
            answer: 'fixed',
            explanation: 'A finished time ("yesterday") requires past simple, not present perfect.',
          },
          { kind: 'reorder', answer: 'I will follow up with the client tomorrow', translation: 'Saya akan menindaklanjuti dengan klien besok' },
          { kind: 'speak', phrase: "We're on track for Friday, but I have one blocker I'd like to flag.", tip: 'Pause briefly before "but" to signal contrast.' },
        ],
      },
      {
        id: 'i1-l2',
        title: 'Polite disagreement',
        description: 'Push back diplomatically and offer alternatives.',
        xp: 30,
        exercises: [
          {
            kind: 'flashcards',
            cards: [
              { word: 'I see your point, but…', phonetic: '/aɪ siː jɔːr pɔɪnt bʌt/', meaningId: 'saya paham maksudmu, tapi…', example: 'I see your point, but the deadline is too tight.', partOfSpeech: 'phrase' },
              { word: 'trade-off', phonetic: '/ˈtreɪd.ɒf/', meaningId: 'kompromi / untung-rugi', example: 'There’s a trade-off between speed and quality.', partOfSpeech: 'noun' },
              { word: 'alternatively', phonetic: '/ɒlˈtɜː.nə.tɪv.li/', meaningId: 'sebagai alternatif', example: 'Alternatively, we could ship it in two phases.', partOfSpeech: 'adverb' },
            ],
          },
          {
            kind: 'fill',
            sentence: 'I’m not sure I ___ with that approach.',
            options: ['agree', 'am agree', 'agreeing', 'agreed with'],
            answer: 'agree',
            explanation: '"Agree" is a verb — never say "I am agree". (Kesalahan umum: "I am agree" ❌)',
          },
          {
            kind: 'fill',
            sentence: 'What if we ___ the scope instead?',
            options: ['reduced', 'reduce to', 'reducing', 'will reduce'],
            answer: 'reduced',
            explanation: '"What if we + past simple" makes a softer, hypothetical suggestion.',
          },
          { kind: 'reorder', answer: 'That makes sense but I have a concern', translation: 'Itu masuk akal, tapi saya punya kekhawatiran' },
          { kind: 'speak', phrase: 'I see your point, but have we considered the trade-offs?', tip: 'Stress "considered" and "trade-offs" to sound thoughtful, not aggressive.' },
        ],
      },
    ],
  },
  {
    id: 'i2',
    tier: 'intermediate',
    title: 'Storytelling',
    subtitle: 'Narrative tenses & sequencing',
    icon: 'message',
    lessons: [
      {
        id: 'i2-l1',
        title: 'What happened?',
        description: 'Tell a story using past simple and past continuous.',
        xp: 30,
        exercises: [
          {
            kind: 'flashcards',
            cards: [
              { word: 'all of a sudden', phonetic: '/ɔːl əv ə ˈsʌd.ən/', meaningId: 'tiba-tiba', example: 'All of a sudden, the lights went out.', partOfSpeech: 'idiom' },
              { word: 'eventually', phonetic: '/ɪˈven.tʃu.ə.li/', meaningId: 'akhirnya (setelah lama)', example: 'We eventually found the hotel.', partOfSpeech: 'adverb' },
              { word: 'turn out', phonetic: '/tɜːrn aʊt/', meaningId: 'ternyata', example: 'It turned out to be a great day.', partOfSpeech: 'phrasal verb' },
            ],
          },
          {
            kind: 'fill',
            sentence: 'I ___ dinner when my phone rang.',
            options: ['was cooking', 'cooked', 'am cooking', 'have cooked'],
            answer: 'was cooking',
            explanation: 'Past continuous for a longer background action interrupted by a short one (past simple).',
          },
          {
            kind: 'fill',
            sentence: 'By the time we arrived, the movie ___.',
            options: ['had started', 'started', 'has started', 'was start'],
            answer: 'had started',
            explanation: 'Past perfect shows an action completed before another past action.',
          },
          { kind: 'reorder', answer: 'It turned out to be the best trip ever', translation: 'Ternyata itu perjalanan terbaik' },
          { kind: 'speak', phrase: 'I was walking home when all of a sudden it started to pour.', tip: '"Pour" here means heavy rain — sounds very natural.' },
        ],
      },
      {
        id: 'i2-l2',
        title: 'Idioms in context',
        description: 'Common idioms that make your stories come alive.',
        xp: 30,
        exercises: [
          {
            kind: 'flashcards',
            cards: [
              { word: 'a piece of cake', phonetic: '/ə piːs əv keɪk/', meaningId: 'sangat mudah', example: 'The exam was a piece of cake.', partOfSpeech: 'idiom' },
              { word: 'break the ice', phonetic: '/breɪk ði aɪs/', meaningId: 'mencairkan suasana', example: 'He told a joke to break the ice.', partOfSpeech: 'idiom' },
              { word: 'under the weather', phonetic: '/ˈʌn.dər ðə ˈweð.ər/', meaningId: 'kurang enak badan', example: 'I’m feeling a bit under the weather.', partOfSpeech: 'idiom' },
            ],
          },
          {
            kind: 'fill',
            sentence: 'The interview was nerve-racking, but the manager helped ___ the ice.',
            options: ['break', 'melt', 'crack', 'open'],
            answer: 'break',
            explanation: '"Break the ice" is a fixed idiom — the verb can’t be swapped.',
          },
          {
            kind: 'fill',
            sentence: 'I can’t come today — I’m a bit under the ___.',
            options: ['weather', 'rain', 'sky', 'cloud'],
            answer: 'weather',
            explanation: '"Under the weather" = slightly ill. A polite way to call in sick.',
          },
          { kind: 'reorder', answer: 'Setting up the server was a piece of cake', translation: 'Menyiapkan server itu sangat mudah' },
          { kind: 'speak', phrase: "Honestly, the coding test was a piece of cake.", tip: 'Link "piece of" → “pee-sov”.' },
        ],
      },
    ],
  },
  {
    id: 'i3',
    tier: 'intermediate',
    title: 'Opinions & Ideas',
    subtitle: 'Express, justify & compare viewpoints',
    icon: 'scale',
    lessons: [
      {
        id: 'i3-l1',
        title: 'Giving opinions',
        description: 'Structure opinions with reasons and examples.',
        xp: 30,
        exercises: [
          {
            kind: 'flashcards',
            cards: [
              { word: 'from my perspective', phonetic: '/frəm maɪ pəˈspek.tɪv/', meaningId: 'dari sudut pandang saya', example: 'From my perspective, remote work boosts focus.', partOfSpeech: 'phrase' },
              { word: 'drawback', phonetic: '/ˈdrɔː.bæk/', meaningId: 'kekurangan', example: 'The main drawback is the cost.', partOfSpeech: 'noun' },
              { word: 'on the other hand', phonetic: '/ɒn ði ˈʌð.ər hænd/', meaningId: 'di sisi lain', example: 'On the other hand, it’s much faster.', partOfSpeech: 'phrase' },
            ],
          },
          {
            kind: 'fill',
            sentence: 'Remote work is ___ than working in an office for me.',
            options: ['more productive', 'more productiver', 'productiver', 'most productive'],
            answer: 'more productive',
            explanation: 'Long adjectives use "more ___ than". Never combine "more" with -er.',
          },
          {
            kind: 'fill',
            sentence: 'I’m in favor ___ flexible working hours.',
            options: ['of', 'for', 'to', 'with'],
            answer: 'of',
            explanation: '"In favor of" is a fixed preposition pattern.',
          },
          { kind: 'reorder', answer: 'The main drawback is the lack of social interaction', translation: 'Kekurangan utamanya adalah kurangnya interaksi sosial' },
          { kind: 'speak', phrase: 'From my perspective, the benefits clearly outweigh the drawbacks.', tip: '"Outweigh" = out-WAY. Stress the second syllable.' },
        ],
      },
      {
        id: 'i3-l2',
        title: 'Hypotheticals',
        description: 'Conditionals for ideas, plans and advice.',
        xp: 30,
        exercises: [
          {
            kind: 'flashcards',
            cards: [
              { word: 'if I were you', phonetic: '/ɪf aɪ wɜːr juː/', meaningId: 'kalau saya jadi kamu', example: 'If I were you, I’d take the offer.', partOfSpeech: 'phrase' },
              { word: 'worth it', phonetic: '/wɜːrθ ɪt/', meaningId: 'sepadan / layak', example: 'Was the course worth it?', partOfSpeech: 'phrase' },
              { word: 'feasible', phonetic: '/ˈfiː.zə.bəl/', meaningId: 'memungkinkan / layak dijalankan', example: 'Is that timeline feasible?', partOfSpeech: 'adjective' },
            ],
          },
          {
            kind: 'fill',
            sentence: 'If I ___ more time, I would learn Japanese.',
            options: ['had', 'have', 'will have', 'would have'],
            answer: 'had',
            explanation: 'Second conditional: If + past simple, would + verb (imaginary present).',
          },
          {
            kind: 'fill',
            sentence: 'If it rains tomorrow, we ___ the trip.',
            options: ['will cancel', 'would cancel', 'cancelled', 'cancel would'],
            answer: 'will cancel',
            explanation: 'First conditional: real future possibility → If + present, will + verb.',
          },
          { kind: 'reorder', answer: 'If I were you I would ask for feedback', translation: 'Kalau saya jadi kamu, saya akan minta masukan' },
          { kind: 'speak', phrase: "If I were you, I'd ask for feedback before the review.", tip: 'Contract "I would" → "I’d" for natural speech.' },
        ],
      },
    ],
  },

  /* ================= ADVANCED (C1–C2) ================= */
  {
    id: 'a1',
    tier: 'advanced',
    title: 'Executive Negotiation',
    subtitle: 'Anchoring, concessions & closing',
    icon: 'handshake',
    lessons: [
      {
        id: 'a1-l1',
        title: 'Setting the anchor',
        description: 'Open negotiations with confidence and leverage.',
        xp: 40,
        exercises: [
          {
            kind: 'flashcards',
            cards: [
              { word: 'leverage', phonetic: '/ˈlev.ər.ɪdʒ/', meaningId: 'daya tawar / pengaruh', example: 'Our user base gives us leverage in this deal.', partOfSpeech: 'noun' },
              { word: 'ballpark figure', phonetic: '/ˈbɔːl.pɑːk ˈfɪɡ.ər/', meaningId: 'angka perkiraan kasar', example: 'Can you give me a ballpark figure?', partOfSpeech: 'idiom' },
              { word: 'non-negotiable', phonetic: '/ˌnɒn.nɪˈɡoʊ.ʃi.ə.bəl/', meaningId: 'tidak bisa ditawar', example: 'Data security is non-negotiable for us.', partOfSpeech: 'adjective' },
            ],
          },
          {
            kind: 'fill',
            sentence: 'We’d be willing to extend the contract, ___ you can guarantee 99.9% uptime.',
            options: ['provided that', 'despite', 'unless that', 'whereas'],
            answer: 'provided that',
            explanation: '"Provided that" sets a firm condition — stronger and more formal than "if".',
          },
          {
            kind: 'fill',
            sentence: 'Given the scope, a 20% discount ___ out of the question.',
            options: ['is', 'are', 'be', 'being'],
            answer: 'is',
            explanation: '"A 20% discount" is a singular subject → "is". "Out of the question" = impossible.',
          },
          { kind: 'reorder', answer: 'That figure is well outside our budget', translation: 'Angka itu jauh di luar anggaran kami' },
          { kind: 'speak', phrase: "Before we talk numbers, let's align on what success looks like for both sides.", tip: 'Slow, measured pace signals confidence in negotiation.' },
        ],
      },
      {
        id: 'a1-l2',
        title: 'Concessions & closing',
        description: 'Trade value instead of giving it away.',
        xp: 40,
        exercises: [
          {
            kind: 'flashcards',
            cards: [
              { word: 'meet halfway', phonetic: '/miːt ˌhɑːfˈweɪ/', meaningId: 'berkompromi di tengah', example: 'Could we meet halfway on the timeline?', partOfSpeech: 'idiom' },
              { word: 'in exchange for', phonetic: '/ɪn ɪksˈtʃeɪndʒ fɔːr/', meaningId: 'sebagai gantinya', example: 'We can lower the price in exchange for a two-year commitment.', partOfSpeech: 'phrase' },
              { word: 'deal-breaker', phonetic: '/ˈdiːlˌbreɪ.kər/', meaningId: 'hal yang membatalkan kesepakatan', example: 'The exclusivity clause is a deal-breaker.', partOfSpeech: 'noun' },
            ],
          },
          {
            kind: 'fill',
            sentence: 'Had we known about the delay, we ___ the launch.',
            options: ['would have postponed', 'would postpone', 'will postpone', 'postponed'],
            answer: 'would have postponed',
            explanation: 'Inverted third conditional (Had we known = If we had known) → would have + past participle.',
          },
          {
            kind: 'fill',
            sentence: 'We could agree to net-60 terms, ___ you commit to a larger volume.',
            options: ['as long as', 'even though', 'in case of', 'so as'],
            answer: 'as long as',
            explanation: '"As long as" introduces a condition for a concession.',
          },
          { kind: 'reorder', answer: 'I think we can meet halfway on this', translation: 'Saya rasa kita bisa berkompromi soal ini' },
          { kind: 'speak', phrase: "We can be flexible on price in exchange for a longer commitment.", tip: 'Stress the trade: FLEXIBLE … LONGER COMMITMENT.' },
        ],
      },
    ],
  },
  {
    id: 'a2',
    tier: 'advanced',
    title: 'Tech Interviews',
    subtitle: 'System design & behavioral answers',
    icon: 'cpu',
    lessons: [
      {
        id: 'a2-l1',
        title: 'System design pitch',
        description: 'Explain architecture decisions with precision.',
        xp: 40,
        exercises: [
          {
            kind: 'flashcards',
            cards: [
              { word: 'bottleneck', phonetic: '/ˈbɒt.əl.nek/', meaningId: 'titik hambatan', example: 'The database became the main bottleneck.', partOfSpeech: 'noun' },
              { word: 'scale horizontally', phonetic: '/skeɪl ˌhɒr.ɪˈzɒn.təl.i/', meaningId: 'menambah server (skala horizontal)', example: 'Stateless services scale horizontally with ease.', partOfSpeech: 'phrase' },
              { word: 'eventual consistency', phonetic: '/ɪˈven.tʃu.əl kənˈsɪs.tən.si/', meaningId: 'konsistensi bertahap', example: 'We accepted eventual consistency for the feed.', partOfSpeech: 'noun' },
            ],
          },
          {
            kind: 'fill',
            sentence: 'We introduced a cache layer, which ___ read latency by 60%.',
            options: ['reduced', 'was reducing', 'reduces to', 'has reduce'],
            answer: 'reduced',
            explanation: 'Use a strong past-tense verb with a measurable result — interviewers love quantified impact.',
          },
          {
            kind: 'fill',
            sentence: 'The main trade-off ___ consistency versus availability.',
            options: ['is', 'are', 'were', 'being'],
            answer: 'is',
            explanation: 'Subject is "the main trade-off" (singular), so "is" — even though two nouns follow.',
          },
          { kind: 'reorder', answer: 'The bottleneck was the single write database', translation: 'Hambatannya adalah satu database untuk penulisan' },
          { kind: 'speak', phrase: 'To handle the spike in traffic, we would scale the API layer horizontally behind a load balancer.', tip: 'Chunk long sentences into thought groups with tiny pauses.' },
        ],
      },
      {
        id: 'a2-l2',
        title: 'Behavioral answers (STAR)',
        description: 'Situation, Task, Action, Result — told naturally.',
        xp: 40,
        exercises: [
          {
            kind: 'flashcards',
            cards: [
              { word: 'take ownership', phonetic: '/teɪk ˈoʊ.nə.ʃɪp/', meaningId: 'mengambil tanggung jawab penuh', example: 'I took ownership of the migration.', partOfSpeech: 'phrase' },
              { word: 'stakeholder', phonetic: '/ˈsteɪkˌhoʊl.dər/', meaningId: 'pemangku kepentingan', example: 'I kept all stakeholders in the loop.', partOfSpeech: 'noun' },
              { word: 'in hindsight', phonetic: '/ɪn ˈhaɪnd.saɪt/', meaningId: 'jika dipikir kembali', example: 'In hindsight, I should have escalated earlier.', partOfSpeech: 'phrase' },
            ],
          },
          {
            kind: 'fill',
            sentence: 'In hindsight, I ___ involved QA much earlier.',
            options: ['should have', 'should', 'must', 'had to'],
            answer: 'should have',
            explanation: '"Should have + past participle" expresses regret or a lesson learned about the past.',
          },
          {
            kind: 'fill',
            sentence: 'I was responsible ___ coordinating three teams.',
            options: ['for', 'of', 'to', 'about'],
            answer: 'for',
            explanation: '"Responsible for + -ing / noun" — a classic preposition trap.',
          },
          { kind: 'reorder', answer: 'I took ownership of the incident response', translation: 'Saya mengambil tanggung jawab atas penanganan insiden' },
          { kind: 'speak', phrase: 'I took ownership of the problem, aligned the stakeholders, and we shipped two weeks early.', tip: 'End on the result with falling intonation — it sounds confident.' },
        ],
      },
    ],
  },
  {
    id: 'a3',
    tier: 'advanced',
    title: 'Native Nuance',
    subtitle: 'Hedging, argumentation & register',
    icon: 'mic',
    lessons: [
      {
        id: 'a3-l1',
        title: 'Hedging like a native',
        description: 'Soften claims without sounding unsure.',
        xp: 40,
        exercises: [
          {
            kind: 'flashcards',
            cards: [
              { word: 'arguably', phonetic: '/ˈɑːɡ.ju.ə.bli/', meaningId: 'bisa dibilang', example: 'It’s arguably the best framework for this.', partOfSpeech: 'adverb' },
              { word: 'to some extent', phonetic: '/tə sʌm ɪkˈstent/', meaningId: 'sampai batas tertentu', example: 'I agree, to some extent.', partOfSpeech: 'phrase' },
              { word: 'nuanced', phonetic: '/ˈnjuː.ɑːnst/', meaningId: 'bernuansa / tidak hitam-putih', example: 'The issue is more nuanced than it seems.', partOfSpeech: 'adjective' },
            ],
          },
          {
            kind: 'fill',
            sentence: 'The data ___ suggest a correlation, but it’s not conclusive.',
            options: ['would seem to', 'is seeming', 'seem to be to', 'does seeming'],
            answer: 'would seem to',
            explanation: '"Would seem to" is a classic academic/professional hedge.',
          },
          {
            kind: 'fill',
            sentence: 'Not only ___ the proposal cut costs, it also improves reliability.',
            options: ['does', 'is', 'it', 'will it'],
            answer: 'does',
            explanation: 'After "Not only" at the start, invert the auxiliary: Not only does it…',
          },
          { kind: 'reorder', answer: 'The situation is far more nuanced than that', translation: 'Situasinya jauh lebih kompleks dari itu' },
          { kind: 'speak', phrase: "That's arguably true, but I'd push back on the idea that it applies to every case.", tip: '"Push back" = politely disagree. Very common in US workplaces.' },
        ],
      },
      {
        id: 'a3-l2',
        title: 'Register & tone',
        description: 'Switch between formal, neutral and casual English.',
        xp: 40,
        exercises: [
          {
            kind: 'flashcards',
            cards: [
              { word: 'reach out', phonetic: '/riːtʃ aʊt/', meaningId: 'menghubungi', example: 'Feel free to reach out if you have questions.', partOfSpeech: 'phrasal verb' },
              { word: 'touch base', phonetic: '/tʌtʃ beɪs/', meaningId: 'berkomunikasi singkat / cek kabar', example: 'Let’s touch base next week.', partOfSpeech: 'idiom' },
              { word: 'pertaining to', phonetic: '/pəˈteɪ.nɪŋ tuː/', meaningId: 'berkaitan dengan (formal)', example: 'Documents pertaining to the audit are attached.', partOfSpeech: 'phrase' },
            ],
          },
          {
            kind: 'fill',
            sentence: 'Formal: "I would be grateful ___ you could review the attached proposal."',
            options: ['if', 'that', 'when', 'for'],
            answer: 'if',
            explanation: '"I would be grateful if you could…" is the gold-standard polite request in formal emails.',
          },
          {
            kind: 'fill',
            sentence: 'Casual: "Hey, just wanted to ___ base about tomorrow."',
            options: ['touch', 'hit', 'reach', 'meet'],
            answer: 'touch',
            explanation: '"Touch base" = quick check-in. Neutral-casual workplace idiom.',
          },
          { kind: 'reorder', answer: 'Please do not hesitate to reach out', translation: 'Jangan ragu untuk menghubungi' },
          { kind: 'speak', phrase: "Thanks for reaching out — let's touch base early next week.", tip: 'Sound warm: smile slightly while speaking; it changes your tone.' },
        ],
      },
    ],
  },
]

export const ALL_LESSONS: { lesson: Lesson; unit: Unit }[] = CURRICULUM.flatMap((unit) =>
  unit.lessons.map((lesson) => ({ lesson, unit })),
)

export function findLesson(id: string) {
  return ALL_LESSONS.find((l) => l.lesson.id === id)
}

export function lessonsForTier(tier: Tier) {
  return ALL_LESSONS.filter((l) => l.unit.tier === tier)
}
