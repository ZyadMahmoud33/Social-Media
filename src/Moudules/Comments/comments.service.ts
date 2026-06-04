import { Request, Response } from "express"
import { UserRepository } from "../../DB/repostiories/user.repo";
import { UserModel } from "../../DB/Models/user.model";
import { PostRepository } from "../../DB/repostiories/post.repo";
import { IPost, PostModel } from "../../DB/Models/post.model";
import { NotificationService } from "../../Utils/services/notification.service";
import { getAvaliability } from "../Post/post.service";
import { NotFoundException } from "../../Utils/response/error.response";
import { HydratedDocument, Types } from "mongoose";
import { getFCMs } from "../../DB/redis.service";
import { CommentRepository } from "../../DB/repostiories/comment.repo";
import { CommentModel } from "../../DB/Models/comment.model";

class CommentService {

    private readonly _userRepo = new UserRepository(UserModel)
    private readonly _postRepo = new PostRepository(PostModel)
    private readonly _commentRepo = new CommentRepository(CommentModel)

    private readonly _notificationService:NotificationService
    
    constructor() {
        this._notificationService = new NotificationService();
    }

    createComment = async(req:Request , res:Response) => {
        const { postId } = req.params;
        const { tags = [], content } = req.body;

        const post = await this._postRepo.findOne({
            filter:{_id:postId , $or:getAvaliability(req.user)},
        });
        if (!post) throw new NotFoundException("Fail to find matching post");

        const mentiones: Types.ObjectId[] = [];
        const FCM_Tokens: string[] = [];
        if (tags?.length) {
            const mentionesAccounts = await this._userRepo.find({
                filter:{_id:{$in:tags}, },
            });
            if (mentionesAccounts.length != tags.length) {
                throw new NotFoundException("Fail to find some or all mentioned accounts");
            }
            for ( const tag of tags) {
                mentiones.push(tag);
                (await getFCMs(tag)).map((token) => FCM_Tokens.push(token));
            }
        }
        const [comment] = (await this._commentRepo.create({
                data:[
                    {
                    createdBy:req.user._id,
                    content,
                    postId:post._id,
                    tags:mentiones,
                   },
               ],
            })) || [];
         if(FCM_Tokens.length && comment) {
            this._notificationService.sendNotifications({
                tokens: FCM_Tokens,
                data: {
                    title: "Post Mention",
                    body: JSON.stringify({
                        message: `${req.user.username} mentioned you in a post`,
                        commentId: comment._id,
                    }),
                },
            });
        }

        return res.status(201).json({message: "Comment created successfully", comment})
    }

    createReply = async(req:Request , res:Response) => {
        const { postId , commentId } = req.params;
        const { tags = [], content } = req.body;

        const comment = await this._commentRepo.findOne({
            filter: { _id:commentId , postId: postId as string },
            options: { 
                populate: [
                     {
                         path: "postId",
                         match: {
                            $or: getAvaliability(req.user)
                        },
                    },
                ],
            },
        });
        if (!comment) throw new NotFoundException("Fail to find matching comment");
        if (!comment.postId) throw new NotFoundException("Fail to find matching post");

        const mentiones: Types.ObjectId[] = [];
        const FCM_Tokens: string[] = [];
        if (tags?.length) {
            const mentionesAccounts = await this._userRepo.find({
                filter:{_id:{$in:tags}, },
            });
            if (mentionesAccounts.length != tags.length) {
                throw new NotFoundException("Fail to find some or all mentioned accounts");
            }
            for ( const tag of tags) {
                mentiones.push(tag);
                (await getFCMs(tag)).map((token) => FCM_Tokens.push(token));
            }
        }

        const post = comment.postId as HydratedDocument<IPost>;

        const [reply] = (await this._commentRepo.create({
                data:[
                    {
                    createdBy:req.user._id,
                    content,
                    postId:post._id,
                    commentId: comment._id,
                    tags:mentiones,
                   },
               ],
            })) || [];
         if(FCM_Tokens.length && reply) {
            this._notificationService.sendNotifications({
                tokens: FCM_Tokens,
                data: {
                    title: "Post Mention",
                    body: JSON.stringify({
                        message: `${req.user.username} mentioned you in a post`,
                        commentId: comment._id,
                        replyId: reply._id,
                    }),
                },
            });
        }

        return res.status(201).json({message: "Comment created successfully", reply})
    }
}

export default new CommentService();