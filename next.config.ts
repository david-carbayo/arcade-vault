import type { NextConfig } from 'next';

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-DNS-Prefetch-Control', value: 'off' },
];

// Old Spanish placeholder URLs (/juegos/<id>/jugar) from the original mock-up.
// Placeholders with a real equivalent point at that game; the rest fall back to /games.
const legacyGameIds: Record<string, string> = {
  'bloque-buster': 'arkanoid',
  caida: 'tetris',
  serpentina: 'snake',
  rocas: 'asteroids',
  ranaria: 'frogger',
};

const legacyRedirects = [
  ...Object.entries(legacyGameIds).flatMap(([oldId, newId]) => [
    {
      source: `/juegos/${oldId}/jugar`,
      destination: `/games/${newId}/play`,
      permanent: true,
    },
    {
      source: `/juegos/${oldId}`,
      destination: `/games/${newId}`,
      permanent: true,
    },
  ]),
  { source: '/juegos/:path*', destination: '/games', permanent: true },
];

const nextConfig: NextConfig = {
  // LAN addresses allowed to load the dev server (HMR websocket included).
  allowedDevOrigins: ['192.168.50.34', '192.168.0.151'],
  headers: async () => [{ source: '/(.*)', headers: securityHeaders }],
  redirects: async () => legacyRedirects,
};

export default nextConfig;
