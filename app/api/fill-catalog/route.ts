import { NextRequest } from "next/server";
import { applyMapping, buildWorkbook, readSpreadsheet } from "../../../lib/excel";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const form = await req.formData();
    const mode = String(form.get("mode") || "generate");
    const marketplace = String(form.get("marketplace") || "amazon");

    const templateFile = form.get("template");
    const rawFile = form.get("raw");
    if (!(templateFile instanceof File) || !(rawFile instanceof File)) {
      return new Response(JSON.stringify({ error: "Missing files" }), { status: 400 });
    }

    const [templateBuf, rawBuf] = await Promise.all([templateFile.arrayBuffer(), rawFile.arrayBuffer()]);
    const [templateSheet, rawSheet] = await Promise.all([
      readSpreadsheet(templateBuf, templateFile.name),
      readSpreadsheet(rawBuf, rawFile.name),
    ]);

    if (mode === "analyze") {
      return Response.json({ templateHeaders: templateSheet.headers, sourceHeaders: rawSheet.headers, marketplace });
    }

    const mappingStr = String(form.get("mapping") || "{}");
    let mapping: Record<string, string | null> = {};
    try { mapping = JSON.parse(mappingStr); } catch {}

    const filledRows = applyMapping(templateSheet.headers, rawSheet.rows, mapping);
    const out = buildWorkbook(templateSheet.headers, filledRows);
    return new Response(out, {
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="${marketplace}-filled.xlsx"`
      }
    });
  } catch (e: any) {
    console.error(e);
    return new Response(JSON.stringify({ error: e?.message || "Server error" }), { status: 500 });
  }
}
