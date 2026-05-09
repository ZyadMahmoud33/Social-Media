import { NextFunction, Request, Response } from "express";
import { BadRequestException } from "../response/error.response";


type IpRequestsData = {
    count: number;
    startTime: number;
}

// 192.168.1.1  --> { count, startTime}
const ipRequests: Record<string, IpRequestsData> = {};

// Array of blocked IPs
const blockedIps: Set<string> = new Set();

// Map of unblock timers
const unblockTimers: Map<string, NodeJS.Timeout> = new Map();

// Rate limit
const RATE_LIMIT = 100;
// 5 minutes in milliseconds
const WINDOW = 5 * 60 * 1000;


export const customRateLimiter = (
    req: Request, res: Response, next: NextFunction): Response | void => {
    const ip = req.ip ;
    if(!ip) {
        throw new BadRequestException("IP address not found");
    }
    const currentTime = Date.now();

    if(blockedIps.has(ip)) {
        return res.status(403).json({ 
            message: "Blocked Ip , Please try again later" });
    }

    if (!ipRequests[ip]) {
        ipRequests[ip] = {
            count: 1,
            startTime: currentTime
        };
        return next();
    }

    const diff = currentTime - ipRequests[ip].startTime;

    // 5 min

    if (diff >= WINDOW) {
        ipRequests[ip].count++;

        if (ipRequests[ip].count >= RATE_LIMIT) {
            blockedIps.add(ip);
           
        if (!unblockTimers.has(ip)) {
            // Set timer to unblock IP after 5 minutes
            const timer = setTimeout(() => {
                blockedIps.delete(ip);
                unblockTimers.delete(ip);
            }, WINDOW);
            unblockTimers.set(ip, timer);
        }
            return res.status(429).json({ 
                message: "Too many requests, you are blocked for 5 minutes please try again later" });
        }
    }else{
        // Reset Window
        ipRequests[ip] = {
            count: 1,
            startTime: currentTime
        }
    }
    
    return next();
    
}
