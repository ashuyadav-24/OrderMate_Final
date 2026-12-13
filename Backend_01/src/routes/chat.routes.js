import express from "express";
import { getMessages, endChat, sendAttachmentMessage } from "../controllers/message.controller.js";
import protect from "../middlewares/protect.js";
import upload from "../middlewares/upload.js";

const router = express.Router();

router.use(protect);

router.get("/:orderId", getMessages);         // GET  /api/chat/:orderId   → load history
router.post("/:orderId/upload", upload.single("file"), sendAttachmentMessage); // POST /api/chat/:orderId/upload → send text/image/file
router.delete("/end/:orderId", endChat);      // DELETE /api/chat/end/:orderId → admin ends chat

export default router;
