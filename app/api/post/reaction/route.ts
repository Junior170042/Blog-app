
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
        const { postId, userId, type } = await req.json();
        if (!postId || postId === "" || !userId || userId === "" || !type || type === "") return NextResponse.json({ success: false, error: "Post id, user id and reaction type are required!" }, { status: 400 });

        if (userId !== isallowed.userId) return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });

        if (type !== "like" && type !== "dislike") return NextResponse.json({ success: false, error: "Invalid reaction type!" }, { status: 400 });

        const reaction = await PostService.addReaction({ postId, userId, type });
        return NextResponse.json({ success: true, data: reaction }, { status: 200 });
    } catch (error: unknown) {
        return handleError(error, "posts endpoint");
    }
}