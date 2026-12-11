import { Router } from "express";
import { authenticate } from "../../middleware/authenticate.js";
import { createProjectMessage, getProjectMessages } from "./messages.controller.js";

const router = Router();

router.get("/projects/:id/messages", authenticate, getProjectMessages);
router.post("/projects/:id/messages", authenticate, createProjectMessage);

export default router;
