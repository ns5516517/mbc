import mongoose, { Schema } from "mongoose";
import { IBooking } from "../../types/modelTypes.js";

const BookingSchema = new Schema<IBooking>(
	{
		eventId: {
			type: Schema.Types.ObjectId,
			required: true,
			ref: "Event",
		},
		userId: {
			type: Schema.Types.ObjectId,
			required: true,
			ref: "User",
		},
		status: {
			type: String,
			enum: ["pending", "booked", "refund", "cancelled"],
			default: "pending",
		},
		tickets: {
			type: Number,
			required: true,
			default: 1,
		},
		subTotalPrice: {
			type: Number,
			required: true,
			default: 0,
		},
		totalPrice: {
			type: Number,
			required: true,
			default: 0,
		},
		paymentID: {
			type: String,
			default: null,
		},
	},
	{ timestamps: true }
);

export const Booking = mongoose.model<IBooking>("Booking", BookingSchema);
