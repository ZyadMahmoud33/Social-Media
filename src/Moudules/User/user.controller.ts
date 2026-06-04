import { Router } from "express";
import { authentication } from "../../Middlewares/authentication.middleware";
import { TokenTypeEnum } from "../../Utils/enumes/user.enum";
import userService from "./user.service";

const router: Router = Router();

router.get("/profile" ,
     authentication({tokenType:TokenTypeEnum.ACCESS}),
     userService.getProfile,
    );

export default router;