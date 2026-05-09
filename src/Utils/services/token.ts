import jwt from "jsonwebtoken";
import { RolrEnum, SignatureEnum } from "../enumes/user.enum";
import { 
    TOKEN_ACCESS_ADMIN_SECRET_KEY,
    TOKEN_REFRESH_ADMIN_SECRET_KEY,
    TOKEN_ACCESS_USER_SECRET_KEY,
    TOKEN_REFRESH_USER_SECRET_KEY,
    ACCESS_EXPIRES,
    REFRESH_EXPIRES
} from "../../Config/config.service";
import {v4 as uuid} from "uuid";
import { id } from "zod/v4/locales";

export class TokenService {
    constructor() {}
    
    sign = async (
        payload: object, 
        secret: string, 
        options?:jwt.SignOptions
    ): Promise<string> => {
        return jwt.sign(payload, secret, options);
    };

    verify = async (
        token: string, 
        secret: string,
    ): Promise<jwt.JwtPayload> => {
        return jwt.verify(token, secret) as jwt.JwtPayload;
    };

    getSignature = ({signatureLevel = SignatureEnum.USER }) => {
        let signature: {accessSignature: string; refreshSignature: string} = {
            accessSignature: "",
            refreshSignature: ""
        };
        
        switch (signatureLevel) {
            case SignatureEnum.ADMIN:
                signature.accessSignature = TOKEN_ACCESS_ADMIN_SECRET_KEY as string;
                signature.refreshSignature = TOKEN_REFRESH_ADMIN_SECRET_KEY as string;
                break;
            case SignatureEnum.USER:
                signature.accessSignature = TOKEN_ACCESS_USER_SECRET_KEY as string;
                signature.refreshSignature = TOKEN_REFRESH_USER_SECRET_KEY as string;
                break;
            default:
                signature.accessSignature = TOKEN_ACCESS_USER_SECRET_KEY as string;
                signature.refreshSignature = TOKEN_REFRESH_USER_SECRET_KEY as string;
                break;
        }
        
        return signature;
    };
    getNewLoginCredentials = async (user: {_id: string; role: RolrEnum}) => {
        const signature = await this.getSignature({
            signatureLevel:
              user.role != RolrEnum.ADMIN ? SignatureEnum.USER : SignatureEnum.ADMIN
        });

        const jwtid = uuid();
        const accessToken = await this.sign(
            { id: user._id, jti: jwtid },
             signature.accessSignature,
             {expiresIn: Number(ACCESS_EXPIRES)}
            );
        const refreshToken = await this.sign(
            { id: user._id, jti: jwtid },
             signature.refreshSignature,
             {expiresIn: Number(REFRESH_EXPIRES)}
            );
        return {accessToken, refreshToken};
    };
}
