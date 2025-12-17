import { Router } from "express";
import {
	changePassword,
	getUser,
	loginUser,
	signUp,
	updateUser,
} from "../../controller/frontend/user.controller";
import authorize from "../../middleware/auth-middleware";

const router = Router();

router.get("/", authorize(), getUser);
router.post("/create", signUp);
router.post("/login", loginUser);
router.post("/update", authorize(), updateUser);
router.post("/change-password", authorize(), changePassword);

export default router;
