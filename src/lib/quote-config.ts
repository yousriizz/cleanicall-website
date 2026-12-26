import 'server-only';

export function quoteConfig() {
  const {
    QUOTE_MODE, QUOTE_ORIGIN, QUOTE_SECRET, QUOTE_REDIS_URL, QUOTE_REDIS_TOKEN,
    QUOTE_CLIENT_IP_HEADER, RESEND_API_KEY, QUOTE_FROM,
  } = process.env;

  if (QUOTE_MODE === 'test') return { mode: 'test' } as const;
  if (QUOTE_MODE !== 'resend' || !QUOTE_ORIGIN || (QUOTE_SECRET?.length ?? 0) < 32 ||
      !QUOTE_REDIS_URL || !QUOTE_REDIS_TOKEN?.trim() || !QUOTE_CLIENT_IP_HEADER ||
      !/^[a-z0-9-]+$/i.test(QUOTE_CLIENT_IP_HEADER) || !RESEND_API_KEY?.trim() || !QUOTE_FROM?.trim()) return null;

  try {
    const site = new URL(QUOTE_ORIGIN);
    const redis = new URL(QUOTE_REDIS_URL);
    if (site.protocol !== 'https:' || site.pathname !== '/' || site.search || site.hash || site.username || site.password ||
        redis.protocol !== 'https:' || redis.username || redis.password || redis.hash) return null;
    return {
      mode: 'resend',
      origin: site.origin,
      redisUrl: redis.href,
      redisToken: QUOTE_REDIS_TOKEN,
      ipHeader: QUOTE_CLIENT_IP_HEADER,
      resendKey: RESEND_API_KEY,
      from: QUOTE_FROM,
    } as const;
  } catch {
    return null;
  }
}
