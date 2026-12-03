import { KeepsakeItem, MemoirProject } from '../types/memoir';

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

// Crisp inline SVG keepsake illustrations so the sample memoir works 100% offline with zero broken images
function createVintageSvgDataUrl(
  title: string,
  subtitle: string,
  bgTop: string,
  bgBottom: string,
  accent: string
): string {
  const safeTitle = escapeXml(title);
  const safeSubtitle = escapeXml(subtitle);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="520" viewBox="0 0 800 520">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${bgTop}"/>
        <stop offset="100%" stop-color="${bgBottom}"/>
      </linearGradient>
    </defs>
    <rect width="800" height="520" fill="url(#g)"/>
    <rect x="28" y="28" width="744" height="464" fill="none" stroke="${accent}" stroke-width="3" opacity="0.55"/>
    <circle cx="400" cy="215" r="78" fill="${accent}" opacity="0.18"/>
    <path d="M120 390 Q280 295 430 355 T700 340 L700 460 L120 460 Z" fill="${accent}" opacity="0.22"/>
    <text x="400" y="218" text-anchor="middle" font-family="Georgia, serif" font-size="34" fill="#232824" font-weight="bold">${safeTitle}</text>
    <text x="400" y="264" text-anchor="middle" font-family="Georgia, serif" font-size="21" fill="#46524b" font-style="italic">${safeSubtitle}</text>
    <text x="400" y="438" text-anchor="middle" font-family="Arial, sans-serif" font-size="15" fill="#46524b" letter-spacing="2">SAMPLE FAMILY KEEPSAKE PHOTO</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function createSampleMemoirData(): {
  project: MemoirProject;
  keepsakes: KeepsakeItem[];
} {
  const now = Date.now();
  const ch1Id = 'sample-ch-1';
  const ch2Id = 'sample-ch-2';
  const ch3Id = 'sample-ch-3';
  const photoCoverId = 'sample-photo-cover';
  const photoPorchId = 'sample-photo-porch';
  const photoStationWagonId = 'sample-photo-wagon';

  const project: MemoirProject = {
    id: 'current-memoir',
    profile: {
      authorName: 'Margaret "Maggie" Holloway',
      birthYear: '1951',
      hometown: 'Cedar Rapids, Iowa',
      memoirTitle: 'Apricot Jam & Gravel Roads',
      memoirSubtitle: 'Stories from a Midwestern Porch and Beyond',
      audience: 'My children, grandchildren, and anyone who loves a good kitchen-table story',
      memoirFocus: 'Family traditions, small turning points, and the everyday kindnesses that shaped me',
      dedication:
        'For Sam, Maya, and Leo — may you always know the laughter, courage, and stubborn hope of the people who came before you.',
      aboutAuthor:
        'Margaret "Maggie" Holloway grew up in Cedar Rapids, Iowa, spent thirty-two years as a public school librarian, and still believes there is no problem on earth that cannot be softened by a pot of tea and a good story. She lives near her garden and three lively grandchildren.',
      voiceStyle: 'warm-conversational',
      voiceSampleNotes:
        'Keep it friendly, natural, and grounded. I like short paragraphs and true family sayings, never anything stiff or overly fancy.',
    },
    timeline: [
      {
        id: 'sample-tl-1',
        year: '1959',
        era: 'Childhood & Roots',
        title: 'Grandma Ruth’s Screen Porch & Apricot Jam',
        notes: 'Every July we pitted buckets of apricots on the screened porch while the radio played baseball.',
        people: 'Grandma Ruth, my brother Tommy',
        place: 'Cedar Rapids, Iowa',
        isAnchorStory: true,
      },
      {
        id: 'sample-tl-2',
        year: '1968',
        era: 'Teen & Coming of Age',
        title: 'My First Job at Miller’s Corner Bookshop',
        notes: 'Paid $1.35 an hour to dust shelves and recommend mysteries to neighbors.',
        people: 'Mr. Miller',
        place: 'Downtown Cedar Rapids',
        isAnchorStory: true,
      },
      {
        id: 'sample-tl-3',
        year: '1974',
        era: 'Young Adulthood',
        title: 'The Green Station Wagon That Almost Didn’t Make It to Colorado',
        notes: 'Arthur and I packed a cooler, two sleeping bags, and a road atlas with taped corners.',
        people: 'Arthur Holloway',
        place: 'Highway 34 heading west',
        isAnchorStory: true,
      },
      {
        id: 'sample-tl-4',
        year: '1986',
        era: 'Family & Career',
        title: 'Opening the Reading Corner at Oak Ridge Elementary',
        notes: 'Turning a storage nook with beanbags into the busiest room in the school.',
        people: 'Principal Alvarez, my fourth-grade helpers',
        place: 'Oak Ridge Elementary',
        isAnchorStory: false,
      },
    ],
    chapters: [
      {
        id: ch1Id,
        title: 'Grandma Ruth’s Screen Porch',
        era: 'Childhood & Roots (1959)',
        summary: 'Sticky fingers, radio baseball, and the quiet lessons of July.',
        content:
          'Every July when the Iowa heat settled heavy over the elm trees, my brother Tommy and I were recruited to Grandma Ruth’s screened porch with two enamel dishpans and a crate of soft apricots.\n\nThe porch smelled of warm pine boards, sweet fruit, and the faint metallic hum of the tabletop Philco radio tuned to the Cubs game. Grandma Ruth never rushed a single step. She wore a faded blue gingham apron and told us that good jam, like good people, needed patience more than sugar.\n\nTommy usually ate one apricot for every two he pitted, and Grandma pretended not to notice — though she always winked at me over the rim of her reading glasses. When the jars sealed with that crisp little "pop" on the kitchen counter after supper, we felt as though we had bottled a piece of summer to open in the middle of January.',
        linkedTimelineId: 'sample-tl-1',
        order: 0,
        updatedAt: now - 3600 * 1000,
        revisionChecklist: {
          checkedNamesAndDates: true,
          soundsLikeMyVoice: true,
          readAloudOnce: true,
          addedSensoryDetails: true,
        },
      },
      {
        id: ch2Id,
        title: 'The Green Station Wagon Heading West',
        era: 'Young Adulthood (1974)',
        summary: 'A rattling radiator, a paper map, and learning how to laugh when plans go sideways.',
        content:
          'In August of 1974, Arthur convinced me that our ten-year-old seafoam-green station wagon had at least one mountain trip left in its bones. We packed a red metal cooler, two wool blankets, and a Rand McNally road atlas held together at the spine with masking tape.\n\nJust past North Platte, Nebraska, the radiator began whistling like an angry teakettle. We pulled into a tiny filling station where the mechanic took one look under the hood, whistled softly, and invited us to sit in the shade while he hunted for a spare hose.\n\nWe ended up eating our bologna sandwiches on an upturned milk crate, trading stories with the mechanic’s wife while cicadas sang overhead. We reached the Rockies a full day late — and never forgot that the best parts of a journey rarely appear on the itinerary.',
        linkedTimelineId: 'sample-tl-3',
        order: 1,
        updatedAt: now - 1800 * 1000,
        revisionChecklist: {
          checkedNamesAndDates: true,
          soundsLikeMyVoice: true,
          readAloudOnce: false,
          addedSensoryDetails: true,
        },
      },
      {
        id: ch3Id,
        title: 'A Quiet Room Full of Worlds',
        era: 'Family & Career (1986)',
        summary: 'How a dusty storage closet became my favorite place in the school.',
        content:
          'People sometimes think libraries are supposed to be hushed museums, but the happiest mornings of my thirty-two years at Oak Ridge Elementary were filled with the soft rustle of turning pages and whispered discoveries.\n\nIn the fall of 1986, I asked Principal Alvarez if I could clear out an unused supply alcove beside the east windows. Three parents donated worn rugs, and my fourth-grade library helpers painted wooden crates sunshine yellow to hold adventure books.\n\nWeeks later, a quiet nine-year-old boy who swore he "hated reading" stayed ten minutes past the bell to finish a chapter about deep-sea divers. Watching his face light up taught me something I still carry today: everyone has a story waiting to meet them at the right moment.',
        linkedTimelineId: 'sample-tl-4',
        order: 2,
        updatedAt: now - 600 * 1000,
        revisionChecklist: {
          checkedNamesAndDates: true,
          soundsLikeMyVoice: true,
          readAloudOnce: true,
          addedSensoryDetails: false,
        },
      },
    ],
    interviews: [
      {
        id: 'sample-int-1',
        topic: 'My First Job at Miller’s Corner Bookshop',
        linkedTimelineId: 'sample-tl-2',
        createdAt: now - 7200 * 1000,
        updatedAt: now - 7000 * 1000,
        messages: [
          {
            id: 'm1',
            role: 'ai',
            text: 'I would love to hear about your first job at Miller’s Corner Bookshop! What do you remember about walking through the front door on your very first day?',
            timestamp: now - 7200 * 1000,
          },
          {
            id: 'm2',
            role: 'user',
            text: 'There was a little brass bell over the door that jingled twice, and the whole shop smelled of old paper and Mr. Miller’s peppermint lozenges. I was sixteen and terrified of making change on the big silver cash register.',
            timestamp: now - 7100 * 1000,
          },
          {
            id: 'm3',
            role: 'ai',
            text: 'That brass bell and the peppermint scent paint such a vivid picture! How did Mr. Miller help calm your nerves on that first afternoon?',
            timestamp: now - 7000 * 1000,
          },
        ],
      },
    ],
    bookDesign: {
      theme: 'classic-cream',
      coverPhotoId: photoCoverId,
      includeTableOfContents: true,
      includeTimeline: true,
      includeKeepsakeGallery: true,
      fontStyle: 'classic-serif',
    },
    completedStepIds: ['s1-1', 's1-2', 's1-3', 's1-4', 's2-1', 's2-2', 's2-3'],
    aiSparks: [
      'What was the very first smell or sound you remember from a typical Saturday morning in Cedar Rapids, Iowa?',
      'Which neighbor or shopkeeper on your childhood street knew everyone’s name?',
      'What meal or baked treat immediately makes you think of family holidays?',
    ],
    lastSavedAt: now,
  };

  const keepsakes: KeepsakeItem[] = [
    {
      id: photoCoverId,
      kind: 'photo',
      name: 'gravel-road-summer.svg',
      mimeType: 'image/svg+xml',
      dataUrl: createVintageSvgDataUrl(
        'Iowa Gravel Road',
        'Late afternoon light near Cedar Rapids, 1962',
        '#F6EAD5',
        '#E2CFAF',
        '#B25432'
      ),
      caption: 'The country lane behind Grandma Ruth’s orchard',
      year: '1962',
      people: 'Taken by Dad with his Brownie camera',
      storyNote: 'This road always meant summer vacation had officially begun.',
      linkedChapterId: null,
      createdAt: now - 5000,
    },
    {
      id: photoPorchId,
      kind: 'photo',
      name: 'screen-porch-july.svg',
      mimeType: 'image/svg+xml',
      dataUrl: createVintageSvgDataUrl(
        'July on the Screen Porch',
        'Apricot baskets & the old tabletop radio, 1959',
        '#EEF3EC',
        '#D7E3D4',
        '#245143'
      ),
      caption: 'Afternoon jam-making on Grandma Ruth’s screened porch',
      year: '1959',
      people: 'Grandma Ruth, Maggie, and Tommy',
      storyNote: 'We sealed fourteen jars that afternoon and celebrated with vanilla ice cream.',
      linkedChapterId: ch1Id,
      createdAt: now - 4000,
    },
    {
      id: photoStationWagonId,
      kind: 'photo',
      name: 'station-wagon-west.svg',
      mimeType: 'image/svg+xml',
      dataUrl: createVintageSvgDataUrl(
        'Heading West on Hwy 34',
        'Our trusty seafoam station wagon, August 1974',
        '#E9F0F4',
        '#D1DFE8',
        '#2C5570'
      ),
      caption: 'Our seafoam-green station wagon loaded for Colorado',
      year: '1974',
      people: 'Arthur and Maggie',
      storyNote: 'Taken just twenty miles before the radiator started whistling!',
      linkedChapterId: ch2Id,
      createdAt: now - 3000,
    },
  ];

  return { project, keepsakes };
}
