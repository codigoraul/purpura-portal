import { NextRequest, NextResponse } from "next/server";

// El middleware solo deja pasar todo — la protección de rutas
// se maneja client-side en cada página con useAuth()
export function middleware(request: NextRequest) {
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|public).*)"],
};
