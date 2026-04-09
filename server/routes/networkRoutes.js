import express from "express";
import { getNetwork, sendRequest, acceptRequest, declineRequest } from "../controllers/networkController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.route("/").get(protect, getNetwork);
router.route("/request/:id").post(protect, sendRequest);
router.route("/accept/:id").post(protect, acceptRequest);
router.route("/decline/:id").post(protect, declineRequest);

export default router;
