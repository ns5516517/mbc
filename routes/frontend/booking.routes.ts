import { Router } from "express";
import authorize from "../../middleware/auth-middleware";
import {
	addBooking,
	cancel,
	getBooking,
	listing,
} from "../../controller/frontend/booking.controller";

const router = Router();

router.post("/create", authorize(['user']), addBooking);
router.get("/", authorize(), listing);
router.patch("/cancel/:id", authorize(['user']), cancel);
router.get("/read/:id", authorize(), getBooking);

export default router;
