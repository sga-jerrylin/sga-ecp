import { Prisma } from '@prisma/client';

import { prisma } from '../../infra/prisma.js';
import { AgentContext } from '../../plugins/agent-auth.js';
import {
  createContractSchema,
  createMilestoneSchema,
  milestoneStatusUpdateSchema,
  updateContractSchema,
  updateMilestoneSchema
} from './contracts.schemas.js';
import { recordProjectChange } from './shared/change-log.service.js';

export async function createContract(agent: AgentContext, payload: unknown) {
  const data = createContractSchema.parse(payload);

  const project = await prisma.project.findFirst({
    where: { id: data.projectId, agentId: agent.tenantId }
  });
  if (!project) {
    throw new Error('Project not found');
  }

  const contract = await prisma.projectContract.create({
    data: {
      projectId: data.projectId,
      contractNo: data.contractNo,
      totalAmount: new Prisma.Decimal(data.totalAmount),
      currency: data.currency ?? 'USD',
      signDate: data.signDate ? new Date(data.signDate) : undefined,
      effectiveDate: data.effectiveDate ? new Date(data.effectiveDate) : undefined,
      expiryDate: data.expiryDate ? new Date(data.expiryDate) : undefined,
      deliverables: data.deliverables,
      paymentTerms: data.paymentTerms,
      changeRequests: data.changeRequests
    }
  });

  await recordProjectChange(agent, data.projectId, 'CONTRACT', contract.id, 'CREATED', contract);

  return contract;
}

export async function getContract(agent: AgentContext, id: string) {
  const contract = await prisma.projectContract.findFirst({
    where: {
      id,
      project: {
        agentId: agent.tenantId
      }
    },
    include: {
      milestones: true
    }
  });

  if (!contract) {
    throw new Error('Contract not found');
  }

  return contract;
}

export async function updateContract(agent: AgentContext, id: string, payload: unknown) {
  const data = updateContractSchema.parse(payload);

  const existing = await prisma.projectContract.findFirst({
    where: {
      id,
      project: {
        agentId: agent.tenantId
      }
    }
  });

  if (!existing) {
    throw new Error('Contract not found');
  }

  const updated = await prisma.projectContract.update({
    where: { id },
    data: {
      ...data,
      totalAmount:
        typeof data.totalAmount === 'number'
          ? new Prisma.Decimal(data.totalAmount)
          : existing.totalAmount,
      signDate: data.signDate ? new Date(data.signDate) : existing.signDate,
      effectiveDate: data.effectiveDate ? new Date(data.effectiveDate) : existing.effectiveDate,
      expiryDate: data.expiryDate ? new Date(data.expiryDate) : existing.expiryDate
    }
  });

  await recordProjectChange(
    agent,
    existing.projectId,
    'CONTRACT',
    id,
    'UPDATED',
    payload
  );

  return updated;
}

export async function createMilestone(
  agent: AgentContext,
  contractId: string,
  payload: unknown
) {
  const data = createMilestoneSchema.parse(payload);

  const contract = await prisma.projectContract.findFirst({
    where: {
      id: contractId,
      project: {
        agentId: agent.tenantId
      }
    }
  });

  if (!contract) {
    throw new Error('Contract not found');
  }

  const milestone = await prisma.projectMilestone.create({
    data: {
      projectId: contract.projectId,
      contractId,
      name: data.name,
      deliverableDesc: data.deliverableDesc,
      dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
      paymentPercentage:
        typeof data.paymentPercentage === 'number'
          ? new Prisma.Decimal(data.paymentPercentage)
          : undefined,
      paymentDueDate: data.paymentDueDate ? new Date(data.paymentDueDate) : undefined
    }
  });

  await recordProjectChange(
    agent,
    contract.projectId,
    'MILESTONE',
    milestone.id,
    'CREATED',
    milestone
  );

  return milestone;
}

export async function updateMilestone(agent: AgentContext, milestoneId: string, payload: unknown) {
  const data = updateMilestoneSchema.parse(payload);

  const milestone = await prisma.projectMilestone.findFirst({
    where: {
      id: milestoneId,
      project: {
        agentId: agent.tenantId
      }
    }
  });

  if (!milestone) {
    throw new Error('Milestone not found');
  }

  const updated = await prisma.projectMilestone.update({
    where: { id: milestoneId },
    data: {
      ...data,
      dueDate: data.dueDate ? new Date(data.dueDate) : milestone.dueDate,
      paymentPercentage:
        typeof data.paymentPercentage === 'number'
          ? new Prisma.Decimal(data.paymentPercentage)
          : milestone.paymentPercentage,
      paymentDueDate: data.paymentDueDate ? new Date(data.paymentDueDate) : milestone.paymentDueDate
    }
  });

  await recordProjectChange(
    agent,
    milestone.projectId,
    'MILESTONE',
    milestoneId,
    'UPDATED',
    payload
  );

  return updated;
}

export async function updateMilestoneStatus(
  agent: AgentContext,
  milestoneId: string,
  payload: unknown
) {
  const data = milestoneStatusUpdateSchema.parse(payload);

  const milestone = await prisma.projectMilestone.findFirst({
    where: {
      id: milestoneId,
      project: {
        agentId: agent.tenantId
      }
    }
  });

  if (!milestone) {
    throw new Error('Milestone not found');
  }

  let updateData: Prisma.ProjectMilestoneUpdateInput = {};
  if (data.action === 'mark_delivered') {
    updateData = {
      status: 'COMPLETED',
      actualDeliveryDate: data.date ? new Date(data.date) : new Date()
    };
  } else if (data.action === 'mark_paid') {
    updateData = {
      actualPaymentDate: data.date ? new Date(data.date) : new Date()
    };
  }

  const updated = await prisma.projectMilestone.update({
    where: { id: milestoneId },
    data: updateData
  });

  await recordProjectChange(
    agent,
    milestone.projectId,
    'MILESTONE',
    milestoneId,
    'STATUS_CHANGED',
    {
      action: data.action,
      date: data.date
    }
  );

  return updated;
}
