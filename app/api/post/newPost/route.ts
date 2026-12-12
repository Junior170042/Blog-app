
import * as PostService from "@/app/api/services/post.service";
import { handleError } from "@/app/api/api_helpers";
import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "../../authorize";
import { UserRole } from "@/app/types";
export async function POST(req: NextRequest) {

    try {
        const validateRole = await requireRole(req, [UserRole.USER, UserRole.ADMIN]);
        if (!validateRole.ok) {
            return NextResponse.json({ success: false, error: validateRole.error }, { status: validateRole.status });
        }

        const body = await req.json();
        const { title, content, } = body;
        if (!title || !content) {
            return NextResponse.json({ success: false, error: "Missing required fields!" }, { status: 400 });
        }
        const post = await PostService.createPost({ title, content, userId: validateRole.userId });
        return NextResponse.json({ success: true, data: post });
    } catch (error) {
        return handleError(error, "newPost endpoint");
    }
}