import jwt from "jsonwebtoken";
import { asyncHandler } from "./asyncHandler.js";

const JWT_SECRET = process.env.JWT_SECRET || "dev_secret_key";

const isAuthenticated = asyncHandler(async (req, res, next) => {
    const token = req.cookies.token;
    if (!token) {
        return res.status(401).json({ message: "Not authenticated" });
    }
    
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(401).json({ message: "Invalid token" });
    }
});

export { isAuthenticated };

