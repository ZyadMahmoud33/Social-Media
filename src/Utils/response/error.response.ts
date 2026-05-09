import { error } from "console";
import  {  Request, Response, NextFunction } from "express";



export interface IError extends Error {
    message: string;
    statusCode: number;
    error: string;
}
    

export class ApplicationErrors extends Error implements IError {
    constructor(
        message: string, 
        options?: ErrorOptions, 
        public statusCode: number = 400, 
        public error: string = "Bad Request"
    ) {
        super(message, options);
        this.name = this.constructor.name;
    }
}


export class BadRequestException extends ApplicationErrors {
    constructor(
        message: string, 
        options?: ErrorOptions
    ) {
        super(message, options, 400);
    }
}

export class NotFoundException extends ApplicationErrors {
    constructor(
        message: string, 
        options?: ErrorOptions
    ) {
        super(message, options, 404);
    }
}

export class UnauthorizedException extends ApplicationErrors {
    constructor(
        message: string, 
        options?: ErrorOptions
    ) {
        super(message, options, 401);
    }
}

export class ConflictException extends ApplicationErrors {
    constructor(
        message: string, 
        options?: ErrorOptions
    ) {
        super(message, options, 409);
    }
}


export class ForbiddenException extends ApplicationErrors {
    constructor(
        message: string, 
        options?: ErrorOptions
    ) {
        super(message, options, 403);
    }
}



export const globalErrorHandler = (
    err: IError, 
    req: Request, 
    res: Response, 
    next: NextFunction
) => {
    res.status(err.statusCode || 500)
    .json({message: err.message || "Something went wrong", stack: err.stack, cause: err.cause});
}

