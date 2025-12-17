import { Request, Response } from "express";
import {
	ChangePasswordBody,
	ChangePasswordSchema,
	LoginBody,
	LoginSchema,
	RegisterBody,
	RegisterSchema,
	UpdateBody,
	UpdateSchema,
} from "../../types/req-body";
import { User } from "../../model/frontend/user.models";
import { ApiErrorResponse, ApiSuccessResponse } from "../../lib/apiresonses";
import { getUserId, normalizeError } from "../../lib/util";
import { AuthRequest } from "../../middleware/auth-middleware";

export const signUp = async (
	req: Request<{}, {}, RegisterBody>,
	res: Response
) => {
	try {
		const { ...data } = req.body;

		const parseResult = RegisterSchema.safeParse(data);
		if (!parseResult.success) {
			const err = normalizeError(parseResult.error);
			return res
				.status(400)
				.json(new ApiErrorResponse("Validation Failed", false, err));
		}

		const existingUser = await User.findOne({
			email: parseResult.data.email,
		});
		if (existingUser) {
			return res.status(409).json(
				new ApiErrorResponse("Email Already exist", false, {
					email: "Email already exist",
				})
			);
		}

		const user = await User.create(parseResult.data);
		if (!user) {
			return res
				.status(409)
				.json(new ApiErrorResponse("Failed To Create User", false));
		}

		return res
			.status(201)
			.json(
				new ApiSuccessResponse(
					true,
					"User Created Successfully",
					user.toJSON()
				)
			);
	} catch (error) {
		console.error("addUser error:", error);
		return res.status(500).json(
			new ApiErrorResponse("Internal Server Error", false, {
				details: (error as Error).message,
			})
		);
	}
};

export const loginUser = async (
	req: Request<{}, {}, LoginBody>,
	res: Response
) => {
	try {
		const { ...data } = req.body;

		const parsedResult = LoginSchema.safeParse(data);
		if (!parsedResult.success) {
			const err = normalizeError(parsedResult.error);
			return res
				.status(400)
				.json(new ApiErrorResponse("Validation Failed", false, err));
		}

		const user = await User.findOne({ email: data.email });
		if (!user) {
			return res
				.status(404)
				.json(new ApiErrorResponse("User Not Found", false));
		}
		const isPasswordValid = await user.comparePassword(data.password);
		if (!isPasswordValid) {
			return res
				.status(401)
				.json(new ApiErrorResponse("Invalid Credentials", false));
		}
		const token = user.generateAuthToken();
		return res.status(200).json(
			new ApiSuccessResponse(true, "Login Successful", {
				token,
				user: { id: user._id, role: user.role, email: user.email },
			})
		);
	} catch (error) {
		console.error("loginUser error:", error);
		return res.status(500).json(
			new ApiErrorResponse("Internal Server Error", false, {
				details: (error as Error).message,
			})
		);
	}
};

export const LogoutUser = async (req: Request, res: Response) => {
	return res
		.status(200)
		.json(new ApiSuccessResponse(true, "Logout Successful"));
};

export const getUser = async (req: AuthRequest, res: Response) => {
	try {
		const userId = req.user;
		const { id } = getUserId(userId);
		const user = await User.findById(id, { password: 0 });
		if (!user) {
			return res
				.status(404)
				.json(new ApiErrorResponse("User Not Found", false));
		}
		return res
			.status(200)
			.json(
				new ApiSuccessResponse(true, "User retrieved Succesfull", user)
			);
	} catch (error) {
		console.error("loginUser error:", error);
		return res.status(500).json(
			new ApiErrorResponse("Internal Server Error", false, {
				details: (error as Error).message,
			})
		);
	}
};

export const updateUser = async (req: AuthRequest, res: Response) => {
	try {
		const { ...data }: UpdateBody = req.body;
		const parsedResult = UpdateSchema.safeParse(data);
		if (!parsedResult.success) {
			const err = normalizeError(parsedResult.error);
			return res
				.status(400)
				.json(new ApiErrorResponse("Validation Failed", false, err));
		}
		const userId = req.user;
		const { id } = getUserId(userId);
		data.fullName = `${data.firstName} ${data.lastName}`;
		const user = await User.findByIdAndUpdate(
			{ _id: id },
			{ $set: data },
			{ new: true, projection: { password: 0 } }
		);
		if (!user) {
			return res
				.status(404)
				.json(new ApiErrorResponse("User Not Found", false));
		}
		return res
			.status(200)
			.json(
				new ApiSuccessResponse(true, "User Updated Successfully", user)
			);
	} catch (error) {
		return res.status(500).json(
			new ApiErrorResponse("Internal Server Error", false, {
				details: (error as Error).message,
			})
		);
	}
};

export const changePassword = async (req: AuthRequest, res: Response) => {
	try {
		const { ...data }: ChangePasswordBody = req.body;
		const userId = req.user;
		const { id } = getUserId(userId);
		const parsedResult = ChangePasswordSchema.safeParse(data);
		if (!parsedResult.success) {
			const err = normalizeError(parsedResult.error);
			return res
				.status(400)
				.json(new ApiErrorResponse("Validation Err", false, err));
		}
		const { confirmPassword, password } = parsedResult.data;
		if (password !== confirmPassword) {
			return res.status(400).json(
				new ApiErrorResponse("Password did not Match", false, {
					confirmPassword: "Confirm Password did not Match",
				})
			);
		}
		const user = await User.findById(id);
		if (!user) {
			return res
				.status(404)
				.json(new ApiErrorResponse("User Not Found", false));
		}
		// const isMatch = await user.comparePassword(oldPassword);
		// if (isMatch) {
		// 	return res
		// 		.status(400)
		// 		.json(
		// 			new ApiErrorResponse(
		// 				"Password cannot be the Old password",
		// 				false
		// 			)
		// 		);
		// }
		const isSame = await user.comparePassword(confirmPassword);
		if (isSame) {
			return res
				.status(400)
				.json(
					new ApiErrorResponse(
						"Password cannot be the previous password",
						false
					)
				);
		}
		user.password = password;
		await user.save();
		return res
			.status(200)
			.json(
				new ApiSuccessResponse(true, "Password Updated Successfully")
			);
	} catch (error) {
		return res.status(500).json(
			new ApiErrorResponse("Internal Server Error", false, {
				details: (error as Error).message,
			})
		);
	}
};
