import { Request, Response } from "express";
import { AuthRequest } from "../../middleware/auth-middleware";
import { getUserId, normalizeError } from "../../lib/util";
import {
	EventBody,
	EventSchema,
	EventUpdateBody,
	EventUpdateSchema,
} from "../../types/req-body";
import { ApiErrorResponse, ApiSuccessResponse } from "../../lib/apiresonses";
import { Event } from "../../model/frontend/event.models";
import { isObjectIdOrHexString } from "mongoose";

export const eventListing = async (req: Request, res: Response) => {
	try {
		const { ...query } = req.query;
		const events = await Event.find();
		return res
			.status(200)
			.json(new ApiSuccessResponse(true, "Events retrieved Succesfully", events));
	} catch (error) {
		return res.status(500).json(
			new ApiErrorResponse("Internal Server Error", false, {
				details: (error as Error).message,
			})
		);
	}
};

export const addEvent = async (req: AuthRequest, res: Response) => {
	try {
		const { ...data }: EventBody = req.body;
		const parsedResult = EventSchema.safeParse(data);
		if (!parsedResult.success) {
			const err = normalizeError(parsedResult.error);
			return res
				.status(400)
				.json(new ApiErrorResponse("Validation Error", false, err));
		}
		const userId = req.user;
		const { id } = getUserId(userId);
		const safeData = { ...parsedResult.data, createdBy: id };
		const event = await Event.create(safeData);
		if (!event) {
			return res
				.status(400)
				.json(new ApiErrorResponse("Failed to create Event", false));
		}
		return res
			.status(201)
			.json(
				new ApiSuccessResponse(
					true,
					"Event created Successfully",
					event
				)
			);
	} catch (error) {
		return res.status(500).json(
			new ApiErrorResponse("Internal Server Error", false, {
				details: (error as Error).message,
			})
		);
	}
};

export const readEvent = async (
	req: Request<{ id: string }>,
	res: Response
) => {
	try {
		const { id } = req.params;
		if (!id) {
			return res
				.status(400)
				.json(new ApiErrorResponse("Event ID is required", false));
		}
		if (!isObjectIdOrHexString(id)) {
			return res
				.status(400)
				.json(new ApiErrorResponse("Invalid ID format", false));
		}
		const event = await Event.findById(id)
			.populate("createdBy", "firstName lastName email role")
			.populate("attendees", "firstName lastName email");
		if (!event) {
			return res
				.status(404)
				.json(new ApiErrorResponse("Event Not Found", false));
		}
		return res
			.status(200)
			.json(
				new ApiSuccessResponse(true, "Event Found successfully", event)
			);
	} catch (error) {
		return res.status(500).json(
			new ApiErrorResponse("Internal Server Error", false, {
				details: (error as Error).message,
			})
		);
	}
};

export const deleteEvent = async (req: Request, res: Response) => {
	try {
		const { id } = req.params;
		if (!id) {
			return res
				.status(400)
				.json(new ApiErrorResponse("Event ID is required", false));
		}
		if (!isObjectIdOrHexString(id)) {
			return res
				.status(400)
				.json(new ApiErrorResponse("Invalid ID format", false));
		}
		const event = await Event.findByIdAndDelete(id);
		if (!event) {
			return res
				.status(404)
				.json(
					new ApiErrorResponse(
						"Failed to delete One or Event not found",
						false
					)
				);
		}
		return res
			.status(200)
			.json(
				new ApiSuccessResponse(
					true,
					"Event Deleted Successfully",
					event
				)
			);
	} catch (error) {
		return res.status(500).json(
			new ApiErrorResponse("Internal Server Error", false, {
				details: (error as Error).message,
			})
		);
	}
};

export const updateEvent = async (req: AuthRequest, res: Response) => {
	try {
		const eventId  = (req.params as { id: string }).id;
		if (!eventId) {
			return res
				.status(400)
				.json(new ApiErrorResponse("Event ID is required", false));
		}
		if (!isObjectIdOrHexString(eventId)) {
			return res
				.status(400)
				.json(new ApiErrorResponse("Invalid ID format", false));
		}
		const { ...data }: EventUpdateBody = req.body;
		const parsedResult = EventUpdateSchema.safeParse(data);
		if (!parsedResult.success) {
			const err = normalizeError(parsedResult.error);
			return res
				.status(400)
				.json(new ApiErrorResponse("Validation Failed", false, err));
		}
		// const userId = req.user;
		// const { id } = getUserId(userId);
		const safeData = parsedResult.data;
		const event = await Event.findOneAndUpdate(
			{ _id: eventId },
			{ $set: safeData },
			{ new: true }
		);
		if (!event) {
			return res
				.status(404)
				.json(
					new ApiErrorResponse(
						"Event not Found or Failed to Update Event",
						false
					)
				);
		}
		// ============ OwnerShip check if want uncomment this ============
		// if (id !== event.createdBy.toString()) {
		// 	return res
		// 		.status(400)
		// 		.json(
		// 			new ApiErrorResponse(
		// 				"You are not one who created this Event , so you cannot update this Event",
		// 				false
		// 			)
		// 		);
		// }
		return res
			.status(200)
			.json(new ApiSuccessResponse(true, "Event Updated Successfully", event));
	} catch (error) {
		return res.status(500).json(
			new ApiErrorResponse("Internal Server Error", false, {
				details: (error as Error).message,
			})
		);
	}
};
