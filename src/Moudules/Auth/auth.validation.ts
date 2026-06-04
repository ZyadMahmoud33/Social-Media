import { z } from "zod";
import { generalFields } from "../../Middlewares/validation.middleware";
import { LogoutTypeEnum } from "../../Utils/enumes/user.enum";


// login schema
export const loginSchema = {
    body: z
    .strictObject({
        //email
        email: generalFields.email,
        //password
        password: generalFields.password,
        FCM:z.string().optional(),
    })
};

export const confirmEmailSchema = {
    body: z
    .strictObject({
        //email
        email: generalFields.email,
        //password
        otp: generalFields.otp,
    })
};

export const logoutSchema = {
    body: z
    .strictObject({
      flag:z.enum(LogoutTypeEnum),
    })
};

// signup schema
export const signupSchema = {

    body: loginSchema.body.extend({
        //username
        username: generalFields.username,
        confirmPassword: generalFields.confirmPassword,
        phone: z.string(),
        gender: generalFields.gender.optional(),
    }).superRefine((data, ctx) => {
        if (data.password !== data.confirmPassword) {
            ctx.addIssue({
                code: "custom",
                message: "confirm password Must match password",
                path: ["confirmPassword"],
            });
        }

        if(data.username?.split(" ").length !==2){ 
            ctx.addIssue({
                code: "custom",
                message: "Username Must Be 2 words",
                path: ["username"],
            });
        }
    }),
};


