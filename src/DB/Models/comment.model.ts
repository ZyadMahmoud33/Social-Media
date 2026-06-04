import { model, Types, Schema } from "mongoose";
import { IUser } from "./user.model";
import { ReactEnum } from "../../Utils/enumes/user.enum";
import { IPost } from "./post.model";


export interface IComment {
    content?: string;
    attachments?: string[];

    likes?: { user: Types.ObjectId | IUser; react: ReactEnum }[];
    tags?: Types.ObjectId[] | IUser[];
    commentId: Types.ObjectId;

    createdBy: Types.ObjectId | IUser;
    updatedBy?: Types.ObjectId | IUser;

    postId: Types.ObjectId | IPost

    deletedAt?:Date;
    restoredAt?:Date;

    createdAt:Date;
    updatedAt?:Date;
}

const CommentSchema = new Schema<IComment>(
    {
        content: {
            type: String,
            required: function (this){
                return !this.attachments?.length;
            }
        },
        attachments: [String],
        likes: [{
            user: { type: Schema.Types.ObjectId, ref: "User" },
            react: { type: Number, enum: Object.values(ReactEnum).filter(v => typeof v === "number") },
            _id: false,
        }],
        tags:[{ type: Schema.Types.ObjectId, ref:"User"}],
        postId:{ type: Schema.Types.ObjectId, ref:"Post"},
        commentId:{ type: Schema.Types.ObjectId, ref:"Comment"},




        createdBy:{ type: Schema.Types.ObjectId, ref:"User", required:true},
        updatedBy:{ type: Schema.Types.ObjectId, ref:"User"},
        deletedAt: { type: Date },
        restoredAt: { type: Date },
    },
    {
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true }
    }
);


export const CommentModel = model<IComment>("Comment", CommentSchema);