import {  Request, Response } from "express";
import { ConfirmEmailDto, LoginDto, SignupDto } from "./auth.dto";
import { UserModel } from "../../DB/Models/user.model";
import { UserRepository } from "../../DB/repostiories/user.repo";
import { BadRequestException, ConflictException, NotFoundException } from "../../Utils/response/error.response";
import { compareHash, generateHash } from "../../Utils/security/hash";
import { encrypt } from "../../Utils/security/encryption";
import { generateOTP } from "../../Utils/generate.otp";
import { emailEvents } from "../../Utils/events/email.event";
import { TokenService } from "../../Utils/services/token";



class AuthenticationService {
    private _userRepo = new UserRepository(UserModel);
    private _tokenService : TokenService;
    constructor () {
        this._tokenService = new TokenService();
    }

    signup = async (req: Request, res: Response):Promise<Response> => {
        const { username, email, password , phone}: SignupDto =  req.body;
        const checkUser = await this._userRepo .findOne({
            filter: {email},
            select: "email"
        });
        if (checkUser) throw new ConflictException(" User Already Exists");
        const otp = generateOTP();
        const user = await this._userRepo .create({
            data: [
                {
                username,
                email,
                password: await generateHash(password),
                phone: await encrypt(phone),
                confirmEmailOtp: await generateHash(otp)
            }
        ],
            options: {validateBeforeSave: true}
        });
        await emailEvents.emit("confirmEmail", {to: email, username, otp});
       return res.status(201).json({
       message: "User created successfully",
       data: { user } 
      });
    }

    login = async (req: Request, res: Response):Promise<Response> => {
        const {  email, password }: LoginDto =  req.body;
       const user = await this._userRepo.findOne({
        filter: {email, confirmEmail: {$exists: true}}
       });
       if (!user) throw new NotFoundException(" User Not Found Or Not Confirmed");
       if (!compareHash(password, user?.password as string)) throw new BadRequestException(" Invalid Email Or Password");
       const credentials = await this._tokenService.getNewLoginCredentials(
        user as any,);
       return res.status(201).json({
       message: "User logged in successfully",
       data: { credentials } 
      });
    }



    confirmEmail = async (req: Request, res: Response):Promise<Response> => {
        const { email, otp}: ConfirmEmailDto =  req.body;

        const user = await this._userRepo .findOne({
            filter:{
                email,
                confirmEmail: {$exists: false}
            },
        });
        if (!user) 
            throw new NotFoundException(" User Not Found or Already Confirmed");
        if (!compareHash(otp, user?.confirmEmailOtp as string)) 
            throw new BadRequestException(" Invalid OTP");

        await this._userRepo .updateOne({
            filter: {email},
            update: {
                confirmEmail: new Date(),
                $unset: {confirmEmailOtp: true}
            },
        });
        
       return res.status(200).json({
       message: "User confirmed successfully",
       data: { user } 
      });
    }
}

export default new AuthenticationService();
