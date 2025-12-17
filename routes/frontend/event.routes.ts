import { Router } from "express";
import authorize from "../../middleware/auth-middleware";
import { addEvent, deleteEvent, eventListing, readEvent, updateEvent } from "../../controller/frontend/event.controller";

const router = Router();

router.get("/", authorize(), eventListing);
router.get("/read/:id", authorize(), readEvent);
router.post("/create", authorize(["admin"]), addEvent);
router.put("/update/:id", authorize(['admin']), updateEvent);
router.delete("/delete/:id", authorize(['admin']), deleteEvent);

export default router;
