import type { CEFR } from '../types'

export interface PlacementQuestion {
  id: string
  level: CEFR
  prompt: string
  context?: string
  options: string[]
  answer: number
}

/** Five questions of rising difficulty — each correct answer moves you one CEFR step up. */
export const PLACEMENT: PlacementQuestion[] = [
  {
    id: 'p1',
    level: 'A1',
    prompt: 'Choose the correct sentence.',
    options: ['She are my sister.', 'She is my sister.', 'She am my sister.', 'She be my sister.'],
    answer: 1,
  },
  {
    id: 'p2',
    level: 'A2',
    prompt: 'Complete: “Yesterday I ___ to the market with my mom.”',
    options: ['go', 'goes', 'went', 'have gone'],
    answer: 2,
  },
  {
    id: 'p3',
    level: 'B1',
    prompt: 'Complete: “I ___ here for three years, and I still love it.”',
    options: ['work', 'have been working', 'am working', 'worked'],
    answer: 1,
  },
  {
    id: 'p4',
    level: 'B2',
    prompt: 'What does the speaker mean?',
    context: '“Let’s not reinvent the wheel — the old template works fine.”',
    options: [
      'We should design a brand-new template.',
      'We should avoid wasting effort on something that already exists.',
      'The template is broken and needs fixing.',
      'We should buy new wheels for the car.',
    ],
    answer: 1,
  },
  {
    id: 'p5',
    level: 'C1',
    prompt: 'Which reply sounds the most natural and diplomatic in a negotiation?',
    context: 'Client: “We need a 30% discount or we walk.”',
    options: [
      '“No. That is impossible.”',
      '“OK, we give you 30% discount.”',
      '“I hear you. 30% isn’t workable on our side, but I’m open to exploring what else would make this a win for you.”',
      '“Why you want discount so big?”',
    ],
    answer: 2,
  },
]

const SCORE_TO_LEVEL: CEFR[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']

export function levelFromScore(score: number): CEFR {
  return SCORE_TO_LEVEL[Math.max(0, Math.min(score, SCORE_TO_LEVEL.length - 1))]
}
