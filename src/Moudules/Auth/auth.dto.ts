import { z } from "zod";
import { confirmEmailSchema, loginSchema, signupSchema } from "./auth.validation";


export type SignupDto = z.infer<typeof signupSchema.body>;
export type LoginDto = z.infer<typeof loginSchema.body>;
export type ConfirmEmailDto = z.infer<typeof confirmEmailSchema.body>;

