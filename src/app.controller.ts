import express, { Express, Request, Response } from "express";
import cors from "cors";
import helmet from "helmet";
import { AuthRouter, UserRouter, PostRouter } from "./Moudules";
import { globalErrorHandler, NotFoundException } from "./Utils/response/error.response";
import { corsOptions } from "./Utils/cors/cors.utils";
import { customRateLimiter } from "./Utils/rateLimiter/rateLimiter";
import connectDB from "./DB/connection";
import { redisConnection } from "./DB/redis.connection";
import { notification } from "./Utils/services/notification.service";
import { GraphQLBoolean, GraphQLFloat, GraphQLInputObjectType, GraphQLInt, GraphQLNonNull, GraphQLObjectType, GraphQLSchema, GraphQLString } from "graphql";
import { createHandler } from "graphql-http/lib/use/express";



export const bootstrap = async () => {
const app: Express = express();
const PORT: number | string = 3000;
app.use(express.json(), cors(corsOptions), helmet(), customRateLimiter);
// call bootstrap function


notification;
app.post("/send-notification" , (req:Request , res:Response) => {
   notification.sendNotification({
    token:req.body.token,
     data:{title:"First Notification", body:"Body Of Notification"},
   });
   res.status(200).json({message:"Notification sent successfully"});
});

app.get("/", (req: Request , res: Response):Response => {
    return res.status(200).json({message: "Hello From REST APIs"})
});

const Schema = new GraphQLSchema({
    query: new GraphQLObjectType({
        name: "RootQueryType",
        description: "First description optional",
        fields: {
            sayHi: {
                type: new GraphQLNonNull(GraphQLString),
                resolve () {
                    return "Hello GraphQl API"
                },
            },
            hello : {
                type: new GraphQLObjectType({
                    name: "Hello",
                    description: "Second description optional",
                    fields: {
                        sayHi2: {
                            type: GraphQLFloat,
                            resolve () {
                                return 22.5;
                            }
                        },
                        sayHi3: {
                            type: GraphQLString,
                            resolve () {
                                return "Hello From HiSay3";
                            }
                        },
                    },
                }),
                resolve () {
                    return 1200;
                },
            },
        },
    }),
    mutation: new GraphQLObjectType({
        name: "GraphQlMutation",
        description: "Mutation Description",
        fields: {
            welcome: {
                type: new GraphQLObjectType({
                    name: "welcome",
                    description: "Welcome Mutation",
                    fields: {
                        message: {
                            type: new GraphQLNonNull(GraphQLString),
                        },
                    },
                }),
                resolve : (): { message: string } => {
                    return {
                        message: "Welcome to GraphQl"
                    };
                },
            },
            welcome2 : {
                type: new GraphQLNonNull(GraphQLString),
                args: {
                    search:{
                        type: new GraphQLNonNull(GraphQLString),
                        description: "Search Key",
                    },
                    name:{
                        type: new GraphQLNonNull(GraphQLString),
                        description: "Name Key",
                    },
                    data: {
                        type: new GraphQLInputObjectType({
                            name:"inputs",
                            fields: {
                                match: {
                                    type: new GraphQLNonNull(GraphQLBoolean)
                                },
                            },
                        }),
                    },
                },  
                resolve: (parent:unknown , args: any)=>{
                  console.log(args);
                  return "Hello Welcome 2 Arguments";
                }
            },
        },
    }),
});

app.all("/graphql", createHandler({ schema: Schema }))

await connectDB();
await redisConnection();
app.use("/api/auth", AuthRouter);
app.use("/api/user", UserRouter);
app.use("/api/post", PostRouter);



app.use(globalErrorHandler)

app.use("/*dummy", (req: Request, res: Response): Response => {
    throw new NotFoundException(" Not Found Handler!!");
});

app.listen(PORT, () => {
    console.log(`Server is running on port http://127.0.0.1:${PORT}`);
});
}
