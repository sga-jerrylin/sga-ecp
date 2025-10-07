import { randomUUID } from 'node:crypto';

import { Prisma } from '@prisma/client';

import { prisma } from '../../infra/prisma.js';
import { AgentContext } from '../../plugins/agent-auth.js';
import { CreateVoucherInput } from './voucher.schemas.js';

export async function createVoucher(agent: AgentContext, payload: CreateVoucherInput) {
  const debitTotal = payload.lines.reduce((acc, line) => acc + (line.debitAmount ?? 0), 0);
  const creditTotal = payload.lines.reduce((acc, line) => acc + (line.creditAmount ?? 0), 0);

  if (Math.abs(debitTotal - creditTotal) > 0.0001) {
    throw new Error('Voucher is not balanced: debit and credit totals must match');
  }

  const result = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
    const voucher = await tx.ledgerVoucher.create({
      data: {
        agentId: agent.tenantId,
        number: payload.number,
        issueDate: payload.issueDate ? new Date(payload.issueDate) : new Date(),
        referenceType: payload.referenceType,
        referenceId: payload.referenceId
      }
    });

    const lines = await Promise.all(
      payload.lines.map((line, index) =>
        tx.voucherLine.create({
          data: {
            voucherId: voucher.id,
            lineNumber: index + 1,
            description: line.description,
            debitAmount:
              typeof line.debitAmount === 'number' ? new Prisma.Decimal(line.debitAmount) : undefined,
            creditAmount:
              typeof line.creditAmount === 'number' ? new Prisma.Decimal(line.creditAmount) : undefined,
            debitAccountId: line.debitAccountId,
            creditAccountId: line.creditAccountId,
            projectId: line.projectId
          }
        })
      )
    );

    const ledgerEntry = await tx.financeLedgerWide.create({
      data: {
        agentId: agent.tenantId,
        recordType: 'ADJUSTMENT',
        status: 'DRAFT',
        version: 1,
        createdByAgent: agent.tenantId,
        originRequestId: randomUUID(),
        grossAmount: new Prisma.Decimal(debitTotal),
        netAmount: new Prisma.Decimal(debitTotal),
        currency: 'USD',
        baseCurrency: 'USD',
        voucherId: voucher.id
      }
    });

    return { voucher, lines, ledgerEntry };
  });

  return result;
}

export async function confirmVoucher(agent: AgentContext, voucherId: string) {
  const voucher = await prisma.ledgerVoucher.update({
    where: {
      id: voucherId,
      agentId: agent.tenantId
    },
    data: {
      status: 'CONFIRMED',
      postedAt: new Date()
    }
  });

  await prisma.financeLedgerWide.updateMany({
    where: { voucherId, agentId: agent.tenantId },
    data: {
      status: 'POSTED',
      modifiedByAgent: agent.tenantId,
      voucherStatus: 'CONFIRMED'
    }
  });

  return voucher;
}

export async function voidVoucher(agent: AgentContext, voucherId: string) {
  const voucher = await prisma.ledgerVoucher.update({
    where: {
      id: voucherId,
      agentId: agent.tenantId
    },
    data: {
      status: 'VOID',
      voidAt: new Date()
    }
  });

  await prisma.financeLedgerWide.updateMany({
    where: { voucherId, agentId: agent.tenantId },
    data: {
      status: 'CANCELLED',
      modifiedByAgent: agent.tenantId,
      voucherStatus: 'VOID'
    }
  });

  return voucher;
}

export async function listVouchers(agent: AgentContext) {
  const vouchers = await prisma.ledgerVoucher.findMany({
    where: {
      agentId: agent.tenantId
    },
    orderBy: {
      createdAt: 'desc'
    }
  });

  const voucherIds = vouchers.map((voucher) => voucher.id);
  const lines = voucherIds.length
    ? await prisma.voucherLine.findMany({
        where: { voucherId: { in: voucherIds } },
        orderBy: { lineNumber: 'asc' }
      })
    : [];

  const lineMap = lines.reduce<Record<string, typeof lines>>((acc, line) => {
    acc[line.voucherId] = acc[line.voucherId] ?? [];
    acc[line.voucherId].push(line);
    return acc;
  }, {});

  return vouchers.map((voucher) => ({
    ...voucher,
    lines: lineMap[voucher.id] ?? []
  }));
}
