# ClassAssist

**An accessibility platform for deaf and hard-of-hearing students.**

ClassAssist converts live classroom speech into real-time text captions and provides a webcam-based interface for sign-language gesture recognition — all running entirely in the browser with no backend required.

---

## Features

| Feature | Details |
|---|---|
| **Live Speech-to-Text** | Uses the browser Web Speech API — no API key required |
| **Sign Language Recognition** | Webcam-based using TensorFlow.js MediaPipe Hands for supported gestures |
| **Responsive UI** | Works on desktop, tablet, and mobile |
| **Accessibility-first** | Large captions, high-contrast colours, ARIA labels |

---

## Quick Start

### Prerequisites

- **Node.js ≥ 18** — [Download](https://nodejs.org)
- **npm ≥ 9** (comes with Node)
- **Chrome or Edge** (recommended — Safari/Firefox have limited Web Speech API support)

### Installation

```bash
# 1. Enter the project directory
cd signlang

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Project Structure

```
signlang/
├── src/
│   ├── app/
│   │   ├── layout.js          # Root layout (font, metadata)
│   │   ├── globals.css        # Tailwind base + custom animations
│   │   ├── page.js            # Landing page
│   │   └── classroom/
│   │       └── page.js        # Main classroom dashboard
│   ├── components/
│   │   ├── Navbar.js          # Sticky navigation bar
│   │   ├── CaptionDisplay.js  # Speech caption output
│   │   ├── WebcamView.js      # Live webcam feed
│   │   ├── GestureLog.js      # Detected gesture chips
│   │   ├── StatusBadge.js     # Mic / camera status indicator
│   │   └── ErrorBanner.js     # Permission / API error display
│   └── hooks/
│       ├── useSpeechRecognition.js  # Web Speech API wrapper
│       └── useCamera.js             # Webcam + TensorFlow.js hand-pose recogniser
├── package.json
├── next.config.js
├── tailwind.config.js
└── postcss.config.js
```

---

## Sign-Language Gesture Recognition

ClassAssist uses `@tensorflow/tfjs` and `@tensorflow-models/hand-pose-detection` (`MediaPipeHands`, `tfjs` runtime) in `src/hooks/useCamera.js → runInference()` to detect 21 hand landmarks in real time and classify a limited set of classroom gestures:

- **Hello** — Open palm (all fingers extended)
- **Good** — Thumbs up
- **No** — Closed fist
- **Question** — Index finger raised
- **Repeat** — Two fingers (V-sign)
- **I understand** — OK sign (thumb & index pinch)
- **I love you** — ASL ILY (thumb, index & pinky extended)

---

## Production Build

```bash
npm run build   # Creates an optimised production build in .next/
npm run start   # Serves the production build on :3000
```

Ensure the build passes (`npm run build` exits with code 0) before deploying.

---

## Deployment on Vercel

1. Push the project to a GitHub (or GitLab / Bitbucket) repository.
2. Go to [vercel.com](https://vercel.com) → **New Project** → import the repo.
3. Add environment variables in Vercel (and `.env.local` for local dev — see `.env.example`):
   - `MONGODB_URI`: Your MongoDB connection string.
   - `AUTH_SECRET`: A random secret string for signing session cookies.
4. Click **Deploy**.

> **Note:** The Web Speech API requires HTTPS. Vercel deployments use HTTPS by default. For local development, Chrome permits `localhost` over HTTP.

---

## Browser Compatibility

| Browser | Speech-to-Text | Webcam |
|---|---|---|
| Chrome (desktop) | ✅ Full support | ✅ |
| Edge (desktop) | ✅ Full support | ✅ |
| Firefox | ⚠️ Limited / none | ✅ |
| Safari | ⚠️ Partial | ✅ |
| Mobile Chrome | ⚠️ May vary | ✅ |

---

## License

MIT
