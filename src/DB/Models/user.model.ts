import mongoose, { HydratedDocument, Schema } from "mongoose";
import { GenderEnum, RolrEnum, StatusEnum } from "../../Utils/enumes/user.enum";



export interface IUser {
    firstName: string;
    lastName: string;
    username?: string;

    email: string;
    confirmEmailOtp?: string;
    confirmEmail?: Date;

    password: string;
    resetPasswordOtp?: string

    phone?: string
    address?: string


    gender:GenderEnum;
    role?:RolrEnum;

    status:StatusEnum;

    createdAt:Date;
    updatedAt?:Date;

}

export const userSchema = new Schema<IUser>(
    {
        firstName: {
            type: String,
            required: true,
            trim: true,
            minLength: 2,
            maxLength: 20
        },
        lastName: {
            type: String,
            required: true,
            trim: true,
            minLength: 2,
            maxLength: 20
        },
        email: {
            type: String,
            required: true,
            unique: true
        },
        confirmEmailOtp: String,
        confirmEmail: Date,

        password: {type: String, required:true},
        resetPasswordOtp: String,

        phone: String,
        address: String,

        gender: {
            type: String,
            enum: Object.values(GenderEnum),
            default: GenderEnum.MALE
        },

        role: {
            type: String,
            enum: Object.values(RolrEnum),
            default: RolrEnum.USER
        },

        status: {
            type: String,
            enum: Object.values(StatusEnum),
            default: StatusEnum.ACTIVE
        },

    }, 
    {
        timestamps: true, 
        toJSON: {virtuals: true}, 
        toObject: {virtuals: true}
    }
);


userSchema.virtual("username").set(function(value:string) {
    const [firstName, lastName] = value.split(" ") || [];
    this.set({ firstName, lastName });
}).get(function() {
    return `${this.firstName} ${this.lastName}`;
}); 


export const UserModel = mongoose.model<IUser>("User", userSchema);
export type HUserDocument = HydratedDocument<IUser>;