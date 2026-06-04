import {  Request, Response,  } from "express";
import { ConfirmEmailDto, LoginDto, SignupDto } from "./auth.dto";
import { UserModel } from "../../DB/Models/user.model";
import { UserRepository } from "../../DB/repostiories/user.repo";
import { BadRequestException, ConflictException, NotFoundException } from "../../Utils/response/error.response";
import { compareHash, generateHash } from "../../Utils/security/hash";
import { generateOTP } from "../../Utils/generate.otp";
import { TokenService } from "../../Utils/services/token";
import { LogoutTypeEnum, ProviderEnum } from "../../Utils/enumes/user.enum";
import { set, revokeTokenKey, addFCM, getFCMs } from "../../DB/redis.service";
import { ACCESS_EXPIRES, CLIENT_ID } from "../../Config/config.service";
import { OAuth2Client } from "google-auth-library";
import { notification } from "../../Utils/services/notification.service";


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
                password,
                phone,
                confirmEmailOtp: await generateHash(otp)
            }
        ],
            options: {validateBeforeSave: true}
        });
        // await emailEvents.emit("confirmEmail", {to: email, username, otp});
       return res.status(201).json({
       message: "User created successfully",
       data: { user } 
      });
    };
    login = async (req: Request, res: Response):Promise<Response> => {
        const {  email, password, FCM }: LoginDto =  req.body;
       const user = await this._userRepo.findOne({
        filter: {email, confirmEmail: {$exists: true}}
       });
       if (!user) throw new NotFoundException(" User Not Found Or Not Confirmed");
       if (!compareHash(password, user?.password as string)) throw new BadRequestException(" Invalid Email Or Password");
       if (FCM){
        await addFCM(user._id, FCM);
        const tokens = await getFCMs(user._id);
        if(tokens?.length) {
            await notification.sendNotifications({
                tokens,
                data:{title: "Login", body:`New Login at ${Date.now()}`}
            });
        }
    }
       const credentials = await this._tokenService.getNewLoginCredentials(user as any,);
       return res.status(201).json({
       message: "User logged in successfully",
       data: { credentials } 
      });
    };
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
    };
    logoutWithRedius = async( req:Request, res: Response):Promise<Response> => {
        const {flag} = req.body;
        let status = 200;
        switch(flag) {
            case LogoutTypeEnum.LOGOUT:
                await set({
                key: revokeTokenKey({
                  userId:req.decoded.id,
                  jti:req.decoded.jti
                }),
                value: req.decoded.jti,
                ttl: Number(ACCESS_EXPIRES),
            });
            status = 201;
            break;

            case LogoutTypeEnum.LOGOUT_FORM_ALL:
            await this._userRepo.updateOne({filter:{_id:req.decoded.id}, update:{
                changeCredentialsTime: Date.now(),

            }})
            status = 200;
            break;
        }
    return res.status(status).json({message:"Logout Successuflly"})
    }
    verifyGoogleAccount = async ({idToken}: {idToken: string}) => {
      const client = new OAuth2Client();
      const ticket = await client.verifyIdToken({
        idToken,
        audience: CLIENT_ID,  
      });
      const payload = ticket.getPayload();
      return payload;
    };
    
    loginWithGoogle = async (req:Request, res:Response):Promise<Response> => {
        const { idToken } = req.body;
        
       const { email, picture, given_name, family_name, email_verified }: any =
        await this.verifyGoogleAccount({ idToken });
    
    
      if (!email_verified) throw new BadRequestException("Email not verified");
    
      const user = await this._userRepo.findOne({ filter: { email },  });
      if (user) {
        //logic
      if (user.provider === ProviderEnum.GOOGLE) {
        const credentials = await this._tokenService.getNewLoginCredentials( user as any );
        return res.status(201).json({message:"Login Successfully", data:{credentials}})
       }
      }
      const newUser = await this._userRepo.create({
        data :[
          {
        firstName : given_name,
        lastName : family_name,
        email,
        profilePic: picture,
        provider : ProviderEnum.GOOGLE,
        },
      ],
      });
      // create user
        const credentials = await this._tokenService.getNewLoginCredentials( newUser as any );
        return res.status(201).json({message:"Login Successfully", data:{credentials}})
       };
}

export default new AuthenticationService();
