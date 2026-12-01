const GOODREADS_USER_ID = process.env.GOODREADS_USER_ID;

export type GoodreadsStats = {
  booksLastYear: number;
  profileUrl: string;
};

/**
 * Fetches books finished in the past 365 days from a public Goodreads `read` shelf RSS feed.
 */
export default async function getGoodreadsStats(): Promise<GoodreadsStats> {
  const defaultProfileUrl = GOODREADS_USER_ID
    ? `https://www.goodreads.com/user/show/${GOODREADS_USER_ID}`
    : 'https://www.goodreads.com/';

  if (!GOODREADS_USER_ID) {
    return { booksLastYear: 12, profileUrl: defaultProfileUrl };
  }

  try {
    const feedUrl = `https://www.goodreads.com/review/list_rss/${GOODREADS_USER_ID}?shelf=read`;
    const response = await fetch(feedUrl);
    if (!response.ok) {
      return { booksLastYear: 12, profileUrl: defaultProfileUrl };
    }

    const xml = await response.text();
    const oneYearAgo = Date.now() - 365 * 24 * 60 * 60 * 1000;
    const readAtMatches = xml.match(/<user_read_at>(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?<\/user_read_at>/g) ?? [];

    let count = 0;
    for (const tag of readAtMatches) {
      const dateStr = tag
        .replace(/<\/?user_read_at>/g, '')
        .replace(/<!\[CDATA\[|\]\]>/g, '')
        .trim();

      if (!dateStr) continue;
      const parsed = Date.parse(dateStr);
      if (!Number.isNaN(parsed) && parsed >= oneYearAgo) {
        count += 1;
      }
    }

    return {
      booksLastYear: count,
      profileUrl: defaultProfileUrl,
    };
  } catch {
    return { booksLastYear: 12, profileUrl: defaultProfileUrl };
  }
}
