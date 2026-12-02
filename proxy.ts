import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function proxy(request: NextRequest) {
  // Supabase names the cookie after the project ref (sb-<ref>-auth-token,
  // possibly split into .0/.1 chunks), so match any project.
  const hasSession = request.cookies
    .getAll()
    .some(({ name }) => /^sb-[a-z0-9]+-auth-token(\.\d+)?$/.test(name));

  if (hasSession) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: '/auth',
};
