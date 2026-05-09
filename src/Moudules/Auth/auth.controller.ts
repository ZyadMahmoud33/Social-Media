import { Router } from "express";
import authService from "./auth.service";
import * as authValidation from "./auth.validation";
import { validation } from "../../Middlewares/validation.middleware";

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

export default router;