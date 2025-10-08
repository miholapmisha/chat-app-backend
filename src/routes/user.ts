import express from "express";
import { registerUser, loginUser, getAllUsers, getSuggestedUser } from "../controllers/user";

const router = express.Router();

router.get("/users", getAllUsers);
router.post("/users/register", registerUser);
router.post("/users/login", loginUser);
router.get("/users/suggested/:userId", getSuggestedUser);

export default router;