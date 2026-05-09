import { CorsOptions } from "cors";
import { WHITE_LIST } from "../../Config/config.service";

const whiteList: string[] = WHITE_LIST;


export const corsOptions: CorsOptions = {
    origin: (origin, callback) => {
        // POSTMAN || CURL
        if (!origin) return callback(null, true);
        // origin of request
        if (whiteList.includes(origin)) return callback(null, true);
        return callback(new Error('Not allowed by CORS'));
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
};

