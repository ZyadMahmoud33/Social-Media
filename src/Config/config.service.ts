import path from "path";
import dotenv from "dotenv";

dotenv.config({ path: path.resolve("./src/config/.env.dev") });


function getEnv(key: string): string {
    const value = process.env[key];
    if (!value) {
        throw new Error(`Missing Env variable ${key}`);
    }
    return value;
}


export const PORT = getEnv("PORT");
export const DB_URL = getEnv("DB_URL");
export const REDIS_URI = getEnv("REDIS_URI");
export const SALT = getEnv("SALT");
export const ENCRYPTION_KEY = getEnv("ENCRYPTION_KEY");
// Tokens
export const TOKEN_ACCESS_USER_SECRET_KEY = getEnv("TOKEN_ACCESS_USER_SECRET_KEY");
export const TOKEN_REFRESH_USER_SECRET_KEY = getEnv("TOKEN_REFRESH_USER_SECRET_KEY");
// Admin Tokens
export const TOKEN_ACCESS_ADMIN_SECRET_KEY = getEnv("TOKEN_ACCESS_ADMIN_SECRET_KEY");
export const TOKEN_REFRESH_ADMIN_SECRET_KEY = getEnv("TOKEN_REFRESH_ADMIN_SECRET_KEY");
// Expiration
export const ACCESS_EXPIRES = getEnv("ACCESS_EXPIRES");
export const REFRESH_EXPIRES = getEnv("REFRESH_EXPIRES");
// Environment
export const NODE_ENV = getEnv("NODE_ENV");

// Social Login
export const CLIENT_ID = getEnv("CLIENT_ID");

// Sending Emails
export const USER_EMAIL = getEnv("USER_EMAIL");
export const USER_PASSWORD = getEnv("USER_PASSWORD");

// WHITE_LIST
export const WHITE_LIST = getEnv("WHITE_LIST").split(",");
