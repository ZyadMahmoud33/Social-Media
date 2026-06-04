import { Router } from "express";
import authService from "./auth.service";
import * as authValidation from "./auth.validation";
import { validation } from "../../Middlewares/validation.middleware";
import { authentication } from "../../Middlewares/authentication.middleware";
import { TokenTypeEnum } from "../../Utils/enumes/user.enum";

const router: Router = Router();

router.post(
    "/signup", 
    validation(authValidation.signupSchema),
    authService.signup,
    );

router.post(
    "/login", 
    validation(authValidation.loginSchema),
    authService.login,
    );

router.patch(
    "/confirm-email", 
    validation(authValidation.confirmEmailSchema),
    authService.confirmEmail,
    );

router.patch(
    "/logout", 
    authentication({tokenType: TokenTypeEnum.ACCESS}),
    validation(authValidation.logoutSchema),
    authService.logoutWithRedius,
    );

router.post("/social-login", authService.loginWithGoogle)
export default router;