# VoiceNote — AI Voice Memo Summarizer

> Record a voice memo. Get an instant AI-powered summary, key points, and action items — streamed word by word in real time.

![VoiceNote Demo](https://placehold.co/1200x630/080808/f97316?text=VoiceNote)

---

## What VoiceNote Does

VoiceNote lets you capture spoken thoughts and transform them into structured insights in seconds:

1. **Record** — Click the record button and speak your voice memo
2. **Transcribe** — ElevenLabs Scribe STT converts your speech to text in real time
3. **Analyze** — Claude streams back three outputs simultaneously:
   - **Summary** — A concise 2–3 sentence overview
   - **Key Points** — The most important ideas as a bullet list
   - **Action Items** — Concrete next steps and tasks

Everything streams live into the UI so you watch it appear word by word, typewriter style.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Components | shadcn/ui patterns (Radix primitives) |
| Speech-to-Text | ElevenLabs Scribe v1 API |
| AI Analysis | Anthropic Claude (streaming) |
| Deployment | Vercel |

---

## Live Demo

🔗 **[voicenote.vercel.app](https://voicenote.vercel.app)** ← replace with your deployed URL

---

## Setup Instructions

### Prerequisites

- Node.js 18.17 or later
- An [ElevenLabs account](https://elevenlabs.io) (free tier works)
- An [Anthropic account](https://console.anthropic.com) with API access

### 1. Clone the repository

```bash
git clone https://github.com/your-username/voicenote.git
cd voicenote
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Copy the example env file and fill in your API keys:

```bash
cp .env.example .env.local
```

Open `.env.local` and add your keys:

```env
# ElevenLabs API Key — https://elevenlabs.io/app/settings/api-keys
ELEVENLABS_API_KEY=your_elevenlabs_api_key_here

# Anthropic API Key — https://console.anthropic.com/settings/keys
ANTHROPIC_API_KEY=your_anthropic_api_key_here
```

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 5. Deploy to Vercel

```bash
npx vercel
```

Add `ELEVENLABS_API_KEY` and `ANTHROPIC_API_KEY` to your Vercel project's environment variables in the dashboard.

---

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `ELEVENLABS_API_KEY` | ✅ | Your ElevenLabs API key for speech-to-text |
| `ANTHROPIC_API_KEY` | ✅ | Your Anthropic API key for Claude AI analysis |

---

## Project Structure

```
voicenote/
├── app/
│   ├── api/
│   │   ├── transcribe/route.ts   # ElevenLabs STT endpoint
│   │   └── analyze/route.ts      # Anthropic streaming endpoint
│   ├── globals.css               # Global styles & animations
│   ├── layout.tsx                # Root layout
│   └── page.tsx                  # Main page with state machine
├── components/
│   ├── RecordSection.tsx         # Record button, waveform, timer
│   ├── TranscriptSection.tsx     # Transcript display
│   ├── ResultsSection.tsx        # Three-card AI results grid
│   ├── ResultCard.tsx            # Individual result card with copy
│   └── WaveformVisualizer.tsx    # Canvas-based audio waveform
├── hooks/
│   ├── useAudioRecorder.ts       # MediaRecorder + Web Audio API
│   └── useStreamingAnalysis.ts   # SSE streaming parser
└── lib/
    └── utils.ts                  # Tailwind merge helper
```

---

## App States

| State | Description |
|-------|-------------|
| `idle` | Record button visible, ready to start |
| `recording` | Pulse animation, live waveform, counting timer |
| `processing` | Spinner while ElevenLabs transcribes audio |
| `streaming` | Results cards visible, AI text streaming in live |
| `done` | Analysis complete, all cards populated |
| `empty` | No speech detected — friendly prompt to retry |
| `error` | API error with clean error message |

---

Built as a portfolio project to demonstrate real-time AI integration using the ElevenLabs and Anthropic APIs.
