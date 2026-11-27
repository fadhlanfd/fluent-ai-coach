# FluentAI — English Learning & AI Voice Conversation Coach

An interactive web app for practising English, built for Indonesian speakers. It combines a guided CEFR curriculum (A1→C2), spaced-repetition vocabulary, and a voice conversation studio where an AI tutor stays in character and coaches your grammar on every message.

**Works with zero config.** With no API key, a built-in **Sandbox tutor engine** runs every feature offline. Paste a Claude API key in Settings to switch to live LLM conversations.

## Features

| Area | What it does |
| --- | --- |
| **Placement** | A 5-question adaptive quiz maps you to A1–C2. You can switch level anytime from the header badge. |
| **Learning Path** | Vertical roadmap with 3 levels × 3 units × 2 lessons. Lessons unlock one by one. |
| **Lesson Player** | Flashcards with audio (1.0x / 0.75x), fill-in-the-blank, sentence builder, and a pronunciation challenge scored against your microphone input. |
| **Vocabulary Vault** | Leitner spaced repetition (6 boxes), mastery states, Indonesian meanings, IPA, examples, search and filters. Words come from lessons, AI chats or manual entry. |
| **Conversation Studio** | 5 roleplays (Coffee Chat, Ordering & Travel, Tech Interview, Negotiation & Pitch, Free Talk with a custom topic). |
| **Voice Call** | Two modes: hands-free (listen → transcribe → LLM → TTS → listen again) and push-to-talk. Includes an animated waveform from live mic levels, barge-in, a subtitles/listening-mode toggle, and a 0.75x playback toggle. |
| **Grammar & Naturalness Coach** | Every message gets the fixes it needs, a "more native way to say it", and a 🇮🇩 Bahasa Indonesia tip. Coaching appears inline under the message and in a side panel. |
| **Progress** | Daily streak, XP, daily goal ring, minutes spoken, CEFR badge. |
| **Settings** | AI provider (Sandbox / Claude / OpenAI-compatible), connection test, tutor persona (Patient Coach / Strict Interviewer), voice and speed, auto-speak, theme, demo reset. |

## Quick start

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # type-check + production build
```

Voice input needs the Web Speech API. Use Chrome, Edge or Safari, and allow microphone access. If the mic is unavailable or blocked, the app falls back to text input.

## Live AI mode (BYOK)

Open **Settings → AI Provider → Claude (BYOK)**, paste your key, and click **Test connection**.

- **Default model:** `claude-sonnet-5-5`. You can also choose Opus 5.5, Haiku 5.5, or enter any model ID.
- **Browser calls:** requests go straight from the browser through the official `@anthropic-ai/sdk` with `dangerouslyAllowBrowser: true`, which sends the `anthropic-dangerous-direct-browser-access` header.
- **Structured output:** responses use `output_config.format` (JSON schema), so every turn reliably returns `{ reply, feedback }`.
- **Low latency:** `effort: "low"` keeps voice turns fast.
- **Refusal fallback:** server-side fallback (`fallbacks: "default"`) re-runs a turn on a fallback model if a safety classifier declines it.
- **Key storage:** the key is kept only in this browser's `localStorage`. This suits a personal or portfolio demo. For a public multi-user deployment, put a small backend proxy in front of the API.

**OpenAI-compatible endpoints** also work: OpenAI, OpenRouter, Groq, or local LM Studio/Ollama. They must support JSON mode and allow CORS.

## Architecture

```
src/
├─ types.ts                   Domain types (CEFR, curriculum, vocab, chat, settings)
├─ data/                      Curriculum, placement quiz, roleplay scenarios
├─ store/
│  ├─ useAppStore.ts          Zustand + persist → localStorage (XP, streak, lessons, vault, chats, settings)
│  └─ useToast.ts             Toast notifications
├─ lib/
│  ├─ ai/
│  │  ├─ index.ts             Provider router (lazy-loads the Claude/OpenAI chunks)
│  │  ├─ prompt.ts            System prompt, turn builder, JSON schema, response normalisation
│  │  ├─ claude.ts            Anthropic SDK provider + typed error mapping
│  │  ├─ openai.ts            OpenAI-compatible provider
│  │  └─ sandbox.ts           Offline tutor: grammar rules, native upgrades, dialogue manager
│  ├─ speech.ts               TTS (sentence chunking, voice ranking), recognition types, mic errors
│  ├─ srs.ts                  Leitner spaced repetition
│  └─ utils.ts                Similarity scoring, dates, helpers
├─ hooks/                     useSpeechRecognition, useTutor, useSpeak, useVoices, useTheme
└─ components/
   ├─ onboarding/             Placement quiz
   ├─ lesson/                 Learning path, lesson player, 4 exercise types
   ├─ studio/                 Conversation studio, voice call, coach panel, composer
   ├─ vault/                  Vocabulary vault + review session
   ├─ settings/               Settings drawer
   ├─ layout/ & ui/           Header stats, nav, sheet, waveform, toasts
```

Tech stack: React 19, Vite, TypeScript, Tailwind CSS v4, Zustand, Lucide icons, Web Speech API, `@anthropic-ai/sdk`.
