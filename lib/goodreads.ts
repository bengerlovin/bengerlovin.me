const GOODREADS_USER_ID = process.env.GOODREADS_USER_ID;

// The profile's shelf list renders e.g. `href="/review/list/123?shelf=to-read"> to-read&lrm; (361)</a>`
const TO_READ_COUNT_PATTERN = /shelf=to-read"[^>]*>\s*to-read(?:&lrm;|‎)?\s*\(([\d,]+)\)/;

export type GoodreadsStats = {
  /** Books on the "to-read" (Want to Read) shelf, or null if it couldn't be fetched. */
  toReadCount: number | null;
  /** Public profile. The shelf list itself requires a Goodreads login for visitors. */
  profileUrl: string;
};

/**
 * Reads the to-read shelf count from the public Goodreads profile page.
 * (Goodreads removed the public RSS feeds, and has no API.) Returns null for the
 * count on any failure so the page can hide the stat rather than show a made-up number.
 */
export default async function getGoodreadsStats(): Promise<GoodreadsStats> {
  if (!GOODREADS_USER_ID) {
    return { toReadCount: null, profileUrl: 'https://www.goodreads.com/' };
  }

  const profileUrl = `https://www.goodreads.com/user/show/${GOODREADS_USER_ID}`;

  try {
    const response = await fetch(profileUrl);
    if (!response.ok) {
      console.error(`[goodreads] profile returned ${response.status}`);
      return { toReadCount: null, profileUrl };
    }

    const html = await response.text();
    const match = html.match(TO_READ_COUNT_PATTERN);
    if (!match) {
      console.error('[goodreads] to-read count not found on profile page (markup changed?)');
      return { toReadCount: null, profileUrl };
    }

    return { toReadCount: parseInt(match[1].replace(/,/g, ''), 10), profileUrl };
  } catch (error) {
    console.error('[goodreads] failed to fetch profile', error);
    return { toReadCount: null, profileUrl };
  }
}
