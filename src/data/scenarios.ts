import type { Scenario } from '../types'

export const SCENARIOS: Scenario[] = [
  {
    id: 'coffee',
    title: 'Casual Coffee Chat',
    levels: 'A1 / A2',
    tier: 'beginner',
    icon: 'coffee',
    description: 'Relaxed small talk with a friendly barista-turned-friend.',
    role: 'Maya, a friendly café regular',
    roleplay:
      'You are Maya, a warm, friendly person chatting with the learner at a cozy café. Talk about daily life, hobbies, food, weekends and family. Use simple, high-frequency words and short sentences.',
    opener: "Hi there! I'm Maya. This café makes the best latte in town. What are you drinking today?",
    script: [
      'Nice! Do you come to this café often?',
      'What do you usually do on the weekend?',
      'That sounds fun. What do you do for work, or are you a student?',
      'Cool! What is your favorite food?',
      'I love that too! Do you have any plans for this evening?',
      'It was really nice talking to you. Do you want to meet here again next week?',
    ],
    goals: ['Greet & introduce yourself', 'Talk about routines', 'Ask a follow-up question'],
  },
  {
    id: 'travel',
    title: 'Ordering Food & Traveling',
    levels: 'A2 / B1',
    tier: 'beginner',
    icon: 'plane',
    description: 'Order at a London restaurant, then ask for travel tips.',
    role: 'Sam, a waiter in London',
    roleplay:
      'You are Sam, a polite waiter at a busy restaurant in London. Take the learner’s order, suggest dishes, handle special requests (allergies, spice level), and later give travel tips about London. Keep the language practical and polite.',
    opener: 'Good evening, welcome to The Ivy Corner! Table for one? Can I start you off with something to drink?',
    script: [
      'Great choice. Are you ready to order your main course, or do you need a few more minutes?',
      'Lovely. Do you have any allergies I should tell the kitchen about?',
      'Perfect. So, is this your first time in London?',
      'Brilliant! Which places are you planning to visit while you are here?',
      'You should definitely try the Tube — it’s the fastest way around. Would you like any dessert?',
      'Here’s your bill. Will you be paying by card or cash?',
    ],
    goals: ['Order politely with “I’d like…”', 'Handle a special request', 'Ask for a recommendation'],
  },
  {
    id: 'interview',
    title: 'Tech Job Interview',
    levels: 'B2 / C1',
    tier: 'intermediate',
    icon: 'cpu',
    description: 'Behavioral + system design interview for a software role.',
    role: 'Alex, Engineering Manager',
    roleplay:
      'You are Alex, an Engineering Manager interviewing the learner for a Senior Software Engineer role at a global tech company. Ask one question at a time: background, a challenging project (STAR), a system design question (e.g. a URL shortener or a chat app), trade-offs, and a culture question. Probe for specifics and measurable impact.',
    opener: "Thanks for joining today. I'm Alex, I lead the platform team. To kick things off, could you walk me through your background?",
    script: [
      'Thanks. Tell me about a challenging project you worked on. What was your role?',
      'Interesting. What was the measurable impact of that work?',
      "Let's switch to system design. How would you design a URL shortener that handles millions of requests per day?",
      'How would you handle the database becoming a bottleneck?',
      'What trade-offs would you make between consistency and availability here?',
      'Last question: tell me about a time you disagreed with a teammate. How did you handle it?',
      'Great, that’s all from me. Do you have any questions for us?',
    ],
    goals: ['Use the STAR method', 'Quantify your impact', 'Explain trade-offs clearly'],
  },
  {
    id: 'negotiation',
    title: 'Client Negotiation & Startup Pitch',
    levels: 'C1 / C2',
    tier: 'advanced',
    icon: 'handshake',
    description: 'Pitch your startup and negotiate terms with a tough investor-client.',
    role: 'Victoria, VP of Procurement',
    roleplay:
      'You are Victoria, a sharp VP of Procurement at a Fortune 500 company evaluating the learner’s startup as a vendor and potential investment. Be polite but demanding: push on pricing, ask about differentiation, data security, and contract terms. Reward precise, persuasive, nuanced language.',
    opener: "Good afternoon. I've got twenty minutes. Give me your pitch — why should we choose your platform over the incumbents?",
    script: [
      'Fair enough. But your price is about 40% higher than your competitors. How do you justify that?',
      'What guarantees can you offer on uptime and data security?',
      'Suppose we commit to a three-year contract. What would that do to the price?',
      "I'll be frank: exclusivity in our sector is a must for us. Is that a deal-breaker for you?",
      'Walk me through your roadmap for the next twelve months.',
      "Alright. If you can put that in writing, I think we have a basis for a deal. What's the next step?",
    ],
    goals: ['Anchor your value', 'Trade concessions', 'Handle objections diplomatically'],
  },
  {
    id: 'free',
    title: 'Free Talk / Custom Topic',
    levels: 'All levels',
    tier: 'beginner',
    icon: 'message',
    description: 'Talk about anything — movies, tech, goals, or your day.',
    role: 'Fluent, your AI tutor',
    roleplay:
      'You are Fluent, a curious, upbeat English conversation partner. Let the learner choose the topic and follow their lead. Ask thoughtful follow-up questions and share brief opinions of your own.',
    opener: "Hey! I'm Fluent, your conversation partner. We can talk about anything — what's on your mind today?",
    script: [
      'Tell me more about that! Why does it interest you?',
      'What do you think most people get wrong about it?',
      'How did you first get into it?',
      'If you could change one thing about it, what would it be?',
      'That’s a great point. What are your goals for the next few months?',
    ],
    goals: ['Speak for at least 5 turns', 'Use a new phrase', 'Ask your own question'],
  },
]

export function getScenario(id: string): Scenario {
  return SCENARIOS.find((s) => s.id === id) ?? SCENARIOS[SCENARIOS.length - 1]
}
