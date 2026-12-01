export type ClaudeStats = {
  /** null when no real source is configured; the page then shows copy without a number. */
  promptCount: number | null;
  source: 'anthropic-admin' | 'stats-url' | 'none';
};

/**
 * Fetches recent Claude usage from either a JSON stats endpoint (e.g. a synced GitHub Gist)
 * or the Anthropic Organization Usage API, falling back to a default placeholder count.
 */
export default async function getClaudeStats(): Promise<ClaudeStats> {
  const statsUrl = process.env.CLAUDE_STATS_URL;
  if (statsUrl) {
    try {
      const res = await fetch(statsUrl);
      if (res.ok) {
        const data = await res.json();
        if (typeof data?.promptCount === 'number') {
          return { promptCount: data.promptCount, source: 'stats-url' };
        }
      }
    } catch {
      // Fall through to next source
    }
  }

  const adminKey = process.env.ANTHROPIC_ADMIN_API_KEY;
  if (adminKey) {
    try {
      const now = new Date();
      const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      const params = new URLSearchParams({
        starting_at: thirtyDaysAgo.toISOString(),
        ending_at: now.toISOString(),
        bucket_width: '1d',
      });

      const res = await fetch(
        `https://api.anthropic.com/v1/organizations/usage_report/messages?${params.toString()}`,
        {
          headers: {
            'x-api-key': adminKey,
            'anthropic-version': '2023-06-01',
          },
        }
      );

      if (res.ok) {
        const payload = await res.json();
        const buckets = Array.isArray(payload?.data) ? payload.data : [];
        let totalTokens = 0;

        for (const bucket of buckets) {
          const results = Array.isArray(bucket?.results) ? bucket.results : [];
          for (const entry of results) {
            totalTokens +=
              (entry.uncached_input_tokens ?? 0) +
              (entry.cache_read_input_tokens ?? 0) +
              (entry.output_tokens ?? 0);
          }
        }

        if (totalTokens > 0) {
          // Convert total tokens into an approximate conversation-turn count if request count isn't provided
          return {
            promptCount: Math.max(1, Math.round(totalTokens / 1500)),
            source: 'anthropic-admin',
          };
        }
      }
    } catch {
      // Fall through to fallback
    }
  }

  return { promptCount: null, source: 'none' };
}
