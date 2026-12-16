# Living Pages — AI-Assisted Memoir Course for Seniors

**Living Pages** is a self-guided, 4-session interactive web course designed to help senior citizens write, illustrate, and publish their personal memoirs with gentle AI assistance — with little or no instructor intervention required.

## Highlights
- **Private Local-First Storage (IndexedDB)**: Zero accounts, passwords, or cloud signups required. Chapters, life timelines, interviews, photos, scanned letters, and voice recordings stay safely on the student's device with continuous auto-saving.
- **Hybrid AI Support**:
  - **Built-In AI Mode**: Connect a Google Gemini or OpenAI API key directly in the browser (stored locally) for live AI interviewing, sensory coaching, and multimodal photo storytelling.
  - **Copy-and-Paste + Guided Mode (No Key Needed)**: Includes a built-in Guided Biographer interviewer plus one-click personalized prompts to copy into ChatGPT, Gemini, or Claude and paste back in.
- **Senior-First Accessibility**:
  - Adjustable text size (`Standard`, `Large`, `Extra Large`)
  - `Warm Paper` & `High Contrast` themes
  - **Voice-to-Text Dictation** (speak memories instead of typing)
  - **Read Aloud** on every lesson instruction, interview question, and memoir chapter
  - **Voice Keepsake Recorder** to save spoken messages right inside the memoir
- **Lasting Book Outputs & Backups**:
  - Live formatted Book Preview & **Print / Save as PDF**
  - **Word Document (`.doc`)** export with embedded photos
  - **Standalone Digital Keepsake Book (`.html`)** easy to email to family
  - **Full Project Backup & Restore (`.json`)** including all uploaded photos and audio
- **Instructor Companion Guide**: Built directly into the app (printable minute-by-minute 4-session pacing, pre-class checklist, troubleshooting cheatsheet, and one-click Sample Memoir loader for live demos).
- **Marketing Materials & Printables**: Open the app cover, landing page, and square ad from the home screen or course menu. Each can be printed or saved as a PDF, and downloaded as a standalone HTML file.

## Live Course Link (GitHub Pages)
Once GitHub Pages is enabled for this repository (**Settings → Pages → Build and deployment → Source: GitHub Actions**), every push to `main` automatically builds and publishes the live course at:

**https://regarino.github.io/memoirs-course/**

Students and instructors can open that link in **Google Chrome** or **Microsoft Edge** on any computer or tablet — no accounts or installations needed. Each student's memoir drafts, timeline, photos, and voice recordings stay saved privately in their own browser.

## Running Locally
```bash
npm install
npm run dev
```
Then open the local URL shown in your terminal (typically `http://localhost:5173`) in Google Chrome or Microsoft Edge for full Voice-to-Text and Read-Aloud support.

## Building for Static Hosting (GitHub Pages, Netlify, Vercel, etc.)
```bash
npm run build
```
Upload the generated `dist/` folder to any static web host — no backend server required!
