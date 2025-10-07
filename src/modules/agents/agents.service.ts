import { prisma } from '../../infra/prisma.js';
import { RegisterAgentInput } from './agents.schemas.js';

export async function registerAgent(input: RegisterAgentInput) {
  return prisma.agentProfile.create({
    data: {
      employeeId: input.employeeId,
      nameCn: input.nameCn,
      nameEn: input.nameEn,
      role: input.role,
      department: input.department,
      permissionLevel: input.permissionLevel || 'user'
    }
  });
}

export async function listAgents(status?: 'ACTIVE' | 'SUSPENDED' | 'ARCHIVED') {
  return prisma.agentProfile.findMany({
    where: status ? { status } : {},
    orderBy: { createdAt: 'desc' }
  });
}
