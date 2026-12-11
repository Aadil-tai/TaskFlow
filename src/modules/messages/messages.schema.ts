import { z } from "zod";

export const createProjectMessageSchema = z.object({
  content: z.string().trim().min(1, "Message cannot be empty").max(5000),
});

export type CreateProjectMessageInput = z.infer<typeof createProjectMessageSchema>;
