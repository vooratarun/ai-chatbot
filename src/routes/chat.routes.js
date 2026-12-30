import { Router } from "express";
import * as controller from "../controllers/chat.controller.js";
import { validateBody } from "../middlewares/validate.middleware.js";
import { createChatSchema, sendMessageSchema } from "../validators/chat.validator.js";

const router = Router();

router.post("/conversations", validateBody(createChatSchema), controller.createChat);
router.get("/conversations", controller.listChats);
router.get("/conversations/:conversationId/messages", controller.getMessages);
router.post(
  "/conversations/:conversationId/messages",
  validateBody(sendMessageSchema),
  controller.sendMessage
);
router.post(
  "/conversations/:conversationId/messages/stream",
  validateBody(sendMessageSchema),
  controller.streamMessage
);
router.delete("/conversations/:conversationId", controller.deleteChat);

export default router;
