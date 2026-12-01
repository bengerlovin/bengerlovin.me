const client_id = process.env.SPOTIFY_CLIENT_ID;
const client_secret = process.env.SPOTIFY_CLIENT_SECRET;
const refresh_token = process.env.SPOTIFY_REFRESH_TOKEN;

const TOKEN_ENDPOINT = `https://accounts.spotify.com/api/token`;
const RECENTLY_PLAYED_ENDPOINT = `https://api.spotify.com/v1/me/player/recently-played`;

// Spotify only exposes the last 50 plays, so a couple of pages is plenty.
const MAX_PAGES = 5;

export type SpotifyStats = {
  minutes: number;
  /** true when the number is an estimate rather than real Spotify data. */
  isEstimate: boolean;
};

/**
 * Stand-in for when Spotify isn't configured or fails: ~1–2 hours a day over 30 days.
 * Seeded by the date so it drifts day to day but stays stable within a day.
 */
function estimateMonthlyMinutes(): SpotifyStats {
  const day = Math.floor(Date.now() / (24 * 60 * 60 * 1000));
  const seeded = Math.abs(Math.sin(day) * 10000) % 1; // 0–1, deterministic per day
  const minutesPerDay = 60 + seeded * 60; // 60–120
  return { minutes: Math.round((minutesPerDay * 30) / 10) * 10, isEstimate: true };
}

type SpotifyPlayItem = {
  track: {
    duration_ms: number;
  };
};

async function getAccessToken(token: string): Promise<string | null> {
  const basic = Buffer.from(`${client_id}:${client_secret}`).toString('base64');
  const response = await fetch(TOKEN_ENDPOINT, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${basic}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: token,
    }),
  });

  const data = await response.json();
  if (!response.ok || !data?.access_token) {
    console.error('[spotify] token refresh failed', response.status, data?.error);
    return null;
  }
  return data.access_token;
}

/**
 * Total minutes across recently played tracks (Spotify caps this at the last 50 plays).
 * Falls back to a monthly estimate on any failure.
 */
export default async function getSpotifyPlayHistory(): Promise<SpotifyStats> {
  if (!client_id || !client_secret || !refresh_token) {
    return estimateMonthlyMinutes();
  }

  try {
    const access_token = await getAccessToken(refresh_token);
    if (!access_token) {
      return estimateMonthlyMinutes();
    }

    const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
    const urlParams = new URLSearchParams({ after: `${thirtyDaysAgo}`, limit: '50' });
    let nextURL: string | null = `${RECENTLY_PLAYED_ENDPOINT}?${urlParams}`;
    let trackItems: SpotifyPlayItem[] = [];

    for (let page = 0; nextURL && page < MAX_PAGES; page++) {
      const results = await fetch(nextURL, {
        headers: { Authorization: `Bearer ${access_token}` },
      });
      const parsed = await results.json();

      if (!results.ok) {
        console.error('[spotify] recently-played failed', results.status, parsed?.error);
        return estimateMonthlyMinutes();
      }

      trackItems = [...trackItems, ...(parsed.items ?? [])];
      nextURL = parsed.next ?? null;
    }

    const totalMs = trackItems.reduce((sum, item) => sum + (item.track?.duration_ms ?? 0), 0);
    return { minutes: Math.round(totalMs / 1000 / 60), isEstimate: false };
  } catch (error) {
    console.error('[spotify] failed to fetch play history', error);
    return estimateMonthlyMinutes();
  }
}
