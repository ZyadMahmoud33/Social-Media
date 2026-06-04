import { Types } from "mongoose";
import { redisClient } from "./redis.connection";

interface TokenParams {
    userId: string | number;
}

interface RevokeTokenParams extends TokenParams {
    jti: string;
}

interface RedisSetParams {
    key: string;
    value: any;
    ttl?: number | null;
}

interface RedisUpdateParams {
    key: string;
    value: any;
    ttl?: number | null;
}

interface RedisExpireParams {
    key: string;
    ttl?: number;
}

export const revokeTokenKeyPrefix = ({ userId }: TokenParams) =>{
    return `user:revokeToken:${userId}`;
};

export const revokeTokenKey = ({userId, jti}: RevokeTokenParams): string =>{
    return `${revokeTokenKeyPrefix({userId})}:${jti}`;
}

// set a key-value pair in Redis
export const set = async ({key, value, ttl = null}: RedisSetParams):Promise<string | null> => {
    try {
        const data = typeof value != "string" ? JSON.stringify(value) : value;
        if(ttl) {
             return await redisClient.set(key, data,{
                expiration: {
                    type: 'EX',
                    value: ttl
                },
            });
        } else{
            return await redisClient.set(key, data);
        }
    }
    catch (error) {
        console.log("Redis Set Erorr", error);
        return null;
    }
};

// get a key-value pair in Redis
export const get = async ({key}: {key: string}):Promise<string | null> => {
    try {
        const data = await redisClient.get(key);
        return data;
    }
    catch (error) {
        console.log("Redis Get Erorr", error);
        return null;
    }
};

// update a key-value pair in Redis
export const update = async ({key, value, ttl = null}: RedisUpdateParams): Promise<string | boolean | null> => {
    try {
        const isExists = await redisClient.exists(key);
        if(!isExists) return false;
        const data = typeof value != "string" ? JSON.stringify(value) : value;
        if(ttl) {
             return await redisClient.set(key, data,{
                expiration: {
                    type: 'EX',
                    value: ttl
                },
            });
        } else{
            return await redisClient.set(key, data);
        }  
    }
    catch (error) {
        console.log("Redis Update Erorr", error);
        return null;
    }
};

// delete a key-value pair in Redis
export const del = async ({key}:{key: string}): Promise<number | boolean | null> => {
    try {
        const isExists = await redisClient.exists(key);
        if(!isExists) return false;
        return await redisClient.del(key);
    }
    catch (error) {
        console.log("Redis Delete Erorr", error);
        return null;
        }
};

// expire
export const expire = async ({key, ttl}: RedisExpireParams): Promise<boolean | number | null> => {
    try {
        const isExists = await redisClient.exists(key);
        if(!isExists) return false;
        return await redisClient.expire(key, ttl || 0);
    }
    catch (error) {
        console.log("Redis Expire Erorr", error);
        return null;
        }
};

// ttl 
export const ttl = async ({key}: {key: string}): Promise<boolean | number | null> => {
    try {
        const isExists = await redisClient.exists(key);
        if(!isExists) return false;
        return await redisClient.ttl(key);
    }
    catch (error) {
        console.log("Redis TTL Erorr", error);
        return null;
        }
};

// keys pattern
export const keys = async ({pattern}: {pattern: string}): Promise<string[] | null> => {
    try {
        return await redisClient.keys(pattern);
    }
    catch (error) {
        console.log("Redis Keys Erorr", error);
        return null;
        }
};

export const incr = async ({ key }: { key: string }): Promise<number | boolean | null> => {
    try {
        return await redisClient.incr(key);
    } catch (error) {
        console.log("Redis INCR Error", error);
        return null;
    }
};

export const FCM_key = (userId:Types.ObjectId | string) =>{
    return `user:FCM:${userId.toString()}`;
};

export const addFCM = async (userId:Types.ObjectId | string, FCMToken:string) =>{
    return await redisClient.sAdd(FCM_key(userId), FCMToken);
};

export const removeFCM = async (userId:Types.ObjectId | string, FCMToken:string) =>{
    return await redisClient.sRem(FCM_key(userId), FCMToken);
};

export const getFCMs = async (userId:Types.ObjectId | string) =>{
    return await redisClient.sMembers(FCM_key(userId));
};
