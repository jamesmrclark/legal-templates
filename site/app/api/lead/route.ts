import { NextRequest, NextResponse } from "next/server";
import { getSupabaseClient } from "@/lib/supabase";
import { syncLeadToHubSpot } from "@/lib/hubspot";
import { leadSchema } from "@/lib/validation";
import { getTemplateBySlug } from "@/lib/catalog";
import { UNLOCK_COOKIE, unlockCookieOptions } from "@/lib/unlock";

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = leadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please enter a valid email address." },
      { status: 400 }
    );
  }

  const { email, name, company, templateSlug, hp_notes: honeypot } = parsed.data;

  if (!getTemplateBySlug(templateSlug)) {
    return NextResponse.json({ error: "Unknown template." }, { status: 404 });
  }

  if (honeypot) {
    // Bot filled in the decoy field. Pretend success (bots don't retry a
    // "failure") without recording a lead or showing the visitor an error.
    const res = NextResponse.json({ ok: true });
    res.cookies.set(UNLOCK_COOKIE, "1", unlockCookieOptions);
    return res;
  }

  const supabase = getSupabaseClient();
  const { error } = await supabase.from("leads").insert({
    email,
    name: name || null,
    company: company || null,
    template_slug: templateSlug,
    source: "leadwall",
    user_agent: req.headers.get("user-agent")?.slice(0, 500) ?? null,
  });

  if (error) {
    console.error("Failed to save lead", error);
    return NextResponse.json(
      { error: "Something went wrong saving your details. Please try again." },
      { status: 500 }
    );
  }

  // Best-effort — never blocks the response or the unlock.
  await syncLeadToHubSpot({ email, name, company, templateSlug });

  const res = NextResponse.json({ ok: true });
  res.cookies.set(UNLOCK_COOKIE, "1", unlockCookieOptions);
  return res;
}
