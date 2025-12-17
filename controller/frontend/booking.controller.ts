import { Request, Response } from "express";
import { ApiErrorResponse, ApiSuccessResponse } from "../../lib/apiresonses";
import { BookingBody, BookingSchema } from "../../types/req-body";
import { AuthRequest } from "../../middleware/auth-middleware";
import { getUserId, normalizeError } from "../../lib/util";
import mongoose, { isObjectIdOrHexString } from "mongoose";
import { Booking } from "../../model/frontend/booking.models";
import { Event } from "../../model/frontend/event.models";
import { IEvent } from "../../types/modelTypes";

export const addBooking = async (req: AuthRequest, res: Response) => {
	try {
		const userId = req.user;
		const { id } = getUserId(userId);

		const { ...data }: BookingBody = req.body;
		const parsedResult = BookingSchema.safeParse(data);

		if (!parsedResult.success) {
			const err = normalizeError(parsedResult.error);
			return res
				.status(400)
				.json(new ApiErrorResponse("Validation Error", false, err));
		}

		if (!isObjectIdOrHexString(data.eventId)) {
			return res
				.status(400)
				.json(new ApiErrorResponse("Invalid ID Format", false));
		}

		const { eventId, status, tickets, paymentId } = parsedResult.data;
		const event = await Event.findById(eventId);

		if (!event) {
			return res
				.status(404)
				.json(new ApiErrorResponse("Event Not Found", false));
		}

		if (event.availableTickets < tickets) {
			return res
				.status(400)
				.json(new ApiErrorResponse("Not enough tickets", false));
		}

		if (event.endDate < new Date()) {
			return res
				.status(400)
				.json(
					new ApiErrorResponse(
						"Event has Expired , Maybe next time",
						false
					)
				);
		}

		const bookingData: BookingBody | Record<string, any> = {
			eventId,
			status,
			tickets,
			paymentId,
			totalPrice: event.price * tickets,
			subTotalPrice: event.price * tickets,
			userId: id,
		};

		const booking = await Booking.create(bookingData);
		if (!booking) {
			return res
				.status(400)
				.json(new ApiErrorResponse("Failed to create order", false));
		}

		await booking.populate({
			path: "eventId",
			select: "title startDate endDate venue price",
		});

		event.availableTickets -= tickets;
		event.attendees.push(new mongoose.Types.ObjectId(id));
		booking.status = "booked";
		await event.save();
		return res
			.status(201)
			.json(
				new ApiSuccessResponse(
					true,
					"Order created Successfully",
					booking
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

export const listing = async (req: AuthRequest, res: Response) => {
	try {
		const userId = req.user;
		const { id, role } = getUserId(userId);
		const filter: Record<string, any> =
			role === "admin" ? {} : { userId: id };
		const bookings = await Booking.find(filter)
			.populate(
				"eventId",
				"title startDate endDate organizer venue totalTickets availableTickets "
			)
			.populate("userId", "fullName email ");
		return res
			.status(200)
			.json(
				new ApiSuccessResponse(
					true,
					"Booking retrieved Succesfully",
					bookings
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

export const cancel = async (req: AuthRequest, res: Response) => {
	try {
		const userId = req.user;
		const { id } = getUserId(userId);
		const bookingId = (req.params as { id: string }).id;
		if (!bookingId) {
			return res
				.status(400)
				.json(new ApiErrorResponse("Booking Id is required", false));
		}
		if (!isObjectIdOrHexString(bookingId)) {
			return res
				.status(400)
				.json(new ApiErrorResponse("invalid Booking Id format", false));
		}
		const booking = await Booking.findById(bookingId).populate("eventId");
		if (!booking) {
			return res
				.status(404)
				.json(new ApiErrorResponse("Booking not Found", false));
		}
		if (booking.userId.toString() !== id) {
			return res
				.status(403)
				.json(
					new ApiErrorResponse(
						"You are not Authorized to cancel this booking",
						false
					)
				);
		}
		if (booking.status === "cancelled") {
			return res
				.status(400)
				.json(
					new ApiErrorResponse(
						"Booking has already been cancelled",
						false
					)
				);
		}
		const event = booking.eventId as any;
		if (!event) {
			return res
				.status(400)
				.json(new ApiErrorResponse("Event not Found", false));
		}
		const now = new Date();
		const timeDifference = event.startDate.getTime() - now.getTime();

		const twelveHours = 12 * 60 * 60 * 1000;

		if (timeDifference < twelveHours) {
			return res
				.status(400)
				.json(
					new ApiErrorResponse(
						"You cannot cancel booking within 12 hours of event start time",
						false
					)
				);
		}

		event.availableTickets += booking.tickets;
		event.attendees = event.attendees.filter(
			(uid: string) => uid.toString() !== id
		);
		booking.status = "cancelled";
		await booking.save();
		await event.save();
		return res
			.status(200)
			.json(
				new ApiSuccessResponse(
					true,
					"Booking has Been cancelled Succesfully"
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

export const getBooking = async (req: AuthRequest, res: Response) => {
	try {
		const bookingId = (req.params as { id: string }).id;
		const userId = req.user;
		const { id, role } = getUserId(userId);
		if (!bookingId) {
			return res
				.status(400)
				.json(new ApiErrorResponse("Booking ID is required", false));
		}
		if (!isObjectIdOrHexString(bookingId)) {
			return res
				.status(400)
				.json(new ApiErrorResponse("Invalid Booking ID format", false));
		}
		const booking = await Booking.findById(bookingId)
			.populate("eventId")
		if (!booking) {
			return res
				.status(404)
				.json(new ApiErrorResponse("Booking not found", false));
		}
		if (role !== "admin" && booking.userId.toString() !== id) {
			return res
				.status(403)
				.json(
					new ApiErrorResponse(
						"You are not authorized to view this booking",
						false
					)
				);
		}
		return res
			.status(200)
			.json(
				new ApiSuccessResponse(
					true,
					"Booking retrieved successfully",
					booking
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
