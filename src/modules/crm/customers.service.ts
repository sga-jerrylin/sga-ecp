import { prisma } from '../../infra/prisma.js';
import { AgentContext } from '../../plugins/agent-auth.js';
import {
  createCustomerSchema,
  listCustomerQuerySchema,
  updateCustomerSchema
} from './customers.schemas.js';

export async function createCustomer(agent: AgentContext, payload: unknown) {
  const data = createCustomerSchema.parse(payload);

  return prisma.crmCustomer.create({
    data: {
      agentId: agent.tenantId,
      customerName: data.customerName,
      companyName: data.companyName,
      primaryContact: data.primaryContact,
      primaryEmail: data.primaryEmail,
      primaryPhone: data.primaryPhone,
      jobTitle: data.jobTitle,
      industry: data.industry,
      source: data.source,
      status: data.status ?? 'lead',
      tags: data.tags ?? [],
      notes: data.notes,
      addressLine: data.addressLine,
      city: data.city,
      state: data.state,
      country: data.country,
      postalCode: data.postalCode
    }
  });
}

export async function listCustomers(agent: AgentContext, query: unknown) {
  const filters = listCustomerQuerySchema.parse(query);

  return prisma.crmCustomer.findMany({
    where: {
      agentId: agent.tenantId,
      ...(filters.status ? { status: filters.status } : {}),
      ...(filters.search
        ? {
            OR: [
              { customerName: { contains: filters.search, mode: 'insensitive' } },
              { companyName: { contains: filters.search, mode: 'insensitive' } },
              { primaryEmail: { contains: filters.search, mode: 'insensitive' } }
            ]
          }
        : {})
    },
    orderBy: { updatedAt: 'desc' }
  });
}

export async function updateCustomer(
  agent: AgentContext,
  id: string,
  payload: unknown
) {
  const data = updateCustomerSchema.parse(payload);

  const customer = await prisma.crmCustomer.findFirst({
    where: { id, agentId: agent.tenantId }
  });

  if (!customer) {
    throw new Error('Customer not found');
  }

  return prisma.crmCustomer.update({
    where: { id },
    data: {
      ...data,
      tags: data.tags ?? customer.tags
    }
  });
}
