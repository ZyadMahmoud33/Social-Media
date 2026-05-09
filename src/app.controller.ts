import express, { Express, Request, Response, NextFunction } from "express";
import cors from "cors";
import helmet from "helmet";
import { AuthRouter, UserRouter, PostRouter, CommentsRouter } from "./Moudules";
import { globalErrorHandler, NotFoundException } from "./Utils/response/error.response";
import { corsOptions } from "./Utils/cors/cors.utils";
import { customRateLimiter } from "./Utils/rateLimiter/rateLimiter";
import connectDB from "./DB/connection";




export const bootstrap = async () => {
const app: Express = express();
const PORT: number | string = 3000;
app.use(express.json(), cors(corsOptions), helmet(), customRateLimiter);
// call bootstrap function
app.get("/", (req: Request, res: Response, next: NextFunction): Response => {
    return res.status(200).json({
        message: "Welcome to Social Media API"
    });
});

await connectDB();

app.use("/api/auth", AuthRouter);
app.use("/api/user", UserRouter);
app.use("/api/post", PostRouter);
app.use("/api/comments", CommentsRouter);




app.use(globalErrorHandler)

app.use("/*dummy", (req: Request, res: Response): Response => {
    throw new NotFoundException(" Not Found Handler!!");
});

app.listen(PORT, () => {
    console.log(`Server is running on port http://127.0.0.1:${PORT}`);
});
}
