import { Router } from "express";
import commentsService from "./comments.service";
import { authentication, authorization } from "../../Middlewares/authentication.middleware";
import { RolrEnum, TokenTypeEnum } from "../../Utils/enumes/user.enum";
import { validation } from "../../Middlewares/validation.middleware";
import * as commentValidation from "./comments.validation"

const router: Router = Router({ mergeParams: true });

router.post(
    "/",
    authentication({tokenType:TokenTypeEnum.ACCESS}),
    authorization({ accessRoles: [RolrEnum.USER, RolrEnum.ADMIN]}),
    validation(commentValidation.createCommentSchema),
    commentsService.createComment,
);

router.post(
    "/:commentId/reply",
    authentication({tokenType:TokenTypeEnum.ACCESS}),
    authorization({ accessRoles: [RolrEnum.USER, RolrEnum.ADMIN]}),
    validation(commentValidation.replyCommentSchema),
    commentsService.createReply,
);

export default router;