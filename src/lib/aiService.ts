import {
  AISettings,
  AuthorProfile,
  InterviewMessage,
  VoiceStyle,
} from '../types/memoir';

export const VOICE_STYLE_DESCRIPTIONS: Record<
  VoiceStyle,
  { label: string; shortDesc: string; promptRule: string }
> = {
  'warm-conversational': {
    label: 'Warm & Conversational',
    shortDesc: 'Like telling stories over coffee at the kitchen table.',
    promptRule:
      'Write in a warm, conversational, natural first-person voice — like sharing a story over coffee with family. Avoid stiff academic or overly dramatic phrasing.',
  },
  'witty-playful': {
    label: 'Witty & Playful',
    shortDesc: 'Lighthearted, affectionate, with a twinkle of humor.',
    promptRule:
      'Write in a lively, good-humored, warm first-person voice with gentle wit and charming observations, never sarcastic or cynical.',
  },
  'reflective-poetic': {
    label: 'Reflective & Thoughtful',
    shortDesc: 'Rich with sensory detail, gratitude, and quiet wisdom.',
    promptRule:
      'Write in a reflective, heartfelt, gently lyrical first-person voice that lingers on sensory details, emotion, and life lessons without sounding pretentious.',
  },
  'plainspoken-direct': {
    label: 'Plainspoken & Direct',
    shortDesc: 'Clear, honest, grounded, and unadorned.',
    promptRule:
      'Write in a crisp, honest, plainspoken first-person voice. Use short, clear sentences and let the true events speak for themselves without flowery adjectives.',
  },
};

export function hasLiveAI(settings: AISettings): boolean {
  return settings.provider !== 'prompt-only' && settings.apiKey.trim().length > 8;
}

export async function callAI(
  settings: AISettings,
  systemPrompt: string,
  userPrompt: string,
  imageDataUrl?: string
): Promise<string> {
  if (!hasLiveAI(settings)) {
    throw new Error(
      'No AI API key is connected yet. You can either add a Gemini or OpenAI key in AI Setup, or use the Copy Prompt button below with your own ChatGPT, Gemini, or Claude account.'
    );
  }

  const key = settings.apiKey.trim();

  if (settings.provider === 'gemini') {
    const model = settings.model.trim() || 'gemini-2.5-flash';
    const parts: Array<Record<string, unknown>> = [{ text: userPrompt }];

    if (imageDataUrl && imageDataUrl.startsWith('data:image/')) {
      const match = imageDataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
      if (match) {
        parts.push({
          inline_data: {
            mime_type: match[1],
            data: match[2],
          },
        });
      }
    }

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        model
      )}:generateContent?key=${encodeURIComponent(key)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: systemPrompt }] },
          contents: [{ role: 'user', parts }],
          generationConfig: { temperature: 0.7 },
        }),
      }
    );

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(
        `Gemini could not reply (${res.status}). Check your API key or model name in AI Setup. Details: ${errText.slice(0, 180)}`
      );
    }

    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const reply = data.candidates?.[0]?.content?.parts
      ?.map((p) => p.text || '')
      .join('\n')
      .trim();

    if (!reply) {
      throw new Error('Gemini returned an empty response. Please try again.');
    }
    return reply;
  }

  // OpenAI Chat Completions
  const model = settings.model.trim() || 'gpt-4o-mini';
  const userContent: unknown =
    imageDataUrl && imageDataUrl.startsWith('data:image/')
      ? [
          { type: 'text', text: userPrompt },
          { type: 'image_url', image_url: { url: imageDataUrl } },
        ]
      : userPrompt;

  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.7,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userContent },
      ],
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(
      `OpenAI could not reply (${res.status}). Check your API key in AI Setup. Details: ${errText.slice(0, 180)}`
    );
  }

  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const reply = data.choices?.[0]?.message?.content?.trim();
  if (!reply) {
    throw new Error('OpenAI returned an empty response. Please try again.');
  }
  return reply;
}

export function buildVoiceGuide(profile: AuthorProfile): string {
  const voiceInfo = VOICE_STYLE_DESCRIPTIONS[profile.voiceStyle];
  return [
    `Author: ${profile.authorName || 'the author'}`,
    profile.birthYear ? `Born around: ${profile.birthYear}` : '',
    profile.hometown ? `Hometown / roots: ${profile.hometown}` : '',
    profile.audience ? `Intended readers: ${profile.audience}` : '',
    `Voice style: ${voiceInfo.label} — ${voiceInfo.promptRule}`,
    profile.voiceSampleNotes.trim()
      ? `Author's personal phrasing notes: ${profile.voiceSampleNotes.trim()}`
      : '',
    'CRITICAL RULE: Never invent facts, names, dates, or events that the author did not share. Preserve their authentic personality and truth.',
  ]
    .filter(Boolean)
    .join('\n');
}

export function buildMemorySparksPrompt(profile: AuthorProfile): string {
  return `You are a warm, patient memoir coach helping a senior citizen spark vivid life memories.
${buildVoiceGuide(profile)}
Memoir focus: ${profile.memoirFocus || 'Meaningful life stories, everyday joys, and turning points'}

Please give me 8 gentle, specific memory-spark questions tailored to someone who grew up ${
    profile.birthYear ? `after being born around ${profile.birthYear}` : 'in an earlier generation'
  }${profile.hometown ? ` near ${profile.hometown}` : ''}.
Mix childhood everyday moments, music/food/neighborhood sights, turning points, and wisdom for family.
Format them as a clean numbered list (1 to 8), one short, inviting question per line.`;
}

export function buildInterviewFollowUpPrompt(
  profile: AuthorProfile,
  topic: string,
  messages: InterviewMessage[]
): { system: string; user: string; fullCopyPrompt: string } {
  const system = `You are a gentle, attentive memoir biographer interviewing an older adult one question at a time.
${buildVoiceGuide(profile)}
Rules:
- Acknowledge what they just shared in 1 warm, specific sentence.
- Then ask ONLY ONE clear, open-ended follow-up question that draws out a sensory detail (sights, sounds, smells), a feeling, or a memorable person.
- Keep your total response under 55 words so it is easy to read.`;

  const transcript = messages
    .map((m) => `${m.role === 'ai' ? 'Interviewer' : 'Author'}: ${m.text}`)
    .join('\n');

  const user = `Memory topic: "${topic}"

Conversation so far:
${transcript || '(Starting the interview now.)'}

Respond warmly and ask the next single follow-up question.`;

  return {
    system,
    user,
    fullCopyPrompt: `${system}\n\n${user}`,
  };
}

export function buildDraftFromInterviewPrompt(
  profile: AuthorProfile,
  topic: string,
  messages: InterviewMessage[]
): { system: string; user: string; fullCopyPrompt: string } {
  const system = `You are a respectful ghostwriting assistant helping a senior turn their spoken interview answers into a first-draft memoir chapter.
${buildVoiceGuide(profile)}
Rules:
- Use ONLY the true facts, people, places, and feelings present in the interview below. Do NOT make up extra details.
- Organize into 3 to 5 clear, readable paragraphs in first person ("I").
- Keep the author's memorable phrases whenever possible.
- At the end, do not add meta-commentary — return just the chapter text.`;

  const transcript = messages
    .map((m) => `${m.role === 'ai' ? 'Question' : 'My Answer'}: ${m.text}`)
    .join('\n');

  const user = `Chapter topic: "${topic}"

My interview notes:
${transcript}

Please weave my answers into a heartfelt first draft of this memoir chapter.`;

  return {
    system,
    user,
    fullCopyPrompt: `${system}\n\n${user}`,
  };
}

export type CoachAction =
  | 'smooth-flow'
  | 'add-senses'
  | 'stronger-opening'
  | 'suggest-titles'
  | 'voice-test';

export function buildCoachPrompt(
  profile: AuthorProfile,
  action: CoachAction,
  chapterTitle: string,
  draftText: string
): { system: string; user: string; fullCopyPrompt: string } {
  const system = `You are a supportive memoir editor working alongside a senior citizen.
${buildVoiceGuide(profile)}
Never overwrite their personality with stiff or overly dramatic clichés. Never invent facts.`;

  const actionInstructions: Record<CoachAction, string> = {
    'smooth-flow':
      'Lightly polish the grammar, transitions, and paragraph pacing of this draft while keeping my natural voice and every true detail intact. Return the revised chapter text.',
    'add-senses':
      'Suggest 4 to 5 specific places where adding a sight, sound, smell, or brief quote would make this memory come alive. For each, quote a short phrase from my draft and ask me one easy question to help me fill it in. Do not invent facts for me.',
    'stronger-opening':
      'Give me 3 different inviting opening paragraphs for this chapter (each 2–4 sentences), strictly based on my facts below, so I can pick my favorite.',
    'suggest-titles':
      'Suggest 6 warm, memorable chapter titles based on this story (ranging from nostalgic to playful). Number them 1 to 6.',
    'voice-test':
      'Rewrite my short practice memory below in the voice style described above, keeping every fact exact, so I can see how you sound as my writing helper. Keep it to 1 warm paragraph.',
  };

  const user = `Chapter title: "${chapterTitle || 'Untitled Memory'}"
Task: ${actionInstructions[action]}

My writing:
"""
${draftText}
"""`;

  return {
    system,
    user,
    fullCopyPrompt: `${system}\n\n${user}`,
  };
}

export function buildPhotoStoryPrompt(
  profile: AuthorProfile,
  caption: string,
  year: string,
  people: string,
  storyNote: string
): { system: string; user: string; fullCopyPrompt: string } {
  const system = `You are a warm memoir coach helping a senior citizen write about a treasured family photograph.
${buildVoiceGuide(profile)}`;

  const user = `Here is what I know about this keepsake photo:
- Title / Caption so far: ${caption || '(none yet)'}
- Approximate year: ${year || '(unsure)'}
- People in it: ${people || '(not listed yet)'}
- My quick note: ${storyNote || '(none yet)'}

Please give me:
1. Two warm, book-ready photo captions (one short, one 2-sentence story caption).
2. Three gentle memory questions to help me recall what happened right before or after this photo was taken.`;

  return {
    system,
    user,
    fullCopyPrompt: `${system}\n\n(If you are pasting this into ChatGPT, Gemini, or Claude, click the + or paperclip icon to attach your photo along with this message!)\n\n${user}`,
  };
}

export function buildOfflineSparks(profile: AuthorProfile): string[] {
  const hometownText = profile.hometown
    ? `in or around ${profile.hometown}`
    : 'in the neighborhood where you grew up';
  return [
    `What was the very first smell or sound you remember from a typical Saturday morning ${hometownText}?`,
    'Who was an older relative, neighbor, or teacher whose small kindness stayed with you for decades?',
    'What was a favorite meal, treat, or kitchen ritual in your childhood home — and who made it?',
    'Think of a time you felt unexpectedly proud or brave as a young person. What happened right before?',
    'What song, radio show, or local gathering place immediately transports you back to your teenage years?',
    'What was a turning point or surprise detour in adulthood that changed the direction of your life?',
    'What is a funny mishap or family legend that still makes everyone laugh at the dinner table?',
    'If your grandchildren could remember just one everyday lesson from your life, what story shows it best?',
  ];
}

const GUIDED_INTERVIEW_FOLLOWUPS = [
  'Thank you for sharing that! If we stepped into a photograph of that exact moment, what would we see, hear, or smell around you?',
  'I love that detail. Who else was there with you, and what do you remember most about their expression or the way they spoke?',
  'That brings the scene right into focus. How were you feeling inside at that moment — excited, nervous, amused, or something else?',
  'What happened right after that? Was there a small twist, a conversation, or a detail you still smile about today?',
  'Looking back from where you stand today, why do you think that memory stayed with you all these years?',
  'You have shared rich material here! Whenever you are ready, click "Turn Interview into Chapter Draft" below — or share one last detail you want included.',
];

export function getOfflineInterviewQuestion(userTurnsCount: number): string {
  const idx = Math.min(userTurnsCount - 1, GUIDED_INTERVIEW_FOLLOWUPS.length - 1);
  return GUIDED_INTERVIEW_FOLLOWUPS[Math.max(0, idx)];
}

export function assembleLocalDraftFromInterview(
  topic: string,
  messages: InterviewMessage[]
): string {
  const answers = messages
    .filter((m) => m.role === 'user')
    .map((m) => m.text.trim())
    .filter(Boolean);

  if (answers.length === 0) {
    return '';
  }

  return [
    `Looking back on ${topic.toLowerCase()}, a few vivid memories always come to mind first.`,
    ...answers,
  ].join('\n\n');
}
