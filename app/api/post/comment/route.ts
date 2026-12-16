
import * as PostService from "@/app/api/services/post.service";
import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "../../authorize";
import { handleError } from "@/app/api/api_helpers";
import { UserRole } from "@/app/types";
import { commentSchema } from "@/app/lib/validations/post.schema";
import { getFirstIssue } from "@/app/lib/validations/auth.schema";

export async function POST(req: NextRequest) {

    try {
        const isallowed = await requireRole(req, [UserRole.USER, UserRole.ADMIN]);
        if (!isallowed.ok) {
            return NextResponse.json({ success: false, error: isallowed.error }, { status: isallowed.status });
        }
        const validate = commentSchema.safeParse(await req.json().catch(() => null));
        if (!validate.success) {
            return NextResponse.json({ success: false, error: getFirstIssue(validate.error) }, { status: 400 });
        }

        const comment = await PostService.addComment({ postId: validate.data.postId, userId: isallowed.userId, content: validate.data.content });
        return NextResponse.json({ success: true, data: comment }, { status: 200 });
    } catch (error: unknown) {
        return handleError(error, "posts endpoint");
    }
}