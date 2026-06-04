import { Router } from "express";
import { authentication, authorization } from "../../Middlewares/authentication.middleware";
import { RolrEnum, TokenTypeEnum } from "../../Utils/enumes/user.enum";
import postService from "./post.service";
import * as postValidation from "./post.validation";
import { validation } from "../../Middlewares/validation.middleware";
import { CommentsRouter } from "../Comments";

const router: Router = Router();
router.use("/:postId/comment", CommentsRouter)


router.post(
    "/",
    authentication({ tokenType: TokenTypeEnum.ACCESS }),
    authorization({ accessRoles: [RolrEnum.USER] }),
    validation(postValidation.createPostSchema),
    postService.createPost,
);

router.patch(
    "/:postId/react",
    authentication({ tokenType: TokenTypeEnum.ACCESS }),
    authorization({ accessRoles: [RolrEnum.USER] }),
    validation(postValidation.reactPostSchema),
    postService.reactPost,
);


export default router;