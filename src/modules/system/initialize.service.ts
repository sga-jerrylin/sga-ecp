import { prisma } from '../../infra/prisma.js';
import { setConfig } from './config.service.js';
import type {
  InitializeSystemInput,
  ImportCustomerInput,
  ImportProjectInput,
  ImportContractInput,
  ImportMilestoneInput,
  ImportTaskInput,
  ImportIncomeInput,
  ImportExpenseInput
} from './initialize.schemas.js';

// 操作类型
type OperationType = 'created' | 'skipped' | 'updated' | 'failed';

// 数据项详情
interface DataItem {
  id?: string;
  name: string;
  type: OperationType;
  reason?: string;
  details?: Record<string, any>;
}

interface InitializeResult {
  success: boolean;
  summary: {
    agent: {
      id: string;
      employeeId: string;
      nameCn: string;
      nameEn?: string;
      role: string;
      department?: string;
      permissionLevel: string;
      operationType: OperationType; // 新增：Agent 的操作类型
    };
    operations: {
      created: number;
      skipped: number;
      updated: number;
      failed: number;
      total: number;
    };
    byCategory: {
      customers: { created: number; skipped: number; failed: number };
      projects: { created: number; skipped: number; failed: number };
      contracts: { created: number; skipped: number; failed: number };
      milestones: { created: number; skipped: number; failed: number };
      tasks: { created: number; skipped: number; failed: number };
      income: { created: number; skipped: number; failed: number };
      expense: { created: number; skipped: number; failed: number };
    };
    cashBalance?: {
      amount: number;
      currency: string;
    };
    validation: {
      totalIncome: number;
      totalExpense: number;
      calculatedBalance: number;
      declaredBalance?: number;
      difference?: number;
      warnings: string[];
      errors: string[];
    };
  };
  details: {
    customers: DataItem[];
    projects: DataItem[];
    contracts: DataItem[];
    milestones: DataItem[];
    tasks: DataItem[];
    income: DataItem[];
    expense: DataItem[];
  };
}

// 辅助函数：记录操作统计
function incrementStat(stats: { created: number; skipped: number; failed: number }, type: OperationType) {
  if (type === 'created') stats.created++;
  else if (type === 'skipped') stats.skipped++;
  else if (type === 'failed') stats.failed++;
}

export async function initializeSystem(data: InitializeSystemInput): Promise<InitializeResult> {
  // 默认货币（可以从系统配置读取，这里先硬编码）
  const defaultCurrency = 'CNY';
  const warnings: string[] = [];
  const errors: string[] = [];

  // 使用事务确保数据一致性
  return await prisma.$transaction(async (tx) => {
    // 1. 创建或更新 Agent（基于工号查重）
    let agent = await tx.agentProfile.findUnique({
      where: { employeeId: data.agent.employeeId }
    });

    let agentOperationType: OperationType = 'created';

    if (agent) {
      // Agent 已存在，更新信息
      agent = await tx.agentProfile.update({
        where: { employeeId: data.agent.employeeId },
        data: {
          nameCn: data.agent.nameCn,
          nameEn: data.agent.nameEn,
          role: data.agent.role,
          department: data.agent.department,
          permissionLevel: data.agent.permissionLevel || 'user'
        }
      });
      agentOperationType = 'updated';
    } else {
      // 创建新 Agent
      agent = await tx.agentProfile.create({
        data: {
          employeeId: data.agent.employeeId,
          nameCn: data.agent.nameCn,
          nameEn: data.agent.nameEn,
          role: data.agent.role,
          department: data.agent.department,
          permissionLevel: data.agent.permissionLevel || 'user'
        }
      });
      agentOperationType = 'created';
    }

    // 1.1 保存公司配置（月薪总额等）
    if (data.companyConfig) {
      if (data.companyConfig.totalMonthlySalary !== undefined) {
        await setConfig(
          'company.total_monthly_salary',
          data.companyConfig.totalMonthlySalary.toString(),
          {
            category: 'company',
            description: '公司月薪总额（所有员工工资总和）',
            isEncrypted: false,
            updatedBy: agent.id
          }
        );
      }
      if (data.companyConfig.salaryAllocationMethod) {
        await setConfig(
          'company.salary_allocation_method',
          data.companyConfig.salaryAllocationMethod,
          {
            category: 'company',
            description: '工资分摊方式',
            isEncrypted: false,
            updatedBy: agent.id
          }
        );
      }
    }

    // 2. 创建客户（带查重）
    const customerMap = new Map<string, string>(); // customerName -> customerId
    const customerDetails: DataItem[] = [];
    const customerStats = { created: 0, skipped: 0, failed: 0 };

    if (data.customers && data.customers.length > 0) {
      for (const customer of data.customers) {
        try {
          // 查重：基于 customerName + agentId
          const existing = await tx.crmCustomer.findFirst({
            where: {
              agentId: agent.id,
              customerName: customer.customerName
            }
          });

          if (existing) {
            // 已存在，跳过
            customerMap.set(customer.customerName, existing.id);
            if (customer.companyName) {
              customerMap.set(customer.companyName, existing.id);
            }
            customerDetails.push({
              id: existing.id,
              name: customer.customerName,
              type: 'skipped',
              reason: '客户已存在',
              details: { companyName: customer.companyName, industry: customer.industry }
            });
            incrementStat(customerStats, 'skipped');
          } else {
            // 创建新客户
            const created = await tx.crmCustomer.create({
              data: {
                agentId: agent.id,
                customerName: customer.customerName,
                companyName: customer.companyName,
                bossName: customer.bossName,
                bossPhone: customer.bossPhone,
                contactName: customer.contactName,
                contactPhone: customer.contactPhone,
                primaryContact: customer.primaryContact,
                primaryEmail: customer.primaryEmail,
                primaryPhone: customer.primaryPhone,
                jobTitle: customer.jobTitle,
                industry: customer.industry,
                source: customer.source,
                opportunityChannel: customer.opportunityChannel,
                channelInfo: customer.channelInfo,
                status: customer.status || 'lead',
                tags: customer.tags || [],
                notes: customer.notes,
                addressLine: customer.addressLine,
                city: customer.city,
                state: customer.state,
                country: customer.country,
                postalCode: customer.postalCode
              }
            });
            customerMap.set(customer.customerName, created.id);
            if (customer.companyName) {
              customerMap.set(customer.companyName, created.id);
            }
            customerDetails.push({
              id: created.id,
              name: customer.customerName,
              type: 'created',
              details: { companyName: customer.companyName, industry: customer.industry, status: customer.status }
            });
            incrementStat(customerStats, 'created');
          }
        } catch (error) {
          customerDetails.push({
            name: customer.customerName,
            type: 'failed',
            reason: error instanceof Error ? error.message : '未知错误',
            details: { companyName: customer.companyName }
          });
          incrementStat(customerStats, 'failed');
          errors.push(`客户 "${customer.customerName}" 导入失败: ${error instanceof Error ? error.message : '未知错误'}`);
        }
      }
    }

    // 3. 创建项目（带查重）
    const projectMap = new Map<string, string>(); // projectName -> projectId
    const projectDetails: DataItem[] = [];
    const projectStats = { created: 0, skipped: 0, failed: 0 };

    if (data.projects && data.projects.length > 0) {
      for (const project of data.projects) {
        try {
          const customerId = project.customerName ? customerMap.get(project.customerName) : undefined;

          // 查重：基于 name + agentId
          const existing = await tx.project.findFirst({
            where: {
              agentId: agent.id,
              name: project.name
            }
          });

          if (existing) {
            // 已存在，跳过
            projectMap.set(project.name, existing.id);
            projectDetails.push({
              id: existing.id,
              name: project.name,
              type: 'skipped',
              reason: '项目已存在',
              details: { type: project.projectType, status: project.status }
            });
            incrementStat(projectStats, 'skipped');
          } else {
            // 创建新项目
            const created = await tx.project.create({
              data: {
                agentId: agent.id,
                name: project.name,
                projectType: project.projectType || 'DELIVERY',
                customerId,
                status: project.status || 'DRAFT',
                currentPhase: project.currentPhase,
                startDate: project.startDate ? new Date(project.startDate) : undefined,
                plannedEndDate: project.plannedEndDate ? new Date(project.plannedEndDate) : undefined,
                actualEndDate: project.actualEndDate ? new Date(project.actualEndDate) : undefined,
                budgetAmount: project.budgetAmount,
                currency: project.currency || defaultCurrency,
                description: project.description
              }
            });
            projectMap.set(project.name, created.id);
            projectDetails.push({
              id: created.id,
              name: project.name,
              type: 'created',
              details: { type: project.projectType, status: project.status, customer: project.customerName }
            });
            incrementStat(projectStats, 'created');
          }
        } catch (error) {
          projectDetails.push({
            name: project.name,
            type: 'failed',
            reason: error instanceof Error ? error.message : '未知错误',
            details: { type: project.projectType }
          });
          incrementStat(projectStats, 'failed');
          errors.push(`项目 "${project.name}" 导入失败: ${error instanceof Error ? error.message : '未知错误'}`);
        }
      }
    }

    // 4. 创建合同（带查重）
    const contractMap = new Map<string, string>(); // contractNo -> contractId
    const contractDetails: DataItem[] = [];
    const contractStats = { created: 0, skipped: 0, failed: 0 };

    if (data.contracts && data.contracts.length > 0) {
      for (const contract of data.contracts) {
        try {
          const projectId = projectMap.get(contract.projectName);
          if (!projectId) {
            throw new Error(`项目不存在: ${contract.projectName}`);
          }

          // 查重：基于 contractNo + agentId
          const existing = await tx.projectContract.findFirst({
            where: {
              contractNo: contract.contractNo,
              project: { agentId: agent.id }
            }
          });

          if (existing) {
            // 已存在，跳过
            contractMap.set(contract.contractNo, existing.id);
            contractDetails.push({
              id: existing.id,
              name: contract.contractNo,
              type: 'skipped',
              reason: '合同已存在',
              details: { project: contract.projectName, amount: contract.totalAmount }
            });
            incrementStat(contractStats, 'skipped');
          } else {
            // 映射合同状态
            const contractStatusMap: Record<string, string> = {
              'DRAFT': 'DRAFT',
              'PENDING_APPROVAL': 'DRAFT',
              'ACTIVE': 'ACTIVE',
              'COMPLETED': 'CLOSED',
              'TERMINATED': 'CANCELLED',
              'EXPIRED': 'CLOSED'
            };

            const created = await tx.projectContract.create({
              data: {
                projectId,
                contractNo: contract.contractNo,
                totalAmount: contract.totalAmount,
                currency: contract.currency || defaultCurrency,
                signDate: contract.signDate ? new Date(contract.signDate) : undefined,
                effectiveDate: contract.effectiveDate ? new Date(contract.effectiveDate) : undefined,
                expiryDate: contract.expiryDate ? new Date(contract.expiryDate) : undefined,
                fullText: contract.fullText,
                summary: contract.summary,
                status: (contractStatusMap[contract.status || 'DRAFT'] || 'DRAFT') as any
              }
            });
            contractMap.set(contract.contractNo, created.id);
            contractDetails.push({
              id: created.id,
              name: contract.contractNo,
              type: 'created',
              details: { project: contract.projectName, amount: contract.totalAmount, status: contract.status }
            });
            incrementStat(contractStats, 'created');
          }
        } catch (error) {
          contractDetails.push({
            name: contract.contractNo,
            type: 'failed',
            reason: error instanceof Error ? error.message : '未知错误',
            details: { project: contract.projectName }
          });
          incrementStat(contractStats, 'failed');
          errors.push(`合同 "${contract.contractNo}" 导入失败: ${error instanceof Error ? error.message : '未知错误'}`);
        }
      }
    }

    // 5. 创建里程碑
    const milestoneDetails: DataItem[] = [];
    const milestoneStats = { created: 0, skipped: 0, failed: 0 };

    if (data.milestones && data.milestones.length > 0) {
      for (const milestone of data.milestones) {
        try {
          const projectId = projectMap.get(milestone.projectName);
          if (!projectId) {
            throw new Error(`项目不存在: ${milestone.projectName}`);
          }

          const contractId = milestone.contractNo ? contractMap.get(milestone.contractNo) : undefined;

          // 映射里程碑状态
          const milestoneStatusMap: Record<string, string> = {
            'PENDING': 'PENDING',
            'IN_PROGRESS': 'IN_PROGRESS',
            'COMPLETED': 'COMPLETED',
            'DELAYED': 'OVERDUE',
            'CANCELLED': 'PENDING'
          };

          const created = await tx.projectMilestone.create({
            data: {
              projectId,
              contractId,
              name: milestone.name,
              dueDate: milestone.dueDate ? new Date(milestone.dueDate) : undefined,
              paymentDueDate: milestone.paymentDueDate ? new Date(milestone.paymentDueDate) : undefined,
              status: (milestoneStatusMap[milestone.status || 'PENDING'] || 'PENDING') as any,
              deliverableDesc: milestone.deliverableDesc
            }
          });
          milestoneDetails.push({
            id: created.id,
            name: milestone.name,
            type: 'created',
            details: { project: milestone.projectName, dueDate: milestone.dueDate }
          });
          incrementStat(milestoneStats, 'created');
        } catch (error) {
          milestoneDetails.push({
            name: milestone.name,
            type: 'failed',
            reason: error instanceof Error ? error.message : '未知错误'
          });
          incrementStat(milestoneStats, 'failed');
          errors.push(`里程碑 "${milestone.name}" 导入失败: ${error instanceof Error ? error.message : '未知错误'}`);
        }
      }
    }

    // 6. 创建任务
    const taskDetails: DataItem[] = [];
    const taskStats = { created: 0, skipped: 0, failed: 0 };
    if (data.tasks && data.tasks.length > 0) {
      for (const task of data.tasks) {
        const projectId = projectMap.get(task.projectName);
        if (!projectId) {
          throw new Error(`项目不存在: ${task.projectName}`);
        }

        // 映射任务状态和优先级
        const taskStatusMap: Record<string, string> = {
          'PENDING': 'NOT_STARTED',
          'IN_PROGRESS': 'IN_PROGRESS',
          'BLOCKED': 'BLOCKED',
          'COMPLETED': 'COMPLETED',
          'CANCELLED': 'CANCELLED'
        };

        const taskPriorityMap: Record<string, string> = {
          'LOW': 'LOW',
          'MEDIUM': 'MEDIUM',
          'HIGH': 'HIGH',
          'URGENT': 'CRITICAL'
        };

        const created = await tx.projectTask.create({
          data: {
            projectId,
            name: task.name,
            description: task.description,
            status: (taskStatusMap[task.status || 'PENDING'] || 'NOT_STARTED') as any,
            priority: (taskPriorityMap[task.priority || 'MEDIUM'] || 'MEDIUM') as any,
            dueDate: task.dueDate ? new Date(task.dueDate) : undefined,
            estimatedEffort: task.estimatedHours,
            actualEffort: task.actualHours
          }
        });
        taskDetails.push({
          id: created.id,
          name: task.name,
          type: 'created',
          details: { project: task.projectName, status: task.status }
        });
        incrementStat(taskStats, 'created');
      }
    }

    // 7. 创建收入记录
    let totalIncome = 0;
    const incomeDetails: DataItem[] = [];
    const incomeStats = { created: 0, skipped: 0, failed: 0 };
    if (data.income && data.income.length > 0) {
      for (const income of data.income) {
        const projectId = projectMap.get(income.projectName);
        if (!projectId) {
          throw new Error(`项目不存在: ${income.projectName}`);
        }

        const created = await tx.financeIncome.create({
          data: {
            agentId: agent.id,
            projectId,
            sourceParty: income.sourceParty,
            amount: income.amount,
            currency: income.currency || defaultCurrency,
            receivedDate: new Date(income.receivedDate),
            memo: income.memo
          }
        });
        totalIncome += income.amount;
        incomeDetails.push({
          id: created.id,
          name: `${income.sourceParty} - ¥${income.amount}`,
          type: 'created',
          details: { project: income.projectName, amount: income.amount, date: income.receivedDate }
        });
        incrementStat(incomeStats, 'created');
      }
    }

    // 8. 创建支出记录
    let totalExpense = 0;
    const expenseDetails: DataItem[] = [];
    const expenseStats = { created: 0, skipped: 0, failed: 0 };
    if (data.expense && data.expense.length > 0) {
      for (const expense of data.expense) {
        const projectId = projectMap.get(expense.projectName);
        if (!projectId) {
          throw new Error(`项目不存在: ${expense.projectName}`);
        }

        const created = await tx.financeExpense.create({
          data: {
            agentId: agent.id,
            projectId,
            supplier: expense.supplier,
            amount: expense.amount,
            currency: expense.currency || defaultCurrency,
            expenseDate: new Date(expense.expenseDate),
            memo: expense.memo,
            paymentMethod: expense.paymentMethod,
            invoiceId: expense.invoiceId,
            taxAmount: expense.taxAmount,
            taxRate: expense.taxRate,
            // 费用分摊配置
            allocationMethod: expense.allocationMethod,
            allocationRatio: expense.allocationRatio,
            allocationNote: expense.allocationNote
          }
        });
        totalExpense += expense.amount;
        expenseDetails.push({
          id: created.id,
          name: `${expense.supplier} - ¥${expense.amount}`,
          type: 'created',
          details: { project: expense.projectName, amount: expense.amount, date: expense.expenseDate, allocation: expense.allocationMethod }
        });
        incrementStat(expenseStats, 'created');
      }
    }

    // 9. 计算和验证现金余额
    const calculatedBalance = totalIncome - totalExpense;
    const declaredBalance = data.cashBalance?.amount;
    const difference = declaredBalance !== undefined ? Math.abs(calculatedBalance - declaredBalance) : 0;

    if (declaredBalance !== undefined && difference > 0.01) {
      warnings.push(`现金余额差异 ${difference.toFixed(2)} ${data.cashBalance?.currency || defaultCurrency}，可能是未记录的费用或收入`);
    }

    // 计算总体统计
    const totalCreated = customerStats.created + projectStats.created + contractStats.created +
                        milestoneStats.created + taskStats.created + incomeStats.created + expenseStats.created;
    const totalSkipped = customerStats.skipped + projectStats.skipped + contractStats.skipped +
                        milestoneStats.skipped + taskStats.skipped + incomeStats.skipped + expenseStats.skipped;
    const totalFailed = customerStats.failed + projectStats.failed + contractStats.failed +
                       milestoneStats.failed + taskStats.failed + incomeStats.failed + expenseStats.failed;

    return {
      success: true,
      summary: {
        agent: {
          id: agent.id,
          employeeId: agent.employeeId,
          nameCn: agent.nameCn,
          nameEn: agent.nameEn || undefined,
          role: agent.role,
          department: agent.department || undefined,
          permissionLevel: agent.permissionLevel,
          operationType: agentOperationType
        },
        operations: {
          created: totalCreated,
          skipped: totalSkipped,
          updated: 0,
          failed: totalFailed,
          total: totalCreated + totalSkipped + totalFailed
        },
        byCategory: {
          customers: customerStats,
          projects: projectStats,
          contracts: contractStats,
          milestones: milestoneStats,
          tasks: taskStats,
          income: incomeStats,
          expense: expenseStats
        },
        cashBalance: data.cashBalance ? {
          amount: data.cashBalance.amount,
          currency: data.cashBalance.currency || defaultCurrency
        } : undefined,
        validation: {
          totalIncome,
          totalExpense,
          calculatedBalance,
          declaredBalance,
          difference: declaredBalance !== undefined ? difference : undefined,
          warnings,
          errors
        }
      },
      details: {
        customers: customerDetails,
        projects: projectDetails,
        contracts: contractDetails,
        milestones: milestoneDetails,
        tasks: taskDetails,
        income: incomeDetails,
        expense: expenseDetails
      }
    };
  });
}

