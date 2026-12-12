
import * as PostService from "@/app/api/services/post.service";
import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "../../authorize";
import { handleError } from "@/app/api/api_helpers";
import { UserRole } from "@/app/types";

export async function POST(req: NextRequest) {

    try {
        const isallowed = await requireRole(req, [UserRole.USER, UserRole.ADMIN]);
        if (!isallowed.ok) {
            return NextResponse.json({ success: false, error: isallowed.error }, { status: isallowed.status });
        }
        const { postId, userId, content } = await req.json();
        if (!postId || postId === "" || !userId || userId === "" || !content || content === "") return NextResponse.json({ success: false, error: "Post id, user id and content are required!" }, { status: 400 });

        if (userId !== isallowed.userId) return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });

        const comment = await PostService.addComment({ postId, userId, content });
        return NextResponse.json({ success: true, data: comment }, { status: 200 });
    } catch (error: unknown) {
        return handleError(error, "posts endpoint");
    }
}