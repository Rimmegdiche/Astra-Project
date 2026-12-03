import { NextRequest, NextResponse } from "next/server";
import { serverSupabase } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const tokenHash = request.nextUrl.searchParams.get("token_hash");
  const type = request.nextUrl.searchParams.get("type");
  const next = request.nextUrl.searchParams.get("next") === "/reset-password" ? "/reset-password" : "/account";
  const supabase = await serverSupabase(true);
  if (supabase && tokenHash && (type === "email" || type === "signup" || type === "recovery")) {
    const result = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
    if (!result.error) return NextResponse.redirect(new URL(type === "recovery" ? "/reset-password" : "/account", request.url));
  }
  if (code && supabase) {
    const result = await supabase.auth.exchangeCodeForSession(code);
    if (!result.error) return NextResponse.redirect(new URL(next, request.url));
  }
  return NextResponse.redirect(new URL("/login?callback=failed", request.url));
}
