/**
 * Backend data contracts for the mobile apps.
 *
 * Every screen in both apps reads its content from these endpoints. The
 * helpers below only *normalize* what the API returns — they never invent
 * catalogue content, so an empty database shows an empty screen instead of a
 * hardcoded demo list.
 */

/** A row the API did not give us a value for. */
export const MISSING = "—";

const asArray = <T>(value: unknown): T[] => (Array.isArray(value) ? (value as T[]) : []);

const pick = <T>(...values: (T | undefined | null)[]): T | undefined => {
  for (const value of values) {
    if (value !== undefined && value !== null && value !== "") return value;
  }
  return undefined;
};

// ---------------------------------------------------------------------------
// Academy
// ---------------------------------------------------------------------------

export interface AlumniProjectRow {
  id: string;
  studentName: string;
  projectTitle: string;
  courseName: string;
  year: string;
  description: string;
  tools: string[];
  achievement: string;
  mediaUrl?: string;
  linkUrl?: string;
}

/** Normalizes one `/api/academy/alumni` row (featured student work). */
export function normalizeAlumniProject(raw: any): AlumniProjectRow {
  const tools = asArray<any>(raw?.tools ?? raw?.software ?? raw?.tags)
    .map((t) => (typeof t === "string" ? t : t?.name ?? t?.tag_name ?? ""))
    .map((t) => String(t).trim())
    .filter(Boolean);

  return {
    id: String(pick(raw?.id, raw?.project_id, raw?.slug) ?? "alumni"),
    studentName: String(pick(raw?.studentName, raw?.student_name, raw?.author, raw?.name) ?? MISSING),
    projectTitle: String(pick(raw?.projectTitle, raw?.project_title, raw?.title) ?? MISSING),
    courseName: String(pick(raw?.courseName, raw?.course_name, raw?.course) ?? ""),
    year: String(pick(raw?.year, raw?.graduationYear, raw?.graduation_year) ?? ""),
    description: String(pick(raw?.description, raw?.summary) ?? ""),
    tools,
    achievement: String(pick(raw?.achievement, raw?.outcome, raw?.result) ?? ""),
    mediaUrl: pick<string>(raw?.mediaUrl, raw?.media_url, raw?.imageUrl, raw?.image_url, raw?.thumbnail_url),
    linkUrl: pick<string>(raw?.linkUrl, raw?.link_url, raw?.url),
  };
}

// ---------------------------------------------------------------------------
// Studio featured work
// ---------------------------------------------------------------------------

export interface StudioWorkRow {
  id: string;
  title: string;
  category: string;
  client: string;
  year: string;
  description: string;
  tools: string[];
  mediaUrl?: string;
  linkUrl?: string;
}

/** Normalizes one `/api/studio/portfolio` row (featured studio work). */
export function normalizeStudioWork(raw: any): StudioWorkRow {
  const tools = asArray<any>(raw?.tools ?? raw?.software ?? raw?.tags)
    .map((t) => (typeof t === "string" ? t : t?.name ?? t?.tag_name ?? ""))
    .map((t) => String(t).trim())
    .filter(Boolean);

  return {
    id: String(pick(raw?.id, raw?.project_id, raw?.slug) ?? "work"),
    title: String(pick(raw?.title, raw?.projectTitle, raw?.project_title) ?? MISSING),
    category: String(pick(raw?.category, raw?.service, raw?.serviceName, raw?.service_name) ?? ""),
    client: String(pick(raw?.client, raw?.clientName, raw?.client_name) ?? ""),
    year: String(pick(raw?.year, raw?.completedYear, raw?.completed_year) ?? ""),
    description: String(pick(raw?.description, raw?.summary) ?? ""),
    tools,
    mediaUrl: pick<string>(raw?.mediaUrl, raw?.media_url, raw?.imageUrl, raw?.image_url, raw?.thumbnail_url),
    linkUrl: pick<string>(raw?.linkUrl, raw?.link_url, raw?.liveUrl, raw?.live_url, raw?.url),
  };
}

// ---------------------------------------------------------------------------
// Kids community showcase
// ---------------------------------------------------------------------------

export interface KidsProjectRow {
  id: string;
  title: string;
  creator: string;
  category: string;
  description: string;
  mediaUrl?: string;
  linkUrl?: string;
}

/** Normalizes one `/api/kids/projects` row (community showcase). */
export function normalizeKidsProject(raw: any): KidsProjectRow {
  const creatorName = pick<string>(raw?.creator, raw?.creatorName, raw?.creator_name, raw?.childName, raw?.child_name);
  const creatorAge = pick<string | number>(raw?.creatorAge, raw?.creator_age, raw?.age);

  return {
    id: String(pick(raw?.id, raw?.project_id, raw?.slug) ?? "project"),
    title: String(pick(raw?.title, raw?.projectTitle, raw?.project_title) ?? MISSING),
    creator: creatorName
      ? creatorAge
        ? `${creatorName} (Age ${creatorAge})`
        : String(creatorName)
      : MISSING,
    category: String(pick(raw?.category, raw?.topic) ?? ""),
    description: String(pick(raw?.description, raw?.summary) ?? ""),
    mediaUrl: pick<string>(raw?.mediaUrl, raw?.media_url, raw?.imageUrl, raw?.image_url, raw?.thumbnail_url),
    linkUrl: pick<string>(raw?.linkUrl, raw?.link_url, raw?.url),
  };
}

// ---------------------------------------------------------------------------
// Kids child profiles
// ---------------------------------------------------------------------------

export interface ChildProfileRow {
  id: string;
  name: string;
  ageGroup: "4-6" | "7-9" | "10-12";
  avatar: string;
  preferredLanguage: "en" | "ha" | "ig" | "yo";
  completedLessons: string[];
  quizScores: Record<string, number>;
  stars: number;
  unlockedBadges: string[];
}

const AGE_GROUPS: ChildProfileRow["ageGroup"][] = ["4-6", "7-9", "10-12"];
const LANGUAGES: ChildProfileRow["preferredLanguage"][] = ["en", "ha", "ig", "yo"];

/** Normalizes one `/api/user/kids/profiles` row. */
export function normalizeChildProfile(raw: any): ChildProfileRow {
  const ageGroup = String(pick(raw?.ageGroup, raw?.age_group, raw?.age_bracket) ?? "");
  const language = String(pick(raw?.preferredLanguage, raw?.preferred_language) ?? "en").toLowerCase();

  return {
    id: String(pick(raw?.id, raw?.profile_id) ?? "profile"),
    name: String(pick(raw?.name, raw?.displayName, raw?.display_name, raw?.nickname) ?? "Explorer"),
    ageGroup: (AGE_GROUPS as string[]).includes(ageGroup) ? (ageGroup as ChildProfileRow["ageGroup"]) : "4-6",
    avatar: String(pick(raw?.avatar, raw?.avatarName, raw?.avatar_name) ?? "Lion"),
    preferredLanguage: (LANGUAGES as string[]).includes(language)
      ? (language as ChildProfileRow["preferredLanguage"])
      : "en",
    completedLessons: asArray<string>(raw?.completedLessons ?? raw?.completed_lessons).map(String),
    quizScores:
      raw?.quizScores && typeof raw.quizScores === "object" ? (raw.quizScores as Record<string, number>) : {},
    stars: Number(pick(raw?.stars, raw?.starCount, raw?.star_count) ?? 0) || 0,
    unlockedBadges: asArray<string>(raw?.unlockedBadges ?? raw?.unlocked_badges).map(String),
  };
}

// ---------------------------------------------------------------------------
// Hub (Wi-Fi passes & refreshments)
// ---------------------------------------------------------------------------

export interface HubWifiPassRow {
  id: string;
  name: string;
  description: string;
  durationMinutes: number;
  priceKobo: number;
  badge: string;
  isAvailable: boolean;
}

/** Normalizes one `/api/hub/wifi-passes` row (standalone Starlink pass). */
export function normalizeWifiPass(raw: any): HubWifiPassRow {
  const duration = Number(
    pick(raw?.durationMinutes, raw?.duration_minutes, raw?.duration, raw?.hours ? Number(raw.hours) * 60 : undefined) ?? 0
  );

  return {
    id: String(pick(raw?.id, raw?.pass_id, raw?.passId) ?? "pass"),
    name: String(pick(raw?.name, raw?.title) ?? MISSING),
    description: String(pick(raw?.description, raw?.summary) ?? ""),
    durationMinutes: Number.isFinite(duration) ? duration : 0,
    priceKobo: Number(pick(raw?.priceKobo, raw?.price_kobo, raw?.price) ?? 0) || 0,
    badge: String(pick(raw?.badge, raw?.tag, raw?.label) ?? ""),
    isAvailable: raw?.isAvailable ?? raw?.is_available ?? true,
  };
}

// ---------------------------------------------------------------------------
// YouTube
// ---------------------------------------------------------------------------

/** Extracts an 11-character YouTube video id from any YouTube URL form. */
export function extractYoutubeId(input?: string | null): string | null {
  if (!input) return null;
  const value = String(input).trim();
  if (/^[A-Za-z0-9_-]{11}$/.test(value)) return value;

  const patterns = [
    /(?:youtube\.com\/watch\?(?:.*&)?v=)([A-Za-z0-9_-]{11})/,
    /(?:youtu\.be\/)([A-Za-z0-9_-]{11})/,
    /(?:youtube\.com\/embed\/)([A-Za-z0-9_-]{11})/,
    /(?:youtube\.com\/shorts\/)([A-Za-z0-9_-]{11})/,
    /(?:youtube\.com\/live\/)([A-Za-z0-9_-]{11})/,
  ];
  for (const pattern of patterns) {
    const match = value.match(pattern);
    if (match) return match[1];
  }
  return null;
}

/**
 * In-app YouTube embed URL (the IFrame player).
 * `origin` must be the page origin the player is hosted on; YouTube rejects
 * requests that send an invalid origin, so callers pass one explicitly.
 */
export function getYoutubeEmbedUrl(videoId: string, origin: string): string {
  const params = new URLSearchParams({
    playsinline: "1",
    rel: "0",
    modestbranding: "1",
    origin,
  });
  return `https://www.youtube-nocookie.com/embed/${videoId}?${params.toString()}`;
}

/** Fallback link, used only when the device cannot render an embed. */
export function getYoutubeWatchUrl(videoId: string): string {
  return `https://www.youtube.com/watch?v=${videoId}`;
}
