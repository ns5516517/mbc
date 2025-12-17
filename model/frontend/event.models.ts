import { Schema } from "mongoose";
import { IEvent } from "../../types/modelTypes";
import mongoose from "mongoose";

const EventSchema = new Schema<IEvent>(
	{
		title: { type: String, required: true, trim: true },
		description: { type: String, required: true },
		category: { type: String, required: true },
		tags: { type: [String], default: [] },
		organizer: { type: String, required: true },
		startDate: { type: Date, required: true },
		endDate: { type: Date, required: true },
		startTime: { type: String },
		endTime: { type: String },
		venue: {
			name: { type: String, required: true },
			address: { type: String, required: true },
			city: { type: String, required: true },
			state: { type: String },
			country: { type: String, required: true },
			postalCode: { type: String },
		},
		totalTickets: { type: Number, required: true },
		availableTickets: { type: Number, required: true },
		price: { type: Number, required: true },
		currency: { type: String, required: true, default: "USD" },
		image: { type: String, default: null },
		status: {
			type: String,
			enum: ["draft", "published", "cancelled"],
			default: "draft",
		},
		createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
		attendees: [{ type: Schema.Types.ObjectId, ref: "User" }],
	},
	{
		timestamps: true,
	}
);

export const Event = mongoose.model<IEvent>("Event", EventSchema);
