import { prisma } from "../../config/db.js";
import { AppError } from "../../utils/AppError.js";

async function ensureProjectAccess(projectId: string, userId: string, role: string): Promise<void> {
  const project = await prisma.project.findFirst({
    where: role === "ADMIN"
      ? { id: projectId, deletedAt: null }
      : { id: projectId, deletedAt: null, OR: [{ createdBy: userId }, { members: { some: { userId } } }] },
    select: { id: true },
  });

  if (!project) {
    throw new AppError("Project not found or access denied", 404);
  }
}

export async function getProjectMessagesService(projectId: string, userId: string, role: string) {
  await ensureProjectAccess(projectId, userId, role);

  return prisma.projectMessage.findMany({
    where: { projectId },
    include: { user: { select: { id: true, name: true, email: true } } },
    orderBy: { createdAt: "asc" },
  });
}

export async function createProjectMessageService(
  projectId: string,
  userId: string,
  role: string,
  content: string,
) {
  await ensureProjectAccess(projectId, userId, role);

  return prisma.projectMessage.create({
    data: { projectId, userId, content },
    include: { user: { select: { id: true, name: true, email: true } } },
  });
}
