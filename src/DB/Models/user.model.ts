import mongoose, { HydratedDocument, Schema } from "mongoose";
import { GenderEnum, ProviderEnum, RolrEnum, StatusEnum } from "../../Utils/enumes/user.enum";
import { generateHash } from "../../Utils/security/hash";
import { encrypt } from "../../Utils/security/encryption";
import { emailEvents } from "../../Utils/events/email.event";
import { generateOTP } from "../../Utils/generate.otp";




export interface IUser {
    firstName: string;
    lastName: string;
    username?: string;

    email: string;
    confirmEmailOtp?: string;
    confirmEmail?: Date;

    password: string;
    resetPasswordOtp?: string

    phone: string
    address?: string


    gender:GenderEnum;
    provider?: ProviderEnum;
    role?:RolrEnum;
    changeCredentialsTime: Date;
    profilePic?:string;
    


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

        password: {type: String, required: function(): boolean {
            return this.provider === ProviderEnum.SYSTEM;
         },
        },
        resetPasswordOtp: String,

        phone:{ 
            type: String,
            required: true,
        },
        address: String,
        changeCredentialsTime: Date,
        profilePic: String,

        provider:{
            type: String,
            enum: Object.values(ProviderEnum),
            default: ProviderEnum.SYSTEM
        },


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


userSchema.virtual("username")
.set(function(value:string) {
    const [firstName, lastName] = value.split(" ") || [];
    this.set({ firstName, lastName });
})
.get(function() {
    return `${this.firstName} ${this.lastName}`;
}); 

userSchema.pre("validate", function(){
   this.email = this.email.toLowerCase().trim();
});

userSchema.pre(
    "save",
    async function(this: HUserDocument & {wasNew: boolean }){
    this.wasNew = this.isNew;
    if(this.isModified("password")) {
        this.password = await generateHash(this.password);
    }
    if(this.isModified("phone")) {
        this.phone = await encrypt(this.phone);
    }
  },
);

userSchema.post("save", async function(){
    const that = this as HUserDocument & { wasNew: boolean};
    console.log(that.wasNew);
    if(that.wasNew) {
        await emailEvents.emit("confirmEmail", {otp:generateOTP(), to:this.email, username:this.username})
    }
});


userSchema.pre("updateOne", {document:true} , async function (){
    console.log(this);
})

export const UserModel = mongoose.model<IUser>("User", userSchema);
export type HUserDocument = HydratedDocument<IUser>;