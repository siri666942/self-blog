import { NextRequest, NextResponse } from "next/server";
import {
  getFileGallery,
  createFileGalleryItem,
  updateFileGalleryItem,
  deleteFileGalleryItem,
} from "@/lib/file-store";

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "blog-admin-2025";

function checkAuth(body: any) {
  return body?.password === ADMIN_PASSWORD;
}

// GET - list all gallery items
export async function GET(request: NextRequest) {
  try {
    const items = await getFileGallery();
    return NextResponse.json(items);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// POST - create gallery item
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (!checkAuth(body)) {
      return NextResponse.json({ error: "密码错误" }, { status: 401 });
    }
    const { password, ...itemData } = body;

    if (!itemData.src || !itemData.title) {
      return NextResponse.json({ error: "图片地址和标题必填" }, { status: 400 });
    }

    const item = await createFileGalleryItem(itemData);
    return NextResponse.json(item, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// PUT - update gallery item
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

    const item = await updateFileGalleryItem(id, updates);
    if (!item) {
      return NextResponse.json({ error: "图片不存在" }, { status: 404 });
    }
    return NextResponse.json(item);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// DELETE - delete gallery item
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

    const success = await deleteFileGalleryItem(id);
    if (!success) {
      return NextResponse.json({ error: "图片不存在" }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
