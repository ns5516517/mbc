import { JwtPayload } from "jsonwebtoken";
import { ZodError } from "zod";

export const normalizeError = (error: ZodError): Record<string, string> => {
	const vErr: Record<string, string> = {};
	for (const issue of error.issues) {
		const key = (issue.path[0] as string) || "body";
		vErr[key] = issue.message;
	}
	return vErr;
};

export const getUserId = (
	userId: string | JwtPayload | undefined
): { id: string; role: string } => {
	let id: string = "";
	let role: string = "user"; // default role

	if (typeof userId === "object" && userId !== null) {
		if ("id" in userId) id = String(userId.id);
		if ("role" in userId) role = String(userId.role);
	} else if (typeof userId === "string") {
		id = userId;
	}

	return { id, role };
};
