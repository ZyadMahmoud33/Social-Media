import { Request, Response } from "express";
import { CreatePostDTO, reactParamsPostDTO } from "./post.dto";
import { UserRepository } from "../../DB/repostiories/user.repo";
import { HUserDocument, UserModel } from "../../DB/Models/user.model";
import { PostRepository } from "../../DB/repostiories/post.repo";
import { PostModel } from "../../DB/Models/post.model";
import { NotificationService } from "../../Utils/services/notification.service";
import { NotFoundException } from "../../Utils/response/error.response";
import { Types } from "mongoose";
import { getFCMs } from "../../DB/redis.service";
import { AvailabilityEnum } from "../../Utils/enumes/user.enum";

export const getAvaliability = (user:HUserDocument) => {
    return [
        {availability: AvailabilityEnum.PUBLIC},
        {availability: AvailabilityEnum.PRIVATE, createdBy: user._id},
        {tags: {$in: [user._id] } },
    ]
}

class PostService {
    private readonly _userRepo = new UserRepository(UserModel)
    private readonly _postRepo = new PostRepository(PostModel)
    private readonly _notificationService:NotificationService


    constructor() {
        this._notificationService = new NotificationService();
    }

    createPost = async (req: Request, res: Response):Promise<Response> => {
        const { content, availability, tags = []}: CreatePostDTO = req.body;
        


        // validate tagged users 
        const taggedUser = tags.length
        ? await this._userRepo.find({
            filter:{ _id: {$in: tags}}
            , select:"firstName lastName email"}) 
        : [];
        if(taggedUser.length != tags.length) {
            throw new NotFoundException("Failed to fine some or all tagged accounts")
        }

        const tagged = taggedUser.map((user) => user._id as Types.ObjectId);

        const tokenedResults = await Promise.all(
           tags.map((tag:string) => getFCMs(tag)),
        );

        const FCM_Tokens = [
            ...new Set(
                tokenedResults.flat().filter((token): token is string => Boolean(token)),
            ),
        ];

        const posts =
         (await this._postRepo.create({
            data:[
                {
                content: content || "",
                availability,
                tags:tagged,
                createdBy: req.user._id
            },
        ],
        })) || [] ; 


        if(FCM_Tokens.length) {
            this._notificationService.sendNotifications({
                tokens: FCM_Tokens,
                data: {
                    title: "Post Mention",
                    body: JSON.stringify({
                        message: `${req.user.username} mentioned you in a post`,
                        post: posts?.[0]?._id,
                    }),
                },
            });
        }

        const populatedPosts = await posts?.[0]?.populate([
            { path: "createdBy", select: "firstName lastName email" },
            { path: "tags", select: "firstName lastName email" },
        ])


        return res.status(201).json({message: "Done", populatedPosts})
    }

    reactPost = async (req: Request, res: Response):Promise<Response> => {
        const { postId } = req.params;
        const { react } = req.query;

        const post = await this._postRepo.findOneAndUpdate({
            filter: {
                 _id: postId,
                 $or: getAvaliability(req.user),
             },
             update: {
            ...(Number(react) > 0 
            ? { $addToSet: { likes: { user: req.user._id, react: Number(react) } } }
            : { $pull: { likes: { user: req.user._id } } })
         }
        });
        if(!post) throw new NotFoundException("Fail to fun matching post")
        return res.status(201).json({message: "Done", post});
    };
    
}

export default new PostService();

