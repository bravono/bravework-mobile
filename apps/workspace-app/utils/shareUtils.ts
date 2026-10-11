export interface MobileSharePayload {
  title: string;
  message: string;
  url: string;
}

export type NativeShareExecutor = (options: {
  title?: string;
  message: string;
  url?: string;
}) => Promise<{ action: string; activityType?: string | null }>;

export const SHARED_ACTION = "sharedAction";
export const DISMISSED_ACTION = "dismissedAction";

let registeredShareExecutor: NativeShareExecutor | null = null;

/**
 * Registers the native share executor (e.g. Share.share from react-native).
 * Configured in application screens or setup to decouple tests from react-native Flow syntax.
 */
export function setNativeShareHandler(handler: NativeShareExecutor | null): void {
  registeredShareExecutor = handler;
}

/**
 * Returns currently registered share handler.
 */
export function getNativeShareHandler(): NativeShareExecutor | null {
  return registeredShareExecutor;
}

/**
 * Constructs the mobile share payload for a single course.
 */
export function getCourseSharePayload(course: {
  id: string | number;
  title: string;
  description?: string;
  category?: string;
}): MobileSharePayload {
  const cleanId = String(course.id).replace(/^course-/, "");
  const url = `https://braveworkstudio.com/academy/courses/${cleanId}`;
  const snippet = course.description
    ? course.description.length > 140
      ? `${course.description.slice(0, 137)}...`
      : course.description
    : `Explore ${course.title} at Bravework Studio Academy.`;

  const message = `${course.title} | Bravework Studio Academy\n\n${snippet}\n\n${url}`;

  return {
    title: `${course.title} | Bravework Studio Academy`,
    message,
    url,
  };
}

/**
 * Constructs the mobile share payload for a course bundle.
 */
export function getBundleSharePayload(bundle: {
  id: string | number;
  courseId?: string | number;
  title: string;
  description?: string;
  coursesIncluded?: string[];
}): MobileSharePayload {
  const rawId = bundle.courseId || bundle.id;
  const cleanId = String(rawId).replace(/^bundle-/, "");
  const url = `https://braveworkstudio.com/academy/bundles/${cleanId}`;

  const countLabel =
    bundle.coursesIncluded && bundle.coursesIncluded.length > 0
      ? ` (${bundle.coursesIncluded.length} Courses Included)`
      : "";

  const snippet = bundle.description
    ? bundle.description.length > 140
      ? `${bundle.description.slice(0, 137)}...`
      : bundle.description
    : `Master the complete ${bundle.title} path with bundled discounts at Bravework Studio Academy.`;

  const message = `${bundle.title} Power Bundle${countLabel} | Bravework Studio Academy\n\n${snippet}\n\n${url}`;

  return {
    title: `${bundle.title} Power Bundle${countLabel} | Bravework Studio Academy`,
    message,
    url,
  };
}

/**
 * Invokes native mobile share sheet for a single course.
 */
export async function shareCourse(
  course: {
    id: string | number;
    title: string;
    description?: string;
    category?: string;
  },
  customShareFn?: NativeShareExecutor
): Promise<boolean> {
  try {
    const payload = getCourseSharePayload(course);
    const executor = customShareFn || registeredShareExecutor;
    if (!executor) {
      console.warn("[shareCourse] No native share executor registered.");
      return false;
    }
    const result = await executor({
      title: payload.title,
      message: payload.message,
      url: payload.url,
    });
    return result?.action === SHARED_ACTION;
  } catch (error) {
    console.warn("[shareCourse] Share dismissed or error:", error);
    return false;
  }
}

/**
 * Invokes native mobile share sheet for a course bundle.
 */
export async function shareBundle(
  bundle: {
    id: string | number;
    courseId?: string | number;
    title: string;
    description?: string;
    coursesIncluded?: string[];
  },
  customShareFn?: NativeShareExecutor
): Promise<boolean> {
  try {
    const payload = getBundleSharePayload(bundle);
    const executor = customShareFn || registeredShareExecutor;
    if (!executor) {
      console.warn("[shareBundle] No native share executor registered.");
      return false;
    }
    const result = await executor({
      title: payload.title,
      message: payload.message,
      url: payload.url,
    });
    return result?.action === SHARED_ACTION;
  } catch (error) {
    console.warn("[shareBundle] Share dismissed or error:", error);
    return false;
  }
}

/**
 * Utility function to paginate any item collection.
 */
export function paginateItems<T>(
  items: T[],
  page: number,
  perPage: number
): {
  paginatedItems: T[];
  totalPages: number;
  currentPage: number;
} {
  const safePerPage = Math.max(1, perPage);
  const totalPages = Math.ceil(items.length / safePerPage);
  const safePage = Math.max(1, Math.min(page, Math.max(1, totalPages)));

  const startIndex = (safePage - 1) * safePerPage;
  const paginatedItems = items.slice(startIndex, startIndex + safePerPage);

  return {
    paginatedItems,
    totalPages,
    currentPage: safePage,
  };
}
