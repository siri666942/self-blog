import { NextRequest, NextResponse } from "next/server";
import {
  getFileProfile,
  updateFileProfile,
} from "@/lib/file-store";

export const dynamic = 'force-dynamic'

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'blog-admin-2025';

function checkAuth(body: any) {
  return body?.password === ADMIN_PASSWORD;
}

// GET - get profile
export async function GET(request: NextRequest) {
  try {
    const profile = await getFileProfile();
    return NextResponse.json(profile);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// PUT - update profile
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    if (!checkAuth(body)) {
      return NextResponse.json({ error: "密码错误" }, { status: 401 });
    }
    const { password, ...updates } = body;

    const profile = await updateFileProfile(updates);
    return NextResponse.json(profile);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
