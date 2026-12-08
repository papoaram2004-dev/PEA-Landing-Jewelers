import { rewrite, next } from '@vercel/edge';

// 50/50 split on the root URL only.
//   a = the current long page (/index.html)
//   b = the short page (/apply/index.html)
// The choice is sticky for 30 days so a returning visitor sees the same page.
// /apply stays directly reachable for QA.

export const config = { matcher: '/' };

export default function middleware(req) {
  const url = new URL(req.url);
  const cookie = req.headers.get('cookie') || '';
  const seen = cookie.match(/(?:^|;\s*)lp_v=(a|b)/);
  const v = seen ? seen[1] : (Math.random() < 0.5 ? 'a' : 'b');

  const res = v === 'b'
    ? rewrite(new URL('/apply/' + url.search, url))
    : next();

  if (!seen) {
    res.headers.append(
      'set-cookie',
      `lp_v=${v}; Path=/; Max-Age=2592000; Domain=.peamarketing.com; SameSite=Lax; Secure`
    );
  }
  return res;
}
