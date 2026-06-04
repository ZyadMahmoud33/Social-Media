import {z} from "zod";
import { createCommentSchema } from "./comments.validation";



export type createBodyCommentDTO = z.infer<typeof createCommentSchema.body>
export type createParamsCommentDTO = z.infer<typeof createCommentSchema.params>