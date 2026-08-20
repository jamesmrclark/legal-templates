import { NextRequest, NextResponse } from "next/server";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { getTemplateBySlug, getTemplateMarkdown, type DownloadFormat } from "@/lib/catalog";
import { isUnlocked } from "@/lib/unlock";

const CONTENT_TYPES: Record<DownloadFormat, string> = {
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  md: "text/markdown; charset=utf-8",
};

function isDownloadFormat(value: string | null): value is DownloadFormat {
  return value === "docx" || value === "md";
}

export async function GET(
  req: NextRequest,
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

  const format = req.nextUrl.searchParams.get("format");
  if (!isDownloadFormat(format) || !template.formats.includes(format)) {
    return NextResponse.json({ error: "unsupported_format" }, { status: 400 });
  }

  // Node's Buffer satisfies BodyInit at runtime (undici accepts it), but its
  // ArrayBufferLike type (which admits SharedArrayBuffer) doesn't structurally
  // match lib.dom's stricter BlobPart/BodyInit — hence the cast.
  const body =
    format === "docx"
      ? (readFileSync(join(process.cwd(), "content", "downloads", `${slug}.docx`)) as unknown as BodyInit)
      : getTemplateMarkdown(slug);

  return new NextResponse(body, {
    headers: {
      "Content-Type": CONTENT_TYPES[format],
      "Content-Disposition": `attachment; filename="${slug}.${format}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
