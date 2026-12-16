import { z } from "zod";
const titleSchema = z
    .string({ error: "Title is required" })
    .trim()
    .min(3, "Title must be at least 3 characters long")
    .max(50, "Title is too long");

const contentSchema = z
    .string({ error: "Content is required" })
    .trim()
    .min(20, "Content must be at least 20 characters long");
const postIdSchema = z.uuid()

export const createPostSchema = z.object(
    { title: titleSchema, content: contentSchema }
);

export const updatePostSchema = z.object(
    { postId: postIdSchema, title: titleSchema, content: contentSchema }
);

export const deletePostSchema = z.object(
    { postId: postIdSchema }
);

export const commentSchema = z.object(
    { postId: postIdSchema, content: z.string().trim().min(1, "Comment is required") }
);

export const reactionSchema = z.object(
    { postId: postIdSchema, type: z.enum(["like", "dislike"]) }
);