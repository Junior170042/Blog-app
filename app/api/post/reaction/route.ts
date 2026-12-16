
import * as PostService from "@/app/api/services/post.service";
import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "../../authorize";
import { handleError } from "@/app/api/api_helpers";
import { UserRole } from "@/app/types";
import { getFirstIssue } from "@/app/lib/validations/auth.schema";
import { reactionSchema } from "@/app/lib/validations/post.schema";

export async function POST(req: NextRequest) {

    try {
        const isallowed = await requireRole(req, [UserRole.USER, UserRole.ADMIN]);
        if (!isallowed.ok) {
            return NextResponse.json({ success: false, error: isallowed.error }, { status: isallowed.status });
        }
        const validate = reactionSchema.safeParse(await req.json().catch(() => null));
        if (!validate.success) {
            return NextResponse.json({ success: false, error: getFirstIssue(validate.error) }, { status: 400 });
        }
        const reaction = await PostService.addReaction({ postId: validate.data.postId, userId: isallowed.userId, type: validate.data.type })

        return NextResponse.json({ success: true, data: reaction }, { status: 200 });
    } catch (error: unknown) {
        return handleError(error, "posts endpoint");
    }
}