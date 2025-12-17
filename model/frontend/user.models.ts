import mongoose, { Schema } from "mongoose";
import { IUser } from "../../types/modelTypes.js";
import * as bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const UserSchema = new Schema<IUser>(
	{
		fullName: {
			type: String,
		},
		firstName: {
			type: String,
			required: true,
			trim: true,
		},
		lastName: {
			type: String,
			required: true,
			trim: true,
		},
		role: {
			type: String,
			enum: ["admin", "user"],
			default: 'user'
		},
		email: {
			type: String,
			required: true,
			unique: true,
			lowercase: true,
			trim: true,
		},
		password: {
			type: String,
			required: true,
			minlength: 6,
		},
		gender: {
			type: String,
			enum: ["Male", "Female"],
			default: null,
		},
		avatar: {
			type: String,
			default: null,
		},
		dob: {
			type: String,
			default: null,
		},
		phone: {
			type: Number,
			default: null,
		},
		countryCode: {
			type: String,
			default: null,
		},
		nat: {
			type: String,
			default: null,
		},
		city: {
			type: String,
			default: null,
		},
		state: {
			type: String,
			default: null,
		},
		country: {
			type: String,
			default: null,
		},
	},
	{
		timestamps: true,
	}
);

UserSchema.pre("save", async function (next) {
	if (!this.isModified("password")) {
		return next();
	}
	try {
		const salt = await bcrypt.genSalt(10);
		this.password = await bcrypt.hash(this.password, salt);
		next();
	} catch (error: any) {
		next(error);
	}
});

UserSchema.pre("save", async function (next) {
	this.fullName = `${this.firstName} ${this.lastName}`;
	next();
});

UserSchema.methods.generateAuthToken = function () {
	const token = jwt.sign(
		{
			id: this._id,
			role: this.role
		},
		process.env.JWT_SECRET as string,
		{
			expiresIn: "1d",
			algorithm: "HS256",
		}
	);
	return token;
};

UserSchema.methods.comparePassword = async function (plainPassword: string) {
	return await bcrypt.compare(plainPassword, this.password);
};

export const User = mongoose.model<IUser>("User", UserSchema);
