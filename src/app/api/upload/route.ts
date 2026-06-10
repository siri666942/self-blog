import { NextRequest, NextResponse } from "next/server";
import { saveUpload } from "@/lib/file-store";

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "blog-admin-2025";

function getBoundary(contentType: string): string | null {
  const match = contentType.match(/boundary=([^;\s]+)/);
  return match ? match[1].replace(/(^["'])|(["']$)/g, "") : null;
}

function parseMultipart(buffer: Buffer, boundary: string) {
  const delimiter = Buffer.from("--" + boundary);
  const parts: { name?: string; filename?: string; data: Buffer; contentType?: string }[] = [];

  let start = buffer.indexOf(delimiter);
  while (start !== -1) {
    start += delimiter.length;
    const next = buffer.indexOf(delimiter, start);
    if (next === -1) break;

    const part = buffer.slice(start, next);
    const headerEnd = part.indexOf("\r\n\r\n");
    if (headerEnd === -1) continue;

    const header = part.slice(0, headerEnd).toString("utf-8");
    const data = part.slice(headerEnd + 4, part.length - 2); // trim trailing \r\n

    const nameMatch = header.match(/name=\"([^\"]+)\"/);
    const filenameMatch = header.match(/filename=\"([^\"]+)\"/);
    const ctMatch = header.match(/Content-Type:\s*([^\r\n]+)/i);

    parts.push({
      name: nameMatch ? nameMatch[1] : undefined,
      filename: filenameMatch ? filenameMatch[1] : undefined,
      contentType: ctMatch ? ctMatch[1].trim() : undefined,
      data,
    });

    start = next;
  }

  return parts;
}

// POST - upload file
export async function POST(request: NextRequest) {
  try {
    const password = request.headers.get("x-admin-password");
    if (password !== ADMIN_PASSWORD) {
      return NextResponse.json({ error: "密码错误" }, { status: 401 });
    }

    const contentType = request.headers.get("content-type") || "";
    if (!contentType.includes("multipart/form-data")) {
      return NextResponse.json({ error: "需要 multipart/form-data" }, { status: 400 });
    }

    const boundary = getBoundary(contentType);
    if (!boundary) {
      return NextResponse.json({ error: "无法解析 boundary" }, { status: 400 });
    }

    const arrayBuffer = await request.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const parts = parseMultipart(buffer, boundary);

    const filePart = parts.find((p) => p.filename && p.data.length > 0);
    if (!filePart) {
      return NextResponse.json({ error: "未找到文件" }, { status: 400 });
    }

    const originalName = filePart.filename || "upload";
    const ext = originalName.includes(".") ? originalName.split(".").pop() : "bin";
    const safeName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

    const url = await saveUpload(safeName, filePart.data);
    return NextResponse.json({ url, name: safeName });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
