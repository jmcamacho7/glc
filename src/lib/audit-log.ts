import { AuditAction, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

type AuditInput = {
  actorUserId: number;
  action: AuditAction;
  entityType: string;
  entityId?: string;
  summary: string;
  payload?: Prisma.InputJsonValue;
};

export async function createAuditLog(input: AuditInput) {
  await prisma.auditLog.create({
    data: {
      actorUserId: input.actorUserId,
      action: input.action,
      entityType: input.entityType,
      entityId: input.entityId,
      summary: input.summary,
      payload: input.payload,
    },
  });
}
