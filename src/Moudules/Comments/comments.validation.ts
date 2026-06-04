import {z} from "zod"
import { generalFields } from "../../Middlewares/validation.middleware"



export const createCommentSchema = {
    params:z.strictObject({
        postId: generalFields.id,
    }),
    body:z.strictObject({
        content: z.string().optional(),
        tags: z.array(generalFields.id).optional(),
    })
    .superRefine((args, ctx) => {
        if(args.tags?.length) {
                const uniqueTags = [...new Set(args.tags)];
                if(uniqueTags.length != args.tags.length) {
                    ctx.addIssue({
                        code: "custom",
                        path: ["tags"],
                        message: "Duplicate Tags",
                    });
                }
            }
    })

}

export const replyCommentSchema = {
    params:z.strictObject({
        postId: generalFields.id,
        commentId: generalFields.id,
    }),
    body: createCommentSchema.body,
}