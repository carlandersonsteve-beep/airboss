import { createHash, timingSafeEqual } from 'node:crypto';

const digest = (value) => createHash('sha256').update(value).digest();

export function createStagingGate(environment = process.env) {
  const steve = environment.STAGING_STEVE_PASSWORD ?? '';
  const lindsey = environment.STAGING_LINDSEY_PASSWORD ?? '';
  if (environment.NODE_ENV !== 'production' && !environment.RENDER && !steve && !lindsey) return null;

  if ([steve, lindsey].some((password) => !/^[\x21-\x7e]{24,128}$/.test(password)) || steve === lindsey) {
    throw new Error('Staging requires two distinct access passwords of at least 24 printable ASCII characters');
  }

  const expected = [digest('steve:' + steve), digest('lindsey:' + lindsey)];
  return function authorize(authorization) {
    const match = /^Basic ([A-Za-z0-9+/]+={0,2})$/i.exec(authorization ?? '');
    if (!match || match[1].length > 256) return false;
    const candidate = digest(Buffer.from(match[1], 'base64'));
    const steveMatches = timingSafeEqual(candidate, expected[0]);
    const lindseyMatches = timingSafeEqual(candidate, expected[1]);
    return steveMatches || lindseyMatches;
  };
}
