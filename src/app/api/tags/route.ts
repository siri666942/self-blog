import { NextRequest, NextResponse } from "next/server";
import {
  getFileTags,
  createFileTag,
  updateFileTag,
  deleteFileTag,
} from "@/lib/file-store";

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "blog-admin-2025";

function checkAuth(body: any) {
  return body?.password === ADMIN_PASSWORD;
}

// GET - list all tags
export async function GET(request: NextRequest) {
  try {
    const tags = await getFileTags();
    return NextResponse.json(tags);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// POST - create tag
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (!checkAuth(body)) {
      return NextResponse.json({ error: "密码错误" }, { status: 401 });
    }
    const { password, ...tagData } = body;

    if (!tagData.name) {
      return NextResponse.json({ error: "标签名称必填" }, { status: 400 });
    }

    const tag = await createFileTag(tagData);
    return NextResponse.json(tag, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// PUT - update tag
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    if (!checkAuth(body)) {
      return NextResponse.json({ error: "密码错误" }, { status: 401 });
    }
    const { password, id, ...updates } = body;

    if (!id) {
      return NextResponse.json({ error: "缺少 id" }, { status: 400 });
    }

    const tag = await updateFileTag(id, updates);
    if (!tag) {
      return NextResponse.json({ error: "标签不存在" }, { status: 404 });
    }
    return NextResponse.json(tag);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// DELETE - delete tag
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    const password = searchParams.get("password");

    if (password !== ADMIN_PASSWORD) {
      return NextResponse.json({ error: "密码错误" }, { status: 401 });
    }
    if (!id) {
      return NextResponse.json({ error: "缺少 id" }, { status: 400 });
    }

    const success = await deleteFileTag(id);
    if (!success) {
      return NextResponse.json({ error: "标签不存在" }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
