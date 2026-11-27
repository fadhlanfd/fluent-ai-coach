/**
 * Smart Interactive Sandbox — a zero-config, fully offline tutor engine.
 *
 * It combines a rule-based grammar checker tuned for common Indonesian-speaker
 * errors, a phrasing "native upgrade" pass, and a scenario-aware dialogue
 * manager (topic detection, question answering, persona & level styling) so
 * every feature of the app can be demoed without an API key.
 */
import { tierOf, type CoachFeedback, type GrammarIssue, type Scenario, type VocabSeed } from '../../types'
import type { TutorRequest, TutorResponse } from './types'

/* ------------------------------------------------------------------ */
/* Grammar rules                                                       */
/* ------------------------------------------------------------------ */

interface Rule {
  pattern: RegExp
  fix: (m: RegExpExecArray) => string
  explanation: string
  tipId: string
}

const THIRD_PERSON: Record<string, string> = {
  go: 'goes', do: 'does', have: 'has', watch: 'watches', study: 'studies', fix: 'fixes', try: 'tries',
}
const thirdPerson = (v: string) => THIRD_PERSON[v.toLowerCase()] ?? v + 's'

const BASE_FROM_S: Record<string, string> = {
  goes: 'go', does: 'do', has: 'have', likes: 'like', wants: 'want', needs: 'need', works: 'work', lives: 'live',
  makes: 'make', eats: 'eat', drinks: 'drink', plays: 'play', watches: 'watch', studies: 'study', says: 'say',
  thinks: 'think', knows: 'know', comes: 'come', gets: 'get', takes: 'take',
  went: 'go', ate: 'eat', saw: 'see', came: 'come', did: 'do', had: 'have', made: 'make', took: 'take', bought: 'buy',
}

const PAST: Record<string, string> = {
  go: 'went', eat: 'ate', see: 'saw', buy: 'bought', have: 'had', come: 'came', make: 'made', take: 'took',
  meet: 'met', do: 'did', get: 'got', drink: 'drank', write: 'wrote', find: 'found', give: 'gave', think: 'thought',
  watch: 'watched', play: 'played', visit: 'visited', work: 'worked', study: 'studied', cook: 'cooked',
  stay: 'stayed', try: 'tried', start: 'started', finish: 'finished', learn: 'learned', travel: 'traveled', call: 'called',
}

const VERBS_3P = 'go|do|have|like|want|need|work|live|make|eat|drink|play|watch|study|say|think|know|come|get|take|love|hate|use'
const SUBJ_3P = "he|she|it|my (?:mother|mom|father|dad|brother|sister|friend|boss|wife|husband|son|daughter|manager|team)"

function keepCase(original: string, replacement: string): string {
  if (original[0] && original[0] === original[0].toUpperCase() && original[0] !== original[0].toLowerCase()) {
    return replacement[0].toUpperCase() + replacement.slice(1)
  }
  return replacement
}

const ING: Record<string, string> = { work: 'working', live: 'living', study: 'studying', stay: 'staying', teach: 'teaching', learn: 'learning' }

const RULES: Rule[] = [
  {
    // "I work here since 3 years" / "I am live in Jakarta for 5 years" → present perfect continuous
    pattern: /\bI\s+(?:am\s+)?(work|live|study|stay|teach|learn)(?:ing)?\s+((?:at|in|on|here|there|with)\b[^,.!?]*?)\s+(?:since|for)\s+(\d+|two|three|four|five|six|ten|a few|many|several)\s+(years|months|weeks)\b/gi,
    fix: (m) => `I have been ${ING[m[1].toLowerCase()]} ${m[2]} for ${m[3]} ${m[4]}`,
    explanation: 'For something that started in the past and is still true now, use the present perfect continuous with "for".',
    tipId: 'Untuk kegiatan yang dimulai di masa lalu dan masih berlangsung sekarang, pakai "I have been …ing for (durasi)".',
  },
  {
    pattern: /\b(i)\s+am\s+agree\b/gi,
    fix: () => 'I agree',
    explanation: '"Agree" is already a verb, so we don’t need "am".',
    tipId: '"Agree" sudah merupakan kata kerja, jadi cukup bilang "I agree", bukan "I am agree".',
  },
  {
    pattern: /\bi\b(?!['’])/g,
    fix: () => 'I',
    explanation: 'The pronoun "I" is always capitalized.',
    tipId: 'Kata ganti "I" (saya) selalu ditulis dengan huruf kapital.',
  },
  {
    pattern: /\bi(['’](?:m|ve|ll|d))\b/g,
    fix: (m) => 'I' + m[1],
    explanation: 'The pronoun "I" is always capitalized, even in contractions.',
    tipId: '"I" tetap huruf kapital dalam bentuk singkat seperti "I\'m".',
  },
  {
    pattern: /\b(he|she|it)\s+(don['’]?t|do not)\b/gi,
    fix: (m) => `${m[1]} ${m[2].toLowerCase().includes('not') && !m[2].includes("'") ? 'does not' : "doesn't"}`,
    explanation: 'With he/she/it we use "doesn’t", not "don’t".',
    tipId: 'Untuk he/she/it, bentuk negatifnya "doesn\'t", bukan "don\'t".',
  },
  {
    pattern: new RegExp(`(?<!\\b(?:make|let|help|does|did|can|could|will|would|should|must|may|might|to|doesn't|didn't|not)\\s)\\b(${SUBJ_3P})\\s+(${VERBS_3P})\\b`, 'gi'),
    fix: (m) => `${m[1]} ${thirdPerson(m[2])}`,
    explanation: 'In the present simple, he/she/it (or a singular person) needs a verb ending in -s.',
    tipId: 'Untuk subjek tunggal orang ketiga (he/she/it), kata kerja present simple ditambah -s/-es.',
  },
  {
    pattern: new RegExp(`\\b(doesn['’]t|does not|didn['’]t|did not|don['’]t|do not|can|can['’]t|cannot|will|won['’]t|should|must|could|would)\\s+(${Object.keys(BASE_FROM_S).join('|')})\\b`, 'gi'),
    fix: (m) => `${m[1]} ${BASE_FROM_S[m[2].toLowerCase()]}`,
    explanation: 'After do/does/did, modals (can, will, should…) and their negatives, use the base form of the verb.',
    tipId: 'Setelah don\'t/doesn\'t/didn\'t atau modal (can, will, should), pakai kata kerja bentuk dasar (tanpa -s atau bentuk lampau).',
  },
  {
    pattern: /\b([Aa])\s+(?!uni|use|usu|euro|eu|one|once)([aeiou]\w*)/g,
    fix: (m) => `${keepCase(m[1], 'an')} ${m[2]}`,
    explanation: 'Use "an" before a vowel sound.',
    tipId: 'Gunakan "an" sebelum kata yang diawali bunyi vokal (a, i, u, e, o), misalnya "an apple".',
  },
  {
    pattern: /\b([Aa]n)\s+(?!hour|honest|honou?r|heir|herb)([bcdfgjklmnpqrstvwxyz]\w*)/g,
    fix: (m) => `${keepCase(m[1], 'a')} ${m[2]}`,
    explanation: 'Use "a" before a consonant sound.',
    tipId: 'Gunakan "a" sebelum bunyi konsonan, misalnya "a book", "a car".',
  },
  {
    pattern: /\bmore\s+(better|worse|bigger|easier|faster|cheaper|happier|smaller|higher|longer|stronger)\b/gi,
    fix: (m) => m[1],
    explanation: 'Don’t use "more" with comparatives that already end in -er.',
    tipId: 'Jangan gabungkan "more" dengan kata yang sudah berakhiran -er. Cukup "better", bukan "more better".',
  },
  {
    pattern: /\bI\s+have\s+(\d+|\w+)\s+years?\s+old\b/gi,
    fix: (m) => `I am ${m[1]} years old`,
    explanation: 'In English we use "be" for age: "I am 25 years old".',
    tipId: 'Untuk menyebut umur, pakai "I am … years old", bukan "I have" (berbeda dengan "saya punya umur").',
  },
  {
    pattern: /\bdiscuss\s+about\b/gi,
    fix: () => 'discuss',
    explanation: '"Discuss" doesn’t need "about" — you discuss something.',
    tipId: '"Discuss" langsung diikuti objek: "discuss the plan", bukan "discuss about the plan".',
  },
  {
    pattern: /\bexplain\s+me\b/gi,
    fix: () => 'explain to me',
    explanation: 'We say "explain something to someone".',
    tipId: 'Pola yang benar: "explain (sesuatu) to me", bukan "explain me".',
  },
  {
    pattern: /\b(can|could|should|must|will|would|might|may)\s+to\s+(\w+)/gi,
    fix: (m) => `${m[1]} ${m[2]}`,
    explanation: 'Modal verbs are followed directly by the base verb — no "to".',
    tipId: 'Setelah modal (can, will, must…) tidak pakai "to". Contoh: "I can swim".',
  },
  {
    pattern: /\bI\s+very\s+(like|love|enjoy|want|appreciate)\b/gi,
    fix: (m) => `I really ${m[1]}`,
    explanation: '"Very" can’t modify a verb. Use "really" (or "I like it very much").',
    tipId: '"Very" tidak bisa langsung sebelum kata kerja. Pakai "I really like…" atau "I like … very much".',
  },
  {
    pattern: /\bsince\s+(\d+|two|three|four|five|six|a few|many|several)\s+(years|months|weeks|days|hours)\b/gi,
    fix: (m) => `for ${m[1]} ${m[2]}`,
    explanation: 'Use "for" with a length of time, and "since" with a starting point (since 2020).',
    tipId: '"For" untuk durasi (for 3 years), "since" untuk titik awal waktu (since 2020).',
  },
  {
    pattern: /\bpeople\s+is\b/gi,
    fix: () => 'people are',
    explanation: '"People" is plural, so it takes "are".',
    tipId: '"People" sudah jamak, jadi pakai "are".',
  },
  {
    pattern: /\b(informations|advices|furnitures|equipments|feedbacks|knowledges|homeworks|softwares)\b/gi,
    fix: (m) => m[1].slice(0, -1),
    explanation: 'This is an uncountable noun — it has no plural -s.',
    tipId: 'Kata ini tidak dapat dihitung (uncountable), jadi tidak diberi -s.',
  },
  {
    pattern: /\bmake\s+a\s+photo\b/gi,
    fix: () => 'take a photo',
    explanation: 'We "take" a photo, not "make" one.',
    tipId: 'Dalam bahasa Inggris, "mengambil foto" adalah "take a photo".',
  },
  {
    pattern: /\bI\s+am\s+(work|study|live|play|learn|stay)\s+(at|in|on)\b/gi,
    fix: (m) => `I ${m[1]} ${m[2]}`,
    explanation: 'Don’t mix "am" with a base verb. Use "I work at…" (or "I am working at…").',
    tipId: 'Jangan gabungkan "am" dengan kata kerja dasar. Pilih "I work at…" atau "I am working at…".',
  },
  {
    // "I am drink coffee" → "I am drinking coffee"
    pattern: /\bI\s+am\s+(drink|eat|go|play|watch|read|cook|wait|look|listen|talk|walk|travel|learn|use|write|do|make|try)\b/gi,
    fix: (m) => {
      const v = m[1].toLowerCase()
      const ing = v.endsWith('e') && v !== 'see' ? v.slice(0, -1) + 'ing' : v === 'try' ? 'trying' : v + 'ing'
      return `I am ${ing}`
    },
    explanation: 'After "am/is/are" use the -ing form for actions happening now (or drop "am": "I drink…").',
    tipId: 'Jangan pakai "am" + kata kerja dasar. Untuk yang sedang terjadi: "I am drinking", untuk kebiasaan: "I drink".',
  },
  {
    pattern: /\bI(['’]m|\s+am)\s+(boring|confusing|exciting|tiring|interesting)\b/gi,
    fix: (m) => {
      const map: Record<string, string> = { boring: 'bored', confusing: 'confused', exciting: 'excited', tiring: 'tired', interesting: 'interested' }
      return `I${m[1]} ${map[m[2].toLowerCase()]}`
    },
    explanation: 'Use -ed adjectives for how you feel (bored), -ing for what causes it (boring).',
    tipId: 'Akhiran -ed untuk perasaan (I\'m bored = saya bosan), -ing untuk sifat sesuatu (it\'s boring = membosankan).',
  },
  {
    pattern: /\bgo\s+to\s+home\b/gi,
    fix: () => 'go home',
    explanation: '"Home" here is an adverb — we say "go home" without "to".',
    tipId: 'Cukup "go home", tanpa "to".',
  },
  {
    pattern: /\blisten\s+(music|the music|podcast|podcasts|songs?)\b/gi,
    fix: (m) => `listen to ${m[1]}`,
    explanation: '"Listen" needs "to" before its object.',
    tipId: '"Listen" selalu diikuti "to": "listen to music".',
  },
  {
    pattern: /\bmarried\s+with\b/gi,
    fix: () => 'married to',
    explanation: 'We are "married to" someone.',
    tipId: 'Gunakan "married to", bukan "married with".',
  },
  {
    pattern: /\bborrow\s+me\b/gi,
    fix: () => 'lend me',
    explanation: '"Borrow" = take; "lend" = give. Ask someone to "lend me" something.',
    tipId: '"Borrow" = meminjam, "lend" = meminjamkan. Jadi: "Can you lend me…?"',
  },
  {
    pattern: /\b(already|have|has|had)\s+(finish|complete|start|visit|watch|submit)\b(?!ed)/gi,
    fix: (m) => `${m[1]} ${m[2]}${m[2].endsWith('e') ? 'd' : 'ed'}`,
    explanation: 'After have/has/had (and with "already") use the past participle: finished.',
    tipId: 'Setelah have/has/had atau "already", gunakan bentuk ketiga (past participle), misalnya "finished".',
  },
]

const PAST_MARKER = /\b(yesterday|last\s+(?:night|week|weekend|month|year|monday|tuesday|wednesday|thursday|friday|saturday|sunday|summer)|\d+\s+(?:days|weeks|months|years)\s+ago|this morning)\b/i

function fixPastTense(sentence: string, issues: GrammarIssue[], tips: string[]): string {
  if (!PAST_MARKER.test(sentence)) return sentence
  const verbs = Object.keys(PAST).join('|')
  const re = new RegExp(`(?<!\\b(?:will|to|can|could|should|would|didn't|did not|must)\\s)\\b(I|we|they|you|he|she|my \\w+|and|then)\\s+(${verbs})\\b`, 'gi')
  return sentence.replace(re, (full, subj: string, verb: string) => {
    const fixed = `${subj} ${PAST[verb.toLowerCase()]}`
    issues.push({ original: full, fix: fixed, explanation: 'This happened in the past (yesterday / last…), so use the past tense.' })
    tips.push('Karena kejadiannya di masa lalu (yesterday, last week…), gunakan bentuk lampau (past tense), misalnya "went", "ate".')
    return fixed
  })
}

/* ------------------------------------------------------------------ */
/* Native-phrasing upgrades (not errors — style)                       */
/* ------------------------------------------------------------------ */

const UPGRADES: [RegExp, string][] = [
  [/\bvery delicious\b/gi, 'absolutely delicious'],
  [/\bvery tired\b/gi, 'exhausted'],
  [/\bvery big\b/gi, 'huge'],
  [/\bvery small\b/gi, 'tiny'],
  [/\bvery important\b/gi, 'crucial'],
  [/\bvery difficult\b/gi, 'really tough'],
  [/\bvery happy\b/gi, 'thrilled'],
  [/\bvery good\b/gi, 'really great'],
  [/\bvery bad\b/gi, 'terrible'],
  [/\bvery busy\b/gi, 'swamped'],
  [/\bvery interesting\b/gi, 'fascinating'],
  [/^I want to order\b/i, "I'd like to order"],
  [/^I want\b/i, "I'd like"],
  [/^give me\b/i, 'Could I get'],
  [/\bI don['’]?t know\b/gi, "I'm not sure"],
  [/^can you repeat( again)?\??/i, 'Sorry, could you say that again?'],
  [/\bin my opinion,?\s*/gi, 'Personally, I think '],
  [/\bhow about you\b/gi, 'what about you'],
  [/\bI think it is\b/gi, "I'd say it's"],
  [/\bit is\b/gi, "it's"],
  [/\bI have been\b/g, "I've been"],
  [/\bI am\b/g, "I'm"],
  [/\bdo not\b/gi, "don't"],
  [/\bcan not\b/gi, "can't"],
  [/\bI will\b/g, "I'll"],
  [/\bwe are\b/gi, "we're"],
]

function polish(text: string): string {
  let t = text.trim().replace(/\s+/g, ' ')
  if (!t) return t
  t = t[0].toUpperCase() + t.slice(1)
  if (!/[.!?…]$/.test(t)) {
    const last = t.split(/[.!?…]\s+/).pop() ?? t
    t += /^(what|how|why|where|when|who|do|does|did|can|could|would|are|is|will|should)\b/i.test(last.trim()) ? '?' : '.'
  }
  return t
}

/* ------------------------------------------------------------------ */
/* Feedback                                                            */
/* ------------------------------------------------------------------ */

const INDONESIAN_WORDS = /\b(saya|aku|kamu|tidak|nggak|gak|apa|bagaimana|bisa|mau|yang|dengan|untuk|karena|tapi|sudah|belum|dan|ini|itu|juga|terima kasih|selamat)\b/gi

export function analyzeMessage(text: string, viaVoice: boolean, mode: TutorRequest['indonesianMode']): CoachFeedback {
  const issues: GrammarIssue[] = []
  const tips: string[] = []
  const indoHits = text.match(INDONESIAN_WORDS)?.length ?? 0
  const wordCount = text.trim().split(/\s+/).length

  if (indoHits >= 2 && indoHits / wordCount > 0.25) {
    return {
      hasIssues: true,
      corrected: text,
      nativeVersion: 'Try saying it in English — even a simple sentence is great practice!',
      issues: [{ original: text, fix: '(say it in English)', explanation: 'This looks like Indonesian. Give it a try in English — mistakes are welcome here!' }],
      indonesianTip: mode === 'never' ? '' : 'Coba jawab dalam bahasa Inggris, ya! Tidak apa-apa kalau salah — justru dari situ kamu belajar. Mulai dari kalimat pendek dulu.',
      newVocab: [],
    }
  }

  // Tense first, so "he go yesterday" becomes "he went" rather than "he goes".
  let corrected = fixPastTense(text, issues, tips)
  for (const rule of RULES) {
    // Voice transcripts: skip capitalization nitpicks.
    if (viaVoice && rule.explanation.includes('capitalized')) continue
    const fresh = new RegExp(rule.pattern.source, rule.pattern.flags)
    corrected = corrected.replace(fresh, (...args) => {
      const groups = args.slice(0, -2) as string[]
      const execLike = Object.assign([...groups], { index: 0, input: corrected }) as unknown as RegExpExecArray
      const fixed = rule.fix(execLike)
      if (fixed !== groups[0]) {
        if (!issues.some((i) => i.explanation === rule.explanation)) {
          issues.push({ original: groups[0], fix: fixed, explanation: rule.explanation })
          tips.push(rule.tipId)
        }
      }
      return fixed
    })
  }
  corrected = viaVoice ? polish(corrected) : corrected.trim()

  let native = polish(corrected)
  for (const [re, rep] of UPGRADES) native = native.replace(re, rep)
  native = polish(native)

  const hasIssues = issues.length > 0
  let indonesianTip = ''
  if (mode === 'always' || (mode === 'auto' && hasIssues)) {
    indonesianTip = [...new Set(tips)].slice(0, 2).join(' ')
    if (!indonesianTip) {
      indonesianTip =
        native !== polish(corrected)
          ? `Kalimatmu sudah benar! Versi yang lebih natural: "${native}"`
          : 'Kalimatmu sudah benar dan natural. Pertahankan!'
    }
  }

  return {
    hasIssues,
    corrected: polish(corrected),
    nativeVersion: native,
    issues: issues.slice(0, 3),
    indonesianTip,
    newVocab: [],
  }
}

/* ------------------------------------------------------------------ */
/* Dialogue manager                                                    */
/* ------------------------------------------------------------------ */

const SCENARIO_VOCAB: Record<string, VocabSeed[]> = {
  coffee: [
    { word: 'regular', phonetic: '/ˈreɡ.jə.lər/', meaningId: 'pelanggan tetap', example: "I'm a regular here — I come every Friday." },
    { word: 'catch up', phonetic: '/kætʃ ʌp/', meaningId: 'ngobrol melepas kangen / update kabar', example: "Let's catch up over coffee soon!" },
    { word: 'chill', phonetic: '/tʃɪl/', meaningId: 'santai', example: 'My weekend was pretty chill.' },
    { word: 'hang out', phonetic: '/hæŋ aʊt/', meaningId: 'nongkrong', example: 'We usually hang out at the mall.' },
  ],
  travel: [
    { word: 'allergic to', phonetic: '/əˈlɜː.dʒɪk tuː/', meaningId: 'alergi terhadap', example: "I'm allergic to peanuts." },
    { word: 'recommend', phonetic: '/ˌrek.əˈmend/', meaningId: 'merekomendasikan', example: 'What do you recommend?' },
    { word: 'sightseeing', phonetic: '/ˈsaɪtˌsiː.ɪŋ/', meaningId: 'jalan-jalan melihat tempat wisata', example: "We're going sightseeing tomorrow." },
    { word: 'split the bill', phonetic: '/splɪt ðə bɪl/', meaningId: 'bayar patungan', example: 'Can we split the bill?' },
  ],
  interview: [
    { word: 'scalable', phonetic: '/ˈskeɪ.lə.bəl/', meaningId: 'dapat diskalakan', example: 'We built a scalable event pipeline.' },
    { word: 'spearhead', phonetic: '/ˈspɪə.hed/', meaningId: 'memimpin / memelopori', example: 'I spearheaded the migration to Kubernetes.' },
    { word: 'latency', phonetic: '/ˈleɪ.tən.si/', meaningId: 'waktu tunda / latensi', example: 'We cut p99 latency by half.' },
    { word: 'cross-functional', phonetic: '/ˌkrɒsˈfʌŋk.ʃən.əl/', meaningId: 'lintas fungsi / lintas tim', example: 'I led a cross-functional team of eight.' },
  ],
  negotiation: [
    { word: 'value proposition', phonetic: '/ˈvæl.juː ˌprɒp.əˈzɪʃ.ən/', meaningId: 'proposisi nilai / keunggulan utama', example: 'Our value proposition is speed to market.' },
    { word: 'ROI', phonetic: '/ˌɑːr.oʊˈaɪ/', meaningId: 'tingkat pengembalian investasi', example: 'Clients typically see ROI within six months.' },
    { word: 'at our discretion', phonetic: '/æt aʊər dɪˈskreʃ.ən/', meaningId: 'atas kebijakan kami', example: 'Discounts are offered at our discretion.' },
    { word: 'win-win', phonetic: '/ˌwɪnˈwɪn/', meaningId: 'saling menguntungkan', example: "Let's find a win-win solution." },
  ],
  free: [
    { word: 'fascinating', phonetic: '/ˈfæs.ɪ.neɪ.tɪŋ/', meaningId: 'sangat menarik', example: 'That’s a fascinating idea.' },
    { word: 'to be honest', phonetic: '/tə bi ˈɒn.ɪst/', meaningId: 'jujur saja', example: 'To be honest, I prefer tea.' },
    { word: 'keen on', phonetic: '/kiːn ɒn/', meaningId: 'tertarik / suka', example: "I'm really keen on photography." },
    { word: 'get into', phonetic: '/ɡet ˈɪn.tuː/', meaningId: 'mulai menyukai / mendalami', example: 'How did you get into coding?' },
  ],
}

const TOPICS: { re: RegExp; reaction: string; questions: string[] }[] = [
  { re: /\b(movie|film|netflix|series|show|anime|drama)s?\b/i, reaction: 'Oh, I love a good story on screen!', questions: ['What’s the best thing you’ve watched recently?', 'Do you prefer movies or series? Why?', 'Who is your favorite actor?'] },
  { re: /\b(music|song|band|singer|concert|spotify|k-?pop)s?\b/i, reaction: 'Music is such a mood-changer.', questions: ['What kind of music do you listen to when you work?', 'Have you ever been to a live concert?', 'Who is an artist you’d recommend to me?'] },
  { re: /\b(travel|trip|vacation|holiday|bali|japan|korea|europe|flight|beach)s?\b/i, reaction: 'Traveling is one of the best ways to practice English!', questions: ['Where is the best place you’ve ever visited?', 'What’s on your travel bucket list?', 'Do you prefer the beach or the mountains?'] },
  { re: /\b(food|eat|cook|nasi|rendang|sate|pizza|coffee|restaurant|meal)s?\b/i, reaction: 'Now you’re making me hungry!', questions: ['What’s a dish from your hometown that everyone should try?', 'Do you like cooking, or do you prefer eating out?', 'What did you have for lunch today?'] },
  { re: /\b(code|coding|program|programming|developer|software|react|python|ai|tech|startup|engineer)\w*\b/i, reaction: 'Tech is changing so fast these days.', questions: ['What are you building at the moment?', 'Which programming language do you enjoy the most?', 'How do you think AI will change your job?'] },
  { re: /\b(game|gaming|football|soccer|badminton|basketball|gym|run|running|sport)s?\b/i, reaction: 'Staying active is so important.', questions: ['How often do you play or train?', 'Who is your favorite team or player?', 'What got you into it?'] },
  { re: /\b(study|studying|school|university|college|exam|campus|ielts|toefl)\b/i, reaction: 'Studying takes real dedication.', questions: ['What are you studying right now?', 'What’s the hardest part about it?', 'Why do you want to improve your English?'] },
  { re: /\b(family|mom|mother|dad|father|brother|sister|kids|children|wife|husband)\b/i, reaction: 'Family is everything.', questions: ['Do you live with your family?', 'What do you usually do together on weekends?', 'Who in your family are you most similar to?'] },
  { re: /\b(work|job|office|boss|meeting|career|company|project)s?\b/i, reaction: 'Work can be rewarding and exhausting at the same time!', questions: ['What does a typical workday look like for you?', 'What do you enjoy most about your job?', 'Where do you see your career in five years?'] },
]

const QUESTION_ANSWERS: Record<string, string[]> = {
  coffee: ['Me? I always get a cappuccino with oat milk.', 'Oh, I love reading and trying new cafés on Sundays.', 'I work as a graphic designer, so coffee is basically my fuel!'],
  travel: ['Our fish and chips is the most popular dish, and the sticky toffee pudding is amazing.', 'Absolutely — I’d recommend the British Museum, and it’s free!', 'Yes, we have a vegetarian menu as well.'],
  interview: ['Good question. The team is about twelve engineers, focused on platform reliability.', 'We work in two-week sprints with a lot of ownership for each engineer.', 'We’re hybrid — three days in the office, two remote.'],
  negotiation: ['We’ll get to that. First, I need to understand why you’re worth the premium.', 'Our current vendor contract ends in Q3, so timing matters.', 'Our budget is fixed for this year, so flexibility will come from terms, not price.'],
  free: ['Personally, I find that fascinating.', 'Hmm, I’d say it depends on the situation.', 'Great question! I’m always curious about new ideas.'],
}

const CLOSERS = {
  coach: ['This is going really well — keep it up!', 'Your English is getting smoother every turn.', "You're doing great."],
  strict: ['Let’s keep going.', 'Noted.', 'Okay.'],
}

function pick<T>(arr: T[], seed: number): T {
  return arr[Math.abs(seed) % arr.length]
}

function hashString(s: string): number {
  let h = 0
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0
  return h
}

const STOP = new Set(['about', 'because', 'really', 'usually', 'there', 'their', 'would', 'could', 'should', 'think', 'thing', 'things', 'something', 'actually', 'pretty', 'always', 'which', 'where', 'what', 'these', 'those', 'maybe', 'other', 'every', 'today', 'right', 'thanks', 'thank', 'hello', 'yesterday', 'tomorrow', 'tonight', 'morning', 'evening', 'afternoon', 'weekend', 'weekends', 'friend', 'friends', 'usually', 'sometimes'])

function keyword(text: string): string | null {
  const words = (text.toLowerCase().match(/[a-z]{6,}/g) ?? []).filter((w) => !STOP.has(w))
  if (!words.length) return null
  return words.sort((a, b) => b.length - a.length)[0]
}

function buildReply(req: TutorRequest, feedback: CoachFeedback): string {
  const { scenario, persona, userMessage } = req
  const userTurns = req.history.filter((m) => m.role === 'user').length
  const seed = hashString(userMessage) + userTurns
  const text = userMessage.trim()
  const lower = text.toLowerCase()
  const words = text.split(/\s+/).filter(Boolean)
  const parts: string[] = []
  const strict = persona === 'strict'
  const tier = tierOf(req.level)

  // Learner switched to Indonesian.
  if (feedback.nativeVersion.startsWith('Try saying it in English')) {
    return strict
      ? 'Please answer in English. Keep it simple if you need to.'
      : 'No worries! Try saying that in English — even a short sentence is perfect. ' + (scenario.script[Math.min(userTurns, scenario.script.length - 1)] ?? '')
  }

  // 1) React
  const isGreeting = /^(hi|hello|hey|good (morning|afternoon|evening))\b/i.test(lower)
  const asksQuestion = /\?$/.test(text) || /^(what|how|why|where|when|who|do you|are you|can you|could you|have you|is there|would you)\b/i.test(lower)
  const topic = TOPICS.find((t) => t.re.test(text)) ?? (req.topic ? TOPICS.find((t) => t.re.test(req.topic!)) : undefined)
  const positive = /\b(love|like|enjoy|great|awesome|amazing|fun|happy|excited|good)\b/i.test(lower)
  const negative = /\b(hate|don't like|tired|bad|sad|stress|stressed|difficult|hard|boring|bored)\b/i.test(lower)
  const hasNumbers = /\d|percent|%|million|thousand/i.test(lower)

  if (isGreeting && userTurns === 0) parts.push(strict ? 'Hello.' : 'Hi! Great to meet you.')

  if (asksQuestion) {
    parts.push(pick(QUESTION_ANSWERS[scenario.id] ?? QUESTION_ANSWERS.free, seed))
  } else if (words.length <= 3 && !isGreeting) {
    parts.push(strict ? 'That’s quite brief. Can you elaborate with a specific example?' : 'Nice! Could you tell me a little more about that?')
    return parts.join(' ')
  } else if (scenario.id === 'interview' && hasNumbers) {
    parts.push(strict ? 'Good — quantified impact. Be ready to defend those numbers.' : 'I really like that you quantified the impact — that’s exactly what interviewers look for.')
  } else if (scenario.id === 'negotiation') {
    parts.push(strict ? pick(['I hear you, but I’m not convinced yet.', 'That’s a claim every vendor makes.', 'Understood.'], seed) : pick(['That’s a fair point.', 'I appreciate the clarity.', 'Interesting — go on.'], seed))
  } else if (topic && (scenario.id === 'free' || scenario.id === 'coffee')) {
    parts.push(topic.reaction)
  } else if (negative) {
    parts.push(strict ? 'Understood.' : 'Oh, I’m sorry to hear that.')
  } else if (positive) {
    parts.push(strict ? 'Good.' : pick(['That’s great to hear!', 'Love that!', 'That sounds wonderful.'], seed))
  } else {
    const kw = keyword(text)
    if (kw && !strict) parts.push(`${kw[0].toUpperCase() + kw.slice(1)}? ${pick(['Interesting!', 'Tell me more.', 'Nice.'], seed)}`)
    else parts.push(pick(CLOSERS[persona], seed))
  }

  // Strict persona nudges about accuracy.
  if (strict && feedback.issues.length >= 2) parts.push('Watch your grammar there — precision matters.')

  // 2) Advance the conversation
  if (scenario.id === 'free' && topic) {
    parts.push(pick(topic.questions, seed))
  } else if (userTurns < scenario.script.length) {
    parts.push(scenario.script[userTurns])
  } else if (topic) {
    parts.push(pick(topic.questions, seed))
  } else {
    parts.push(
      tier === 'advanced'
        ? pick(['What would you do differently next time?', 'How would you convince a skeptic of that?', 'What’s the strongest counter-argument to your view?'], seed)
        : pick(['What else would you like to talk about?', 'Can you give me an example?', 'How do you feel about that?'], seed),
    )
  }

  return parts.join(' ')
}

function suggestVocab(scenario: Scenario, turn: number): VocabSeed[] {
  const bank = SCENARIO_VOCAB[scenario.id] ?? SCENARIO_VOCAB.free
  // Every other turn, surface one useful phrase.
  if (turn % 2 === 1) return []
  return [bank[Math.floor(turn / 2) % bank.length]]
}

export async function sandboxRespond(req: TutorRequest, signal?: AbortSignal): Promise<TutorResponse> {
  const feedback = analyzeMessage(req.userMessage, req.viaVoice, req.indonesianMode)
  const reply = buildReply(req, feedback)
  const turn = req.history.filter((m) => m.role === 'user').length
  const vocab = suggestVocab(req.scenario, turn)
  feedback.newVocab = vocab
  // Simulated "thinking" latency so the UX matches the live mode.
  await new Promise<void>((resolve, reject) => {
    const t = window.setTimeout(resolve, 550 + Math.random() * 650)
    signal?.addEventListener('abort', () => {
      window.clearTimeout(t)
      reject(new DOMException('Aborted', 'AbortError'))
    })
  })
  return { reply, feedback, vocab, provider: 'sandbox' }
}
