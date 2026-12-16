
import * as PostService from "@/app/api/services/post.service";
import { handleError } from "@/app/api/api_helpers";
import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/app/api/authorize";
import { UserRole } from "@/app/types";
import { getFirstIssue } from "@/app/lib/validations/auth.schema";
import { createPostSchema } from "@/app/lib/validations/post.schema";
export async function POST(req: NextRequest) {

    try {
        const validateRole = await requireRole(req, [UserRole.USER, UserRole.ADMIN]);
        if (!validateRole.ok) {
            return NextResponse.json({ success: false, error: validateRole.error }, { status: validateRole.status });
        }

        const validate = createPostSchema.safeParse(await req.json().catch(() => null));
        if (!validate.success) {
            return NextResponse.json({ success: false, error: getFirstIssue(validate.error) }, { status: 400 });
        }
        const post = await PostService.createPost({ title: validate.data.title, content: validate.data.content, userId: validateRole.userId });
        return NextResponse.json({ success: true, data: post });
    } catch (error) {
        return handleError(error, "newPost endpoint");
    }
}