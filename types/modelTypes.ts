import { Types } from "mongoose";
import { Document, ObjectId } from "mongoose";

export interface IEvent {
	title: string;
	description: string;
	category: string;
	tags?: string[];
	organizer: string;
	startDate: Date;
	endDate: Date;
	startTime: string;
	endTime: string;
	venue: {
		name: string;
		address: string;
		city: string;
		state?: string;
		country: string;
		postalCode?: string;
	};
	totalTickets: number;
	availableTickets: number;
	price: number;
	currency: string;
	image?: string;
	status: "draft" | "published" | "cancelled";
	createdBy: Types.ObjectId;
	attendees: Types.ObjectId[];
	createdAt?: Date;
	updatedAt?: Date;
}

export interface IBooking extends Document {
	eventId: ObjectId;
	userId: ObjectId;
	tickets: number;
	totalPrice: number;
	subTotalPrice: number;
	status?: "pending" | "booked" | "refund" | "cancelled";
	paymentID?: string | null;
	createdAt?: Date;
	updatedAt?: Date;
}

export interface IUser extends Document {
	fullName?: string;
	firstName: string;
	lastName: string;
	email: string;
	password: string;
	role: "admin" | "user";
	gender: "Male" | "Female";
	dob: string;
	phone: number;
	countryCode: string;
	nat?: string;
	city?: string;
	state?: string;
	country?: string;
	avatar?: string;
	createdAt?: Date;
	updatedAt?: Date;
	comparePassword(candidatePassword: string): Promise<boolean>;
	generateAuthToken(): string;
}
