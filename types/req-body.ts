import { z } from "zod";

export const RegisterSchema = z.object({
	firstName: z.string().min(1, "firstName is Required"),
	lastName: z.string().min(1, "lastName is Required"),
	email: z.email("Invalid Email"),
	password: z.string().min(6, "Password must be atleast 6 characters"),
});

export type RegisterBody = z.infer<typeof RegisterSchema>;

export const LoginSchema = z.object({
	email: z.email("Invalid Email"),
	password: z.string().min(6, "Password must be atleast 6 characters"),
});

export type LoginBody = z.infer<typeof LoginSchema>;

export const UpdateSchema = RegisterSchema.partial().extend({
	fullName: z.string().optional(),
});

export type UpdateBody = z.infer<typeof UpdateSchema>;

export const ChangePasswordSchema = z.object({
	password: z.string().min(6, "Password must be atleast 6 characters"),
	confirmPassword: z
		.string()
		.min(6, "Confirm Password must be atleast 6 characters"),
});

export type ChangePasswordBody = z.infer<typeof ChangePasswordSchema>;

export const EventSchema = z.object({
	title: z.string().min(1, "Title is required"),
	description: z
		.string()
		.min(1, "Description is required")
		.max(400, "Description cannot exceed 400 characters"),
	category: z.string().min(1, "Category is required"),
	tags: z.array(z.string()).optional(),
	organizer: z.string().min(1, "Organizer name is required"),

	startDate: z
		.preprocess((val) => new Date(val as string), z.date())
		.refine((d) => !isNaN(d.getTime()), "Invalid start date"),

	endDate: z
		.preprocess((val) => new Date(val as string), z.date())
		.refine((d) => !isNaN(d.getTime()), "Invalid end date"),

	startTime: z.string().optional(),
	endTime: z.string().optional(),

	venue: z.object({
		name: z.string().min(1, "Venue name is required"),
		address: z.string().min(1, "Address is required"),
		city: z.string().min(1, "City is required"),
		state: z.string().optional(),
		country: z.string().min(1, "Country is required"),
		postalCode: z.string().optional(),
	}),

	totalTickets: z
		.number({ error: "Total tickets are required" })
		.int()
		.positive("Total tickets must be a positive number"),

	availableTickets: z
		.number({ error: "Available tickets are required" })
		.int()
		.min(0, "Available tickets cannot be negative"),

	price: z
		.number({ error: "Price per ticket is required" })
		.positive("Price must be positive"),

	currency: z.string().default("USD"),

	status: z.enum(["draft", "published", "cancelled"]).default("draft"),

	image: z.url("Invalid image URL").optional().nullable(),
});

export type EventBody = z.infer<typeof EventSchema>;

export const EventUpdateSchema = EventSchema.partial();
export type EventUpdateBody = z.infer<typeof EventUpdateSchema>;

export const BookingSchema = z.object({
	eventId: z.string().min(1, "Event ID is required"),
	tickets: z
		.number({ error: "Tickets must be a number" })
		.int("Tickets must be an integer")
		.positive("Tickets must be at least 1")
		.default(1),
	status: z
		.enum(["pending", "booked", "refund", "cancelled"])
		.default("pending"),
	paymentId: z.string().optional().nullable(),
});

export type BookingBody = z.infer<typeof BookingSchema>;
