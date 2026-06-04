import { NextFunction, Request, Response } from "express";
import { ZodError, ZodType, file, z } from "zod";
import { BadRequestException } from "../Utils/response/error.response";
import path from "node:path";
import { Types } from "mongoose";


type keyReqType = keyof Request;
type SchemaType = Partial<Record<keyReqType, ZodType>>;

export const validation = (schema: SchemaType) => {
 return (req: Request, res: Response, next: NextFunction): NextFunction => {
    const validationErorr: Array<{
        key: keyReqType;
        issues: Array<{message: string, path: (string | number | symbol)[], code: string}>;
    }> = [];

    for(const key of Object.keys(schema) as  keyReqType []) {
        if(!schema[key]) continue;

        const validationResults = schema[key]!.safeParse(req[key]);
        if(!validationResults.success) {
            const errors = validationResults.error as ZodError
            validationErorr.push({
                key,
                issues: errors.issues.map((issue)=> {
                    return { message: issue.message, path: issue.path, code: issue.code }
                })
            });
        }
    }
    if(validationErorr.length > 0) {
        throw new BadRequestException("Validation Error", { cause: validationErorr });
    }
    return next() as unknown as NextFunction;
 };
}

export const generalFields = {
      username: z
            .string({error: "Username is required"})
            .min(3, {error: "Username must be at least 3 characters"})
            .max(20, {error: "Username must be at most 20 characters"}),
            confirmPassword: z.string({error: "Confirm Password is required"}),
            email: z.email({error: "Email is required"}),
            phone: z.string({error: "Phone is required"}),
            password: z.string({error: "Password must be strong"}),
            gender: z.enum(["Male", "Female"], {error: "Gender Must Be Male or Female"}),
            otp: z.string().regex(/^\d{6}$/, {error: "OTP must be 6 digits"}),
            file:function (mineType:string[]){
                return z.strictObject({
                    fieldname:z.string(),
                    originalname:z.string(),
                    mimetype:z.enum(mineType),
                    encoding:z.string(),
                    size:z.number(),
                    buffer:z.any().optional(),
                    path:z.string().optional(),
                });
            },
            id: z.string().refine((value) => {
                return Types.ObjectId.isValid(value);
            }, "Invalid ObjectId"),
}