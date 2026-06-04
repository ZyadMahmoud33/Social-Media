import {z} from "zod"
import { createPostSchema, reactPostSchema } from "./post.validation"

export type CreatePostDTO = z.infer<typeof createPostSchema.body>;
export type reactParamsPostDTO = z.infer<typeof reactPostSchema.params>;
export type reactQueryPostDTO = z.infer<typeof reactPostSchema.query>;