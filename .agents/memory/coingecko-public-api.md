---
    name: CoinGecko public API quirks
    description: Rate limiting and CORS behavior when calling CoinGecko's free API directly from the browser (no backend).
    ---

    CoinGecko's free-tier REST API is public/keyless and CORS-open (`access-control-allow-origin: *`), so calling it directly from a frontend (axios in the browser) works with no backend proxy needed.

    **Rate limit responses can look like CORS errors, not 429s.** When the free-tier rate limit is hit, CoinGecko's 429 response sometimes omits CORS headers, so the browser reports "blocked by CORS policy" / a network error instead of a readable 429 status. Any retry-on-429 logic must also retry on the generic no-response/network-error case, or it will never catch this and requests will appear to fail with CORS errors under load.

    **Why:** confirmed by curl during a crypto-dashboard build — same-origin CORS headers were present on a 200 response but absent once the anonymous rate limit was exhausted (curl itself got bare 429s with no body).

    **How to apply:** for any frontend-only app hitting CoinGecko directly, wrap calls in an axios instance with a response interceptor that retries with exponential backoff when `status === 429` OR `!error.response` (no response object). Keep query staleTime generous (60s+) and avoid firing many parallel CoinGecko calls on mount.
    