import type { NextFunction, Request, Response } from "express";
import { AppError } from "../../utils/AppError.js";
import { getIO } from "../../socket.js";
import { createProjectMessageSchema } from "./messages.schema.js";
import { createProjectMessageService, getProjectMessagesService } from "./messages.service.js";

function getProjectId(req: Request): string {
  const projectId = req.params.id;
  if (typeof projectId !== "string") {
    throw new AppError("Project ID is required", 400);
  }
  return projectId;
}

function getUserId(res: Response): string {
  const userId = res.locals.user?.sub;
  if (typeof userId !== "string") {
    throw new AppError("Authentication required", 401);
  }
  return userId;
}

export async function getProjectMessages(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const role = res.locals.user?.role || "MEMBER";
    const messages = await getProjectMessagesService(getProjectId(req), getUserId(res), role);
    res.status(200).json({ messages });
  } catch (err) {
    next(err);
  }
}

export async function createProjectMessage(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const role = res.locals.user?.role || "MEMBER";
    const { content } = createProjectMessageSchema.parse(req.body);
    const projectId = getProjectId(req);
    const message = await createProjectMessageService(projectId, getUserId(res), role, content);
    getIO().to(`project:${projectId}`).emit("project:message", message);
    res.status(201).json({ message });
  } catch (err) {
    next(err);
  }
}
