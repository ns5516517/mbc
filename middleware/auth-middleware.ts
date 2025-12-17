import { NextFunction, Request, Response } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import { ApiErrorResponse } from "../lib/apiresonses";

export interface AuthRequest extends Request {
	user?: { id: string; role: string } | JwtPayload;
}

/**
 * Middleware to authenticate user and optionally restrict by roles.
 * @param allowedRoles - array of roles that can access the route. If empty, any authenticated user can access.
 */

const authorize =
	(allowedRoles: string[] = []) =>
	async (req: AuthRequest, res: Response, next: NextFunction) => {
		try {
			const authHeader = req.headers.authorization;

			if (!authHeader || !authHeader.startsWith("Bearer ")) {
				return res.status(401).json({
					status: false,
					message: "Access denied. No token provided.",
				});
			}

			const token = authHeader.split(" ")[1];
			if (!token) {
				return res.status(401).json({
					status: false,
					message: "Access denied. Invalid token format.",
				});
			}

			const secretKey = process.env.JWT_SECRET;
			if (!secretKey) {
				throw new Error("JWT secret key not configured");
			}

			const decoded = jwt.verify(token, secretKey) as
				| { id: string; role: string }
				| JwtPayload;
			req.user = { id: decoded.id, role: decoded.role };

			if (
				allowedRoles.length > 0 &&
				!allowedRoles.includes(decoded.role)
			) {
				return res
					.status(403)
					.json(
						new ApiErrorResponse(
							"Forbidden, You do not have permission to access this resource",
							false
						)
					);
			}

			next();
		} catch (error: any) {
			return res.status(401).json({
				status: false,
				message:
					error.name === "TokenExpiredError"
						? "Session expired. Please log in again."
						: "Invalid token.",
			});
		}
	};

export default authorize;
