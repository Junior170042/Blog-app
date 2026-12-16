
import * as PostService from "@/app/api/services/post.service";
import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/app/api/authorize";
import { UserRole } from "@/app/types";
import { handleError } from "@/app/api/api_helpers";
import { updatePostSchema } from "@/app/lib/validations/post.schema";
import { getFirstIssue } from "@/app/lib/validations/auth.schema";

export async function PUT(req: NextRequest) {
    try {
        const isallowed = await requireRole(req, [UserRole.USER, UserRole.ADMIN]);
        if (!isallowed.ok) {
            return NextResponse.json({ success: false, error: isallowed.error }, { status: isallowed.status });
        }

        const validate = updatePostSchema.safeParse(await req.json().catch(() => null));
        if (!validate.success) {
            return NextResponse.json({ success: false, error: getFirstIssue(validate.error) }, { status: 400 });
        }
        const currentPost = await PostService.getPostById(validate.data.postId);
        if (!currentPost?.id) return NextResponse.json({ success: false, error: "Post not found!" }, { status: 404 });

        if (isallowed.userRole !== UserRole.ADMIN) {
            if (currentPost.userId !== isallowed.userId) return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
        }
        const post = await PostService.updatePost(validate.data.postId, { title: validate.data.title, content: validate.data.content });

        return NextResponse.json({ success: true, data: post }, { status: 200 });
    } catch (error: unknown) {
        return handleError(error, "posts endpoint");
    }
}