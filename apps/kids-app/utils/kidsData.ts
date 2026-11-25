/**
 * Kids Learning Hub Data & Quiz Engine
 *
 * Provides multilingual YouTube episode curation across English, Hausa,
 * Igbo, and Yoruba, interactive post-lesson quizzes, multi-child profiles,
 * and explorer badges.
 */

export type KidLanguage = "en" | "ha" | "ig" | "yo";

export interface LocalizedText {
  en: string;
  ha: string;
  ig: string;
  yo: string;
}

export interface QuizQuestion {
  id: string;
  question: LocalizedText;
  options: {
    en: string[];
    ha: string[];
    ig: string[];
    yo: string[];
  };
  correctOptionIndex: number;
  explanation: LocalizedText;
}

export interface KidEpisode {
  id: string;
  episodeNumber: number;
  youtubeId: Record<KidLanguage, string>;
  title: LocalizedText;
  description: LocalizedText;
  topic: LocalizedText;
  thumbnailUrl: string;
  durationMinutes: number;
  requiredBadgeId?: string;
  questions: QuizQuestion[];
}

export interface ExplorerBadge {
  id: string;
  title: LocalizedText;
  description: LocalizedText;
  iconName: string;
  color: string;
}

export interface ChildProfile {
  id: string;
  name: string;
  ageGroup: "4-6" | "7-9" | "10-12";
  avatar: string;
  preferredLanguage: KidLanguage;
  completedLessons: string[];
  quizScores: Record<string, number>; // episodeId -> score percentage
  stars: number;
  unlockedBadges: string[];
}

export const SUPPORTED_LANGUAGES: { code: KidLanguage; label: string; nativeName: string }[] = [
  { code: "en", label: "English", nativeName: "English" },
  { code: "ha", label: "Hausa", nativeName: "Harshen Hausa" },
  { code: "ig", label: "Igbo", nativeName: "Asusu Igbo" },
  { code: "yo", label: "Yoruba", nativeName: "Ede Yoruba" },
];

export const DEFAULT_BADGES: ExplorerBadge[] = [
  {
    id: "badge-alphabet",
    title: {
      en: "Alphabet Explorer",
      ha: "Gwarzon Haruffa",
      ig: "Onye Nchoputa Mkpuruokwu",
      yo: "Ayanfe Alifabeeti",
    },
    description: {
      en: "Mastered letter sounds and spelling in Alphabet Island.",
      ha: "Koyi sautin haruffa da rubutu a Tsibirin Haruffa.",
      ig: "Muta uda mkpuruokwu na nsupe na Agwaetiti Mkpuruokwu.",
      yo: "Moo iro leta ati ipe lori Erekusu Alifabeeti.",
    },
    iconName: "BookOpen",
    color: "#22c55e",
  },
  {
    id: "badge-numbers",
    title: {
      en: "Number Navigator",
      ha: "Gwarzon Lissafi",
      ig: "Onye Ntuziaka Onuogugu",
      yo: "Olusegun Isiro",
    },
    description: {
      en: "Counted 1 to 20 through the Number Jungle.",
      ha: "Kirga 1 zuwa 20 a cikin Dajin Lissafi.",
      ig: "Gukoro onuogugu 1 rue 20 n'ime Ohia Onuogugu.",
      yo: "Ka 1 si 20 ninu Igbo Isiro.",
    },
    iconName: "Award",
    color: "#f59e0b",
  },
  {
    id: "badge-shapes",
    title: {
      en: "Shape Master",
      ha: "Gwarzon Siffofi",
      ig: "Okaibe Ndi Udidi",
      yo: "Ogbeni Awon Apere",
    },
    description: {
      en: "Solved 2D and 3D geometry challenges with the Shape Squad.",
      ha: "Warware tambayoyin siffofi tare da Rundunar Siffofi.",
      ig: "Gboo mkpa udidi 2D na 3D na ndi Otu Udidi.",
      yo: "Yanju awon idanwo apere pelu Egbe Apere.",
    },
    iconName: "Sparkles",
    color: "#3b82f6",
  },
  {
    id: "badge-polyglot",
    title: {
      en: "Nigerian Language Hero",
      ha: "Gwarzon Harsunan Najeriya",
      ig: "Dike Asusu Naijiria",
      yo: "Akoni Ede Naijiria",
    },
    description: {
      en: "Completed a quiz in Hausa, Igbo, or Yoruba!",
      ha: "Kammala tambayoyi a Harshen Hausa, Igbo, ko Yoruba!",
      ig: "Mezuo ajuju na Hausa, Igbo, ma obu Yoruba!",
      yo: "Pari idanwo ninu Ede Hausa, Igbo, tabi Yoruba!",
    },
    iconName: "Star",
    color: "#ec4899",
  },
];

export const DEFAULT_EPISODES: KidEpisode[] = [
  {
    id: "ep-1",
    episodeNumber: 1,
    youtubeId: {
      en: "o5HukmvQD1w",
      ha: "o5HukmvQD1w",
      ig: "o5HukmvQD1w",
      yo: "o5HukmvQD1w",
    },
    title: {
      en: "Quest for A, B, C",
      ha: "Neman Haruffan A, B, C",
      ig: "Ichota Mkpuruokwu A, B, C",
      yo: "Iwadi Alifabeeti A, B, D",
    },
    description: {
      en: "Join our heroes as they explore a magical orchard to find the first letters of the alphabet.",
      ha: "Kalli jarumanmu yayin da suke binciken gonar sihiri don nemo haruffan farko.",
      ig: "Soro ndi dike anyi mgbe ha na-enyocha ubi anwansi ichota mkpuruokwu mbu.",
      yo: "Darapo mo awon akoni wa bi won se n wa awon leta akoko ninu ogba iyanu.",
    },
    topic: {
      en: "Alphabet & Phonics",
      ha: "Haruffa da Sauti",
      ig: "Mkpuruokwu na Uda",
      yo: "Alifabeeti ati Iro Leta",
    },
    thumbnailUrl: "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=600",
    durationMinutes: 8,
    requiredBadgeId: "badge-alphabet",
    questions: [
      {
        id: "q-1-1",
        question: {
          en: "Which letter comes first in the alphabet?",
          ha: "Wane harafi ne na farko a cikin jerin haruffa?",
          ig: "Olee mkpuruokwu bu nke mbu na mkpuruokwu?",
          yo: "Leta wo lo wa ni akoko ninu alifabeeti?",
        },
        options: {
          en: ["Letter B", "Letter A", "Letter C", "Letter Z"],
          ha: ["Haraf B", "Haraf A", "Haraf C", "Haraf Z"],
          ig: ["Mkpuruokwu B", "Mkpuruokwu A", "Mkpuruokwu C", "Mkpuruokwu Z"],
          yo: ["Leta B", "Leta A", "Leta D", "Leta Y"],
        },
        correctOptionIndex: 1,
        explanation: {
          en: "The letter 'A' is the very first letter of the alphabet!",
          ha: "Harafin 'A' shi ne harafi na farko a cikin jerin haruffa!",
          ig: "Mkpuruokwu 'A' bu mkpuruokwu mbu na mkpuruokwu nile!",
          yo: "Leta 'A' ni leta akoko ninu alifabeeti!",
        },
      },
      {
        id: "q-1-2",
        question: {
          en: "What sound does the letter 'B' make?",
          ha: "Wane sauti harafin 'B' yake yi?",
          ig: "Olee uda mkpuruokwu 'B' na-eme?",
          yo: "Iro wo ni leta 'B' n se?",
        },
        options: {
          en: ["/b/ like Ball", "/s/ like Sun", "/m/ like Moon", "/t/ like Tree"],
          ha: ["/b/ kamar Biredi", "/s/ kamar Rana", "/m/ kamar Wata", "/t/ kamar Bishiya"],
          ig: ["/b/ dika Boli", "/s/ dika Anwu", "/m/ dika Onwa", "/t/ dika Osisi"],
          yo: ["/b/ bi Boli", "/s/ bi Oorun", "/m/ bi Osupa", "/t/ bi Igi"],
        },
        correctOptionIndex: 0,
        explanation: {
          en: "'B' makes the bouncy /b/ sound, like in Ball and Bird!",
          ha: "'B' yana yin sautin /b/, kamar a Biredi!",
          ig: "'B' na-eme uda /b/, dika na Boli!",
          yo: "'B' n se iro /b/, bi ninu Boli!",
        },
      },
      {
        id: "q-1-3",
        question: {
          en: "Which fruit starts with the letter 'A'?",
          ha: "Wane 'ya'yan itace ne ke farawa da harafin 'A'?",
          ig: "Olee mkpuru osisi na-ebido na mkpuruokwu 'A'?",
          yo: "Eso wo lo bere pelu leta 'A'?",
        },
        options: {
          en: ["Banana", "Apple", "Mango", "Orange"],
          ha: ["Ayaba", "Afal (Apple)", "Mangwaro", "Lemu"],
          ig: ["Unere", "Apulu (Apple)", "Mangoro", "Oroma"],
          yo: ["Ogede", "Apu (Apple)", "Mangoro", "Orombo"],
        },
        correctOptionIndex: 1,
        explanation: {
          en: "Apple starts with the letter A (A-P-P-L-E)!",
          ha: "Afal yana farawa da harafin A!",
          ig: "Apulu na-ebido na mkpuruokwu A!",
          yo: "Apu (Apple) bere pelu leta A!",
        },
      },
    ],
  },
  {
    id: "ep-2",
    episodeNumber: 2,
    youtubeId: {
      en: "dQw4w9WgXcQ",
      ha: "dQw4w9WgXcQ",
      ig: "dQw4w9WgXcQ",
      yo: "dQw4w9WgXcQ",
    },
    title: {
      en: "Number Jungle Counting",
      ha: "Kirga a Dajin Lissafi",
      ig: "Igu Onuogugu n'ime Ohia",
      yo: "Kika Awon Nomba ninu Igbo",
    },
    description: {
      en: "Trek through the lush canopy and count playful monkeys, parrots, and coconuts from 1 to 20.",
      ha: "Yi tafiya cikin daji don kirga birrai, tsuntsaye, da kwakwar man ja daga 1 zuwa 20.",
      ig: "Gaa njem n'ime ohia ma guo enwe, nnunu, na aku oyibo site na 1 rue 20.",
      yo: "Rin irin ajo ninu igbo lati ka awon obo, eye, ati agbon lati 1 si 20.",
    },
    topic: {
      en: "Numbers & Counting",
      ha: "Lissafi da Kirgawa",
      ig: "Onuogugu na Igu",
      yo: "Nomba ati Kika",
    },
    thumbnailUrl: "https://images.unsplash.com/photo-1596464716127-f2a829822301?w=600",
    durationMinutes: 10,
    requiredBadgeId: "badge-numbers",
    questions: [
      {
        id: "q-2-1",
        question: {
          en: "How many fingers do you have on two hands?",
          ha: "Yatsun hannu nawa kake da su a hannaye biyu?",
          ig: "Mkpisi aka ole ka i nwere n'aka abuo gi?",
          yo: "Ika melo lo wa ni owo re mejeeji?",
        },
        options: {
          en: ["5 Fingers", "10 Fingers", "15 Fingers", "20 Fingers"],
          ha: ["Yatsu 5", "Yatsu 10", "Yatsu 15", "Yatsu 20"],
          ig: ["Mkpisi aka 5", "Mkpisi aka 10", "Mkpisi aka 15", "Mkpisi aka 20"],
          yo: ["Ika 5", "Ika 10", "Ika 15", "Ika 20"],
        },
        correctOptionIndex: 1,
        explanation: {
          en: "You have 5 fingers on each hand, making 10 fingers in total!",
          ha: "Kuna da yatsu 5 a kowane hannu, wanda ya zama yatsu 10 gaba daya!",
          ig: "I nwere mkpisi aka 5 n'aka nke o bula, na-eme mkpisi aka 10 na ngụkọta!",
          yo: "O ni ika 5 ni owo kookan, eyi ti o je ika 10 lapapo!",
        },
      },
      {
        id: "q-2-2",
        question: {
          en: "What number comes after 7?",
          ha: "Wace lamba ce ke biye bayan 7?",
          ig: "Olee onuogugu na-abia mgbe 7 gasiri?",
          yo: "Nomba wo lo tele 7?",
        },
        options: {
          en: ["6", "8", "9", "10"],
          ha: ["6", "8", "9", "10"],
          ig: ["6", "8", "9", "10"],
          yo: ["6", "8", "9", "10"],
        },
        correctOptionIndex: 1,
        explanation: {
          en: "When counting in order: 6, 7, 8! Eight comes right after seven.",
          ha: "Idan ana kirgawa: 6, 7, 8! Takwas na bin bakwai.",
          ig: "Mgbe a na-agu: 6, 7, 8! Asato na-abia mgbe asaa gasiri.",
          yo: "Bi a se n ka: 6, 7, 8! Ejo lo tele meje.",
        },
      },
    ],
  },
  {
    id: "ep-3",
    episodeNumber: 3,
    youtubeId: {
      en: "L_LUpnjgPso",
      ha: "L_LUpnjgPso",
      ig: "L_LUpnjgPso",
      yo: "L_LUpnjgPso",
    },
    title: {
      en: "Shape Squad Heroics",
      ha: "Jarumtar Rundunar Siffofi",
      ig: "Okaibe Otu Udidi",
      yo: "Akoni Egbe Apere",
    },
    description: {
      en: "A giant circle is blocking the square city gate! Use geometry powers to solve the puzzle.",
      ha: "Wani babban da'ira ya tare kofar birni! Yi amfani da dabarun siffofi don warware matsalar.",
      ig: "Okirikiri buru ibu gbochiri onu uzo obodo! Jiri ike udidi mepee ya.",
      yo: "Obirikiti nla kan dina enu bode ilu! Lo imo apere re lati yanju idanwo naa.",
    },
    topic: {
      en: "Shapes & Geometry",
      ha: "Siffofi da Dabarunsu",
      ig: "Udidi na Nhazi",
      yo: "Apere ati Isiro Apere",
    },
    thumbnailUrl: "https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?w=600",
    durationMinutes: 9,
    requiredBadgeId: "badge-shapes",
    questions: [
      {
        id: "q-3-1",
        question: {
          en: "How many sides does a triangle have?",
          ha: "Kusurwoyi ko gefuna nawa alwatika (triangle) yake da su?",
          ig: "Akuku ole ka triangle nwere?",
          yo: "Egbé melo ni onigun-meta (triangle) ni?",
        },
        options: {
          en: ["2 Sides", "3 Sides", "4 Sides", "5 Sides"],
          ha: ["Gefuna 2", "Gefuna 3", "Gefuna 4", "Gefuna 5"],
          ig: ["Akuku 2", "Akuku 3", "Akuku 4", "Akuku 5"],
          yo: ["Egbé 2", "Egbé 3", "Egbé 4", "Egbé 5"],
        },
        correctOptionIndex: 1,
        explanation: {
          en: "A triangle always has exactly 3 sides and 3 corners!",
          ha: "Alwatika ko da yaushe yana da gefuna 3 da kusurwoyi 3!",
          ig: "Triangle na-enwe akuku 3 na nkuku 3 mgbe nile!",
          yo: "Onigun-meta maa n ni egbé meta ati igun meta!",
        },
      },
    ],
  },
];

export const DEFAULT_CHILD_PROFILES: ChildProfile[] = [
  {
    id: "child-1",
    name: "Kemi",
    ageGroup: "4-6",
    avatar: "Lion",
    preferredLanguage: "en",
    completedLessons: ["ep-1"],
    quizScores: { "ep-1": 100 },
    stars: 3,
    unlockedBadges: ["badge-alphabet"],
  },
  {
    id: "child-2",
    name: "Aminu",
    ageGroup: "7-9",
    avatar: "Rocket",
    preferredLanguage: "ha",
    completedLessons: [],
    quizScores: {},
    stars: 0,
    unlockedBadges: [],
  },
];

/**
 * Resolves localized metadata for an episode based on selected language.
 */
export function resolveEpisodeMetadata(
  episode: KidEpisode,
  language: KidLanguage = "en"
): {
  id: string;
  episodeNumber: number;
  title: string;
  description: string;
  topic: string;
  youtubeId: string;
  durationMinutes: number;
  thumbnailUrl: string;
} {
  const langKey = language in episode.title ? language : "en";
  return {
    id: episode.id,
    episodeNumber: episode.episodeNumber,
    title: episode.title[langKey] || episode.title.en,
    description: episode.description[langKey] || episode.description.en,
    topic: episode.topic[langKey] || episode.topic.en,
    youtubeId: episode.youtubeId[langKey] || episode.youtubeId.en,
    durationMinutes: episode.durationMinutes,
    thumbnailUrl: episode.thumbnailUrl,
  };
}

/**
 * Resolves localized quiz questions for an episode.
 */
export function resolveQuizQuestions(
  episode: KidEpisode,
  language: KidLanguage = "en"
): Array<{
  id: string;
  question: string;
  options: string[];
  correctOptionIndex: number;
  explanation: string;
}> {
  const langKey = SUPPORTED_LANGUAGES.some((l) => l.code === language) ? language : "en";
  return episode.questions.map((q) => ({
    id: q.id,
    question: q.question[langKey] || q.question.en,
    options: q.options[langKey] || q.options.en,
    correctOptionIndex: q.correctOptionIndex,
    explanation: q.explanation[langKey] || q.explanation.en,
  }));
}

/**
 * Calculates score percentage, star rating, and pass status for a quiz.
 */
export function calculateQuizScore(
  totalQuestions: number,
  correctAnswersCount: number
): {
  scorePercent: number;
  starsAwarded: number;
  passed: boolean;
} {
  if (!totalQuestions || totalQuestions <= 0) {
    return { scorePercent: 0, starsAwarded: 0, passed: false };
  }

  const safeCorrect = Math.max(0, Math.min(totalQuestions, correctAnswersCount));
  const scorePercent = Math.round((safeCorrect / totalQuestions) * 100);

  let starsAwarded = 0;
  if (scorePercent === 100) {
    starsAwarded = 3;
  } else if (scorePercent >= 65) {
    starsAwarded = 2;
  } else if (scorePercent >= 40) {
    starsAwarded = 1;
  }

  const passed = scorePercent >= 60;

  return { scorePercent, starsAwarded, passed };
}

/**
 * Evaluates new badges unlocked upon completing an episode quiz.
 */
export function evaluateUnlockedBadges(
  profile: ChildProfile,
  completedEpisodeId: string,
  language: KidLanguage
): string[] {
  const newBadges: string[] = [];
  const currentBadges = new Set(profile.unlockedBadges || []);

  const episode = DEFAULT_EPISODES.find((e) => e.id === completedEpisodeId);
  if (episode && episode.requiredBadgeId && !currentBadges.has(episode.requiredBadgeId)) {
    newBadges.push(episode.requiredBadgeId);
  }

  // Check Polyglot Hero badge if completed in indigenous language
  if ((language === "ha" || language === "ig" || language === "yo") && !currentBadges.has("badge-polyglot")) {
    newBadges.push("badge-polyglot");
  }

  return newBadges;
}

/**
 * Helper to construct a new child profile.
 */
export function createInitialChildProfile(
  name: string,
  ageGroup: "4-6" | "7-9" | "10-12" = "4-6",
  avatar: string = "Lion",
  preferredLanguage: KidLanguage = "en"
): ChildProfile {
  return {
    id: `child_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
    name: name.trim() || "Young Explorer",
    ageGroup,
    avatar,
    preferredLanguage,
    completedLessons: [],
    quizScores: {},
    stars: 0,
    unlockedBadges: [],
  };
}

export interface KidCourse {
  id: string;
  title: string;
  description: string;
  category: string;
  level: string;
  ageGroup: string;
  duration: string;
  price: string;
  skills: string[];
  tools: string[];
  thumbnailUrl?: string;
  isForKids: boolean;
}

export const DEFAULT_KIDS_COURSES: KidCourse[] = [
  {
    id: "kids-3d-1",
    title: "3D Animation Training for Kids",
    description: "Beginner-friendly 3D animation introducing young creators to Blender through fun hands-on projects, characters, and flying cars.",
    category: "3D Animation",
    level: "Beginner",
    ageGroup: "Ages 7–16",
    duration: "2-4 Weeks",
    price: "₦2,500",
    skills: ["3D Modeling", "Keyframe Animation", "Lighting & Colors", "Storyboarding"],
    tools: ["Blender", "EEVEE Next"],
    thumbnailUrl: "https://live.staticflickr.com/65535/54854647075_a0993fef95.jpg",
    isForKids: true,
  },
  {
    id: "kids-game-1",
    title: "Kids Game Creator with Godot",
    description: "Learn how to build 2D and 3D arcade games with easy visual scripts and fun game mechanics.",
    category: "Game Design",
    level: "Beginner",
    ageGroup: "Ages 8–16",
    duration: "4 Weeks",
    price: "Free",
    skills: ["Game Physics", "Character Controls", "Level Design", "Sound FX"],
    tools: ["Godot Engine", "Pixelorama"],
    isForKids: true,
  },
  {
    id: "kids-digital-art-1",
    title: "Digital Character Art & Storytelling",
    description: "Draw expressive characters, design comics, and turn African folklore into digital storybooks.",
    category: "Digital Arts",
    level: "Beginner",
    ageGroup: "Ages 7–14",
    duration: "2 Weeks",
    price: "Free",
    skills: ["Digital Sketching", "Color Harmony", "Character Turnarounds"],
    tools: ["Krita", "Inkscape"],
    isForKids: true,
  },
];

export function normalizeKidCourse(raw: any): KidCourse {
  const koboPrice = Number(raw.price_in_kobo || raw.price || 0);
  const nairaPrice = koboPrice >= 1000 ? Math.round(koboPrice / 100) : koboPrice;
  const formattedPrice = nairaPrice === 0 ? "Free" : `₦${nairaPrice.toLocaleString()}`;

  let tools: string[] = [];
  if (Array.isArray(raw.software)) {
    tools = raw.software.map((s: any) => (typeof s === "string" ? s : s.name || String(s)));
  } else if (Array.isArray(raw.tools)) {
    tools = raw.tools.map((t: any) => (typeof t === "string" ? t : t.name || String(t)));
  }
  if (tools.length === 0) {
    tools = ["Blender", "Krita"];
  }

  let skills: string[] = [];
  if (Array.isArray(raw.tags)) {
    skills = raw.tags.map((t: any) => (typeof t === "string" ? t : t.tag_name || String(t)));
  }
  if (skills.length === 0) {
    skills = ["Creative Thinking", "Digital Design"];
  }

  return {
    id: String(raw.id || raw.course_id || "kid-course"),
    title: String(raw.title || "Kids Learning Adventure"),
    description: String(raw.description || "Exciting digital training designed for young creators."),
    category: String(raw.category || "Creative Arts"),
    level: String(raw.level || "Beginner"),
    ageGroup: "Ages 7–16",
    duration: String(raw.duration || "2-4 Weeks"),
    price: formattedPrice,
    skills,
    tools,
    thumbnailUrl: raw.thumbnailUrl || raw.thumbnail_url,
    isForKids: true,
  };
}
