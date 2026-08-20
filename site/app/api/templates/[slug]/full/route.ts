import { NextRequest, NextResponse } from "next/server";
import { getTemplateBySlug, getTemplateMarkdown } from "@/lib/catalog";
import { isUnlocked } from "@/lib/unlock";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  if (!(await isUnlocked())) {
    return NextResponse.json({ error: "locked" }, { status: 401 });
  }

  const { slug } = await params;
  const template = getTemplateBySlug(slug);
  if (!template) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }

  const markdown = getTemplateMarkdown(slug);
  return NextResponse.json({ markdown, title: template.title });
}
