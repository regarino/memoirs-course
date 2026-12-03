export interface LessonStep {
  id: string;
  sessionNumber: 1 | 2 | 3 | 4;
  stepInSession: number;
  title: string;
  shortTitle: string;
  durationMinutes: number;
  summary: string;
  lessonIntro: string;
  keyTakeaways: string[];
  reassuranceTip: string;
  activityType:
    | 'welcome-ai-basics'
    | 'profile-and-focus'
    | 'timeline-builder'
    | 'memory-sparks'
    | 'voice-calibration'
    | 'ai-interviewer'
    | 'chapter-studio'
    | 'sensory-coaching'
    | 'keepsake-upload'
    | 'photo-storytelling'
    | 'attach-keepsakes'
    | 'polish-read-aloud'
    | 'cover-and-frontmatter'
    | 'chapter-order'
    | 'book-preview-print'
    | 'export-and-celebrate';
}

export interface CourseSession {
  number: 1 | 2 | 3 | 4;
  title: string;
  subtitle: string;
  estimatedTime: string;
  goal: string;
}

export const COURSE_SESSIONS: CourseSession[] = [
  {
    number: 1,
    title: 'Session 1: Sparks & Life Timeline',
    subtitle: 'Find your theme, map key milestones, and awaken forgotten memories',
    estimatedTime: '60–75 min',
    goal: 'Choose who you are writing for, map 4–6 meaningful milestones, and pick your first stories.',
  },
  {
    number: 2,
    title: 'Session 2: AI-Guided Storytelling',
    subtitle: 'Teach AI your voice, speak your stories aloud, and draft real chapters',
    estimatedTime: '75–90 min',
    goal: 'Use the AI Biographer interview and voice-to-text to turn spoken memories into heartfelt chapters.',
  },
  {
    number: 3,
    title: 'Session 3: Photos, Keepsakes & Polish',
    subtitle: 'Upload treasured photos, letters, and voice notes — then refine your draft',
    estimatedTime: '60–75 min',
    goal: 'Build your Keepsake Vault, place photos into chapters, and listen to your stories read aloud.',
  },
  {
    number: 4,
    title: 'Session 4: Designing & Printing Your Book',
    subtitle: 'Design your cover, preview your finished book, print PDF, and save forever',
    estimatedTime: '60 min',
    goal: 'Assemble your complete memoir book, print or save a PDF, and export a permanent keepsake copy.',
  },
];

export const LESSON_STEPS: LessonStep[] = [
  // SESSION 1
  {
    id: 's1-1',
    sessionNumber: 1,
    stepInSession: 1,
    title: 'Welcome: How AI Helps Without Stealing Your Voice',
    shortTitle: 'AI as Your Biographer',
    durationMinutes: 10,
    summary:
      'Learn the golden rule of AI memoir writing: you hold the memories and the truth; AI simply asks good questions and helps organize your words.',
    lessonIntro:
      'Welcome to Living Pages! Many people worry that using AI means letting a computer make up their life story. In this course, we use AI the way a respectful biographer works: you talk, remember, and decide what is true — while AI listens, asks curious follow-up questions, and helps turn your spoken notes into smooth paragraphs. Everything you write or upload here is saved privately right on your own device.',
    keyTakeaways: [
      'You are always the author and final editor — never keep a sentence that does not sound like you.',
      'AI is strongest as an interviewer, brainstormer, and gentle copy-editor.',
      'You can either connect an AI key directly inside this course OR copy our ready-made prompts into ChatGPT, Gemini, or Claude with one click.',
    ],
    reassuranceTip:
      'There is no way to break anything here. Every keystroke saves automatically on this device, and you can revisit any step whenever you like.',
    activityType: 'welcome-ai-basics',
  },
  {
    id: 's1-2',
    sessionNumber: 1,
    stepInSession: 2,
    title: 'Your Memoir’s Heart, Audience & Working Title',
    shortTitle: 'Heart & Audience',
    durationMinutes: 15,
    summary:
      'A great memoir does not have to cover every single day of your life. Decide who you are writing for and what matters most.',
    lessonIntro:
      'Trying to write "everything that ever happened to me" can feel overwhelming. Instead, the most treasured family memoirs focus on a handful of meaningful moments, lessons, and everyday snapshots. Fill out a few friendly details below — we will automatically share this context with your AI coach so every suggestion feels personal to you.',
    keyTakeaways: [
      'Picture one or two real readers (a grandchild, a niece, or future family members) as you write.',
      'Your title can change anytime — pick a warm "working title" for now.',
      'Use the microphone button beside any box if you would rather speak than type.',
    ],
    reassuranceTip:
      'Not sure of a title yet? Try something simple like "Notes from My Kitchen Table" or "Stories Worth Keeping." You can refine it in Session 4.',
    activityType: 'profile-and-focus',
  },
  {
    id: 's1-3',
    sessionNumber: 1,
    stepInSession: 3,
    title: 'Build Your Life Timeline',
    shortTitle: 'Life Timeline',
    durationMinutes: 25,
    summary:
      'Jot down 4 to 8 memorable milestones across different eras of your life and star the ones you most want to turn into chapters.',
    lessonIntro:
      'Think of your timeline as stepping stones across a creek. You only need a few words for each memory right now — an approximate year, a place, and a title like "The Summer We Drove to Yellowstone" or "My First Job at the Bakery." Star your favorite 3 or 4 memories as Anchor Stories so they are ready for Session 2.',
    keyTakeaways: [
      'Approximate years ("around 1968" or "Late 1970s") are completely fine.',
      'Small everyday memories (a favorite porch, a beloved dog, a Sunday tradition) often move readers even more than big headlines.',
      'Starring an Anchor Story makes it one click away when we start interviewing.',
    ],
    reassuranceTip:
      'Start with just 3 or 4 milestones today. You can always add more whenever a new memory pops up over the next week!',
    activityType: 'timeline-builder',
  },
  {
    id: 's1-4',
    sessionNumber: 1,
    stepInSession: 4,
    title: 'AI Memory Sparks: Unlocking Forgotten Details',
    shortTitle: 'Memory Sparks',
    durationMinutes: 15,
    summary:
      'Let AI generate personalized, era-specific questions based on your birth era and hometown to jog memories you have not thought of in years.',
    lessonIntro:
      'Sometimes the hardest part of memoir writing is simply remembering what to write about! Let’s ask AI for tailored memory prompts based on when and where you grew up. Whenever a question lights up a memory, click "Add to Timeline" right next to it.',
    keyTakeaways: [
      'Specific prompts (about smells, local hangouts, first jobs, or music) unlock far richer stories than broad questions.',
      'Skip any question that does not spark joy — follow the ones that make you smile or pause.',
    ],
    reassuranceTip:
      'No AI key connected? No problem! You can click "Load Curated Memory Sparks" instantly OR copy the personalized prompt into ChatGPT/Gemini.',
    activityType: 'memory-sparks',
  },

  // SESSION 2
  {
    id: 's2-1',
    sessionNumber: 2,
    stepInSession: 1,
    title: 'Teach AI Your Voice',
    shortTitle: 'Your Natural Voice',
    durationMinutes: 15,
    summary:
      'Choose your storytelling tone and run a quick 2-sentence test so AI learns to sound warm and human — like you, not a textbook.',
    lessonIntro:
      'Have you ever noticed how AI sometimes uses overly fancy words like "tapestry" or "testament"? We can prevent that in two minutes! Pick the storytelling style that feels most natural to you, jot down any favorite phrases or words you avoid, and test it on a tiny 2-sentence memory.',
    keyTakeaways: [
      'Telling AI your tone upfront makes every future draft dramatically better.',
      'You can tell AI "keep sentences short" or "never use fancy literary words."',
    ],
    reassuranceTip:
      'Your real voice is already wonderful. Think of how you tell a story to a close friend at the kitchen table.',
    activityType: 'voice-calibration',
  },
  {
    id: 's2-2',
    sessionNumber: 2,
    stepInSession: 2,
    title: 'The AI Biographer Interview (Speak Your Story!)',
    shortTitle: 'AI Interviewer',
    durationMinutes: 30,
    summary:
      'Pick one milestone from your timeline and let the AI Biographer ask you gentle questions one by one — speak your answers or type them, then turn them into a chapter draft!',
    lessonIntro:
      'Staring at a blank page is tough, but answering a friendly question is easy! Pick one of your timeline stories below. The AI Biographer will ask one curious question at a time. Click the big orange Microphone button to talk naturally if you like. After 3 to 5 answers, click "Turn Interview into Chapter Draft" and watch your spoken story become a real chapter!',
    keyTakeaways: [
      'Do not worry about grammar or spelling while answering — just talk or jot naturally.',
      'Even 3 or 4 short answers give you plenty of rich material for a heartfelt first chapter.',
      'Everything from your interview stays saved so you can come back and add more anytime.',
    ],
    reassuranceTip:
      'Speaking feels strange for the first ten seconds, then it feels like chatting with an old friend. Give the microphone a try!',
    activityType: 'ai-interviewer',
  },
  {
    id: 's2-3',
    sessionNumber: 2,
    stepInSession: 3,
    title: 'Your Chapter Writing Studio',
    shortTitle: 'Chapter Studio',
    durationMinutes: 25,
    summary:
      'Read through your first chapter draft, tweak words so they sound unmistakably like you, and start a second chapter whenever inspiration strikes.',
    lessonIntro:
      'Welcome to your Chapter Writing Studio! Here you can see every chapter you have started, dictate new paragraphs with your voice, edit directly on the page, or click "Create New Chapter" for another milestone. Remember: first drafts do not need to be perfect — they just need to exist.',
    keyTakeaways: [
      'Read your chapter once to fix any names, dates, or expressions that do not feel quite right.',
      'Aim for 2 to 4 chapters by the end of the course — even a compact memoir is a priceless family heirloom.',
    ],
    reassuranceTip:
      'Your work saves automatically every time you pause typing. Look for the green "Saved" badge at the top of the screen.',
    activityType: 'chapter-studio',
  },
  {
    id: 's2-4',
    sessionNumber: 2,
    stepInSession: 4,
    title: 'Adding Sensory Magic with Your AI Writing Coach',
    shortTitle: 'AI Writing Coach',
    durationMinutes: 15,
    summary:
      'Use one-click coaching tools to enrich sights and sounds, brainstorm stronger chapter openings, or smooth out rough spots.',
    lessonIntro:
      'What makes a reader feel like they are sitting right beside you in 1965? Tiny sensory details: the crunch of gravel, the smell of cedar closets, the clink of iced tea glasses. Pick one of your chapters below and try one of the four gentle AI Coach helpers.',
    keyTakeaways: [
      'Use "Where to Add Senses" to get gentle questions instead of AI inventing details.',
      'Use "Smooth Flow" when you spoke fast and want tidy paragraphs.',
      'You always choose whether to apply an AI suggestion or keep your original text.',
    ],
    reassuranceTip:
      'Never feel pressured to accept an AI rewrite. Borrow the two sentences you love and ignore the rest!',
    activityType: 'sensory-coaching',
  },

  // SESSION 3
  {
    id: 's3-1',
    sessionNumber: 3,
    stepInSession: 1,
    title: 'Build Your Keepsake Vault (Photos, Letters & Voice)',
    shortTitle: 'Keepsake Vault',
    durationMinutes: 20,
    summary:
      'Upload family photographs, scanned letters or recipes, and even record a short voice keepsake right into your private vault.',
    lessonIntro:
      'Pictures, handwritten recipe cards, newspaper clippings, and the sound of your own voice turn a memoir into a living treasure. Upload files from your computer, phone, or tablet below — or record a 1-minute spoken memory right here. Everything stays stored privately inside your browser’s secure Keepsake Vault.',
    keyTakeaways: [
      'Add a clear caption, approximate year, and the names of people in each photo — future generations will thank you!',
      'You can upload photos (JPG, PNG), documents (PDF or scanned images), and audio clips.',
      'Recording even one short audio message in your own voice is an unforgettable gift for family.',
    ],
    reassuranceTip:
      'Only have 1 or 2 photos on this device right now? Upload what you have today — you can add more photos anytime, even weeks later.',
    activityType: 'keepsake-upload',
  },
  {
    id: 's3-2',
    sessionNumber: 3,
    stepInSession: 2,
    title: 'Let a Photograph Tell a Story',
    shortTitle: 'Photo Storytelling',
    durationMinutes: 20,
    summary:
      'Pick a photo from your Keepsake Vault and let AI help you craft a warm caption and ask memory-sparking questions about that day.',
    lessonIntro:
      'A single old photograph often hides an entire chapter! Choose any photo from your vault below. Add a quick note about who is in it, and ask the Photo Storyteller for warm book captions and 3 memory questions. You can even turn your photo story straight into a new paragraph for a chapter!',
    keyTakeaways: [
      'Notice the background details in old photos — cars, wallpaper, hairstyles, or pets often spark wonderful stories.',
      'If you connected Gemini or OpenAI, AI can actually look at your uploaded photo directly!',
    ],
    reassuranceTip:
      'In Copy-Prompt mode, just paste the prompt into ChatGPT or Gemini and click their photo/paperclip icon to attach your picture.',
    activityType: 'photo-storytelling',
  },
  {
    id: 's3-3',
    sessionNumber: 3,
    stepInSession: 3,
    title: 'Place Photos & Keepsakes into Your Chapters',
    shortTitle: 'Place in Chapters',
    durationMinutes: 15,
    summary:
      'Connect each keepsake to the chapter where it belongs — or keep extra photos in the Keepsake Photo Gallery at the back of your book.',
    lessonIntro:
      'Now let’s decide where each treasured photo or document should appear in your finished book! Assign any keepsake to a matching chapter using the simple dropdown below, or leave it as "Keepsake Gallery" so it appears in a dedicated album section at the end of your memoir.',
    keyTakeaways: [
      '1 to 3 photos per chapter looks clean, balanced, and easy to read on paper.',
      'Unassigned photos are never lost — they appear automatically in your Keepsake Photo Gallery.',
    ],
    reassuranceTip:
      'You can change which chapter a photo belongs to at any time with a single click.',
    activityType: 'attach-keepsakes',
  },
  {
    id: 's3-4',
    sessionNumber: 3,
    stepInSession: 4,
    title: 'Listen & Polish: The Read-Aloud Secret',
    shortTitle: 'Listen & Polish',
    durationMinutes: 20,
    summary:
      'The easiest way to spot clunky phrasing or missing words is to hear your chapter read aloud. Listen to each chapter and check off your gentle polish list.',
    lessonIntro:
      'Professional authors swear by one simple trick: reading their work out loud. Click "Read This Chapter Aloud" below, sit back, and listen! Whenever a sentence sounds stiff or a name is misspelled, pause and fix it right there. Check off the 4 quick boxes when each chapter feels ready.',
    keyTakeaways: [
      'Listening catches repeated words and missing details much faster than silent reading.',
      'Double-check the spelling of family names, towns, and approximate years.',
      'Remember: heartfelt and honest always beats "literary perfection."',
    ],
    reassuranceTip:
      'Prefer a gentler reading pace? Click the "Relaxed Pace" audio toggle in the top bar anytime.',
    activityType: 'polish-read-aloud',
  },

  // SESSION 4
  {
    id: 's4-1',
    sessionNumber: 4,
    stepInSession: 1,
    title: 'Design Your Book Cover, Dedication & Bio',
    shortTitle: 'Cover & Dedication',
    durationMinutes: 15,
    summary:
      'Pick a handsome cover palette, choose an optional cover photo, and write a heartfelt dedication and short "About the Author" page.',
    lessonIntro:
      'It is time to make your memoir look and feel like a real published book! Choose a color theme you love, select a favorite photo for the front cover (optional), and add a dedication line — like "For my grandchildren, so you always know where you came from."',
    keyTakeaways: [
      'Classic Serif font gives a traditional book feel; Clean Sans-Serif offers extra-clear letterforms.',
      'You can toggle Table of Contents, Life Timeline, and Keepsake Photo Gallery on or off anytime.',
    ],
    reassuranceTip:
      'Want help polishing your dedication or About the Author bio? Use the friendly suggestion helper right below the form.',
    activityType: 'cover-and-frontmatter',
  },
  {
    id: 's4-2',
    sessionNumber: 4,
    stepInSession: 2,
    title: 'Arrange Your Chapters in Order',
    shortTitle: 'Arrange Chapters',
    durationMinutes: 10,
    summary:
      'Put your chapters in chronological order — or start with your most unforgettable story! Move chapters up and down with big, clear buttons.',
    lessonIntro:
      'Your chapters do not have to be strictly birth-to-present, though chronological order is always comfortable for family readers. Use the Up and Down buttons below to arrange your Table of Contents in the sequence that feels just right.',
    keyTakeaways: [
      'Look at your chapter titles together — they act as a roadmap for your reader.',
      'A short 1-sentence chapter summary looks wonderful underneath each chapter title.',
    ],
    reassuranceTip:
      'You can still edit any chapter text later — reordering never deletes a single word.',
    activityType: 'chapter-order',
  },
  {
    id: 's4-3',
    sessionNumber: 4,
    stepInSession: 3,
    title: 'Preview & Print Your Memoir Book (PDF)',
    shortTitle: 'Book Preview & PDF',
    durationMinutes: 15,
    summary:
      'Flip through your beautifully typeset memoir — complete with cover page, Table of Contents, captioned photos, and clean page breaks — and print or save as PDF.',
    lessonIntro:
      'Take a moment to admire what you have created! Below is a live preview of your formatted memoir book. When you click "Print or Save as PDF," your browser opens a clean print view where you can send it straight to a home printer, save a PDF for a local print shop, or share electronically with family.',
    keyTakeaways: [
      'To save a PDF in Chrome or Edge: click "Print / Save as PDF", then set Destination to "Save as PDF".',
      'Many local copy shops can spiral-bind or softcover-bind your PDF for just a few dollars per copy!',
    ],
    reassuranceTip:
      'Notice a small typo while previewing? Jump back to "My Chapters" in the left menu, fix it, and come right back here.',
    activityType: 'book-preview-print',
  },
  {
    id: 's4-4',
    sessionNumber: 4,
    stepInSession: 4,
    title: 'Save Forever, Share & Celebrate!',
    shortTitle: 'Export & Celebrate',
    durationMinutes: 15,
    summary:
      'Download your memoir as a Word document, a shareable digital keepsake webpage, and a full backup file so you own your memories forever.',
    lessonIntro:
      'Congratulations — you are a memoir author! Before we wrap up, let’s save copies of your work in multiple lasting formats so your stories and photos are never tied to a single browser or device. Download your Word file (for further editing), your Digital Keepsake Book (easy to email to family), and your Full Backup File (so you can reload your entire workshop on any computer later).',
    keyTakeaways: [
      'Save a copy of your Full Backup (.json) and PDF onto a thumb drive or email them to a family member for safekeeping.',
      'You can return to Living Pages anytime to add new chapters, holiday stories, or family photos.',
    ],
    reassuranceTip:
      'Keep writing! A memoir is never truly finished — it grows richer every time a new story comes to mind.',
    activityType: 'export-and-celebrate',
  },
];

export function getStepById(stepId: string): LessonStep {
  return LESSON_STEPS.find((s) => s.id === stepId) || LESSON_STEPS[0];
}

export function getNextStepId(stepId: string): string | null {
  const idx = LESSON_STEPS.findIndex((s) => s.id === stepId);
  if (idx === -1 || idx >= LESSON_STEPS.length - 1) return null;
  return LESSON_STEPS[idx + 1].id;
}

export function getPrevStepId(stepId: string): string | null {
  const idx = LESSON_STEPS.findIndex((s) => s.id === stepId);
  if (idx <= 0) return null;
  return LESSON_STEPS[idx - 1].id;
}
