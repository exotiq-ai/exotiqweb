const ALLOWED_ORIGINS = new Set([
  'https://exotiq.ai',
  'https://www.exotiq.ai',
  'http://localhost:4321',
  'http://localhost:5173',
]);

export function getCorsHeaders(origin: string | null): Record<string, string> {
  const isAllowed =
    origin &&
    (ALLOWED_ORIGINS.has(origin) || /^https:\/\/[a-z0-9-]+--[a-z0-9-]+\.netlify\.app$/.test(origin));

  return {
    'Access-Control-Allow-Origin': isAllowed ? origin : 'https://exotiq.ai',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    Vary: 'Origin',
  };
}

// Backwards-compatible default for existing function imports
export const corsHeaders = {
  'Access-Control-Allow-Origin': 'https://exotiq.ai',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
