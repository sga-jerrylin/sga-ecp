import XLSX from 'xlsx';
import type { InitializeSystemInput } from './initialize.schemas.js';

/**
 * 解析 CSV 文件
 */
function parseCSV(buffer: Buffer): any[] {
  const content = buffer.toString('utf-8');
  const lines = content.split('\n').filter(line => line.trim());

  if (lines.length === 0) return [];

  // 第一行是表头
  const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''));

  // 解析数据行
  const data: any[] = [];
  for (let i = 1; i < lines.length; i++) {
    const values = parseCSVLine(lines[i]);
    if (values.length === 0) continue;

    const row: any = {};
    headers.forEach((header, index) => {
      row[header] = values[index] || '';
    });
    data.push(row);
  }

  return data;
}

/**
 * 解析 CSV 行（处理引号内的逗号）
 */
function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];

    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim().replace(/^"|"$/g, ''));
      current = '';
    } else {
      current += char;
    }
  }

  result.push(current.trim().replace(/^"|"$/g, ''));
  return result;
}

/**
 * 处理标签字段（逗号分隔转数组）
 */
function processTags(tagsStr: any): string[] {
  if (!tagsStr) return [];
  if (Array.isArray(tagsStr)) return tagsStr;
  return String(tagsStr).split(',').map(tag => tag.trim()).filter(tag => tag);
}

/**
 * 处理日期字段
 */
function processDate(dateValue: any): string | undefined {
  if (!dateValue) return undefined;
  
  // 如果是 Excel 日期数字
  if (typeof dateValue === 'number') {
    const date = XLSX.SSF.parse_date_code(dateValue);
    return new Date(date.y, date.m - 1, date.d).toISOString();
  }
  
  // 如果是字符串
  if (typeof dateValue === 'string') {
    return new Date(dateValue).toISOString();
  }
  
  // 如果已经是 Date 对象
  if (dateValue instanceof Date) {
    return dateValue.toISOString();
  }
  
  return undefined;
}

/**
 * 从 Excel/CSV 文件解析数据
 */
export function parseExcelFiles(files: Map<string, Buffer>): InitializeSystemInput {
  const result: any = {
    agent: {
      employeeId: '',
      nameCn: '',
      role: '',
      permissionLevel: 'user'
    }
  };

  // 解析每个文件
  for (const [filename, buffer] of files.entries()) {
    const lowerFilename = filename.toLowerCase();

    // 判断文件类型
    let workbook: XLSX.WorkBook;
    if (lowerFilename.endsWith('.csv')) {
      // CSV 文件
      const csvData = parseCSV(buffer);
      const worksheet = XLSX.utils.json_to_sheet(csvData);
      workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');
    } else {
      // Excel 文件
      workbook = XLSX.read(buffer, { type: 'buffer' });
    }

    if (lowerFilename.includes('customer')) {
      result.customers = parseCustomers(workbook);
    } else if (lowerFilename.includes('project')) {
      result.projects = parseProjects(workbook);
    } else if (lowerFilename.includes('contract')) {
      result.contracts = parseContracts(workbook);
    } else if (lowerFilename.includes('milestone')) {
      result.milestones = parseMilestones(workbook);
    } else if (lowerFilename.includes('task')) {
      result.tasks = parseTasks(workbook);
    } else if (lowerFilename.includes('finance')) {
      const { income, expense } = parseFinance(workbook);
      result.income = income;
      result.expense = expense;
    } else if (lowerFilename.includes('cash') || lowerFilename.includes('balance')) {
      result.cashBalance = parseCashBalance(workbook);
    } else if (lowerFilename.includes('agent')) {
      result.agent = parseAgent(workbook);
    } else if (lowerFilename.includes('company') && lowerFilename.includes('config')) {
      result.companyConfig = parseCompanyConfig(workbook);
    }
  }

  // 如果没有提供 agent 信息，使用默认值
  if (!result.agent.employeeId) {
    result.agent.employeeId = 'ADMIN001';
    result.agent.nameCn = '系统管理员';
    result.agent.role = '管理员';
    result.agent.permissionLevel = 'admin';
  }

  return result as InitializeSystemInput;
}

/**
 * 解析 Agent 信息
 */
function parseAgent(workbook: XLSX.WorkBook): any {
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  const data = XLSX.utils.sheet_to_json(sheet);

  if (data.length === 0) return { employeeId: '', nameCn: '', role: '' };

  const row: any = data[0];
  return {
    employeeId: row.employeeId || '',
    nameCn: row.nameCn || row.name || '',
    nameEn: row.nameEn || '',
    role: row.role || '',
    department: row.department || '',
    permissionLevel: row.permissionLevel || 'user'
  };
}

/**
 * 解析公司配置
 */
function parseCompanyConfig(workbook: XLSX.WorkBook): any {
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  const data = XLSX.utils.sheet_to_json(sheet);

  if (data.length === 0) return {};

  const row: any = data[0];
  return {
    totalMonthlySalary: row.totalMonthlySalary ? parseFloat(row.totalMonthlySalary) : undefined,
    salaryAllocationMethod: row.salaryAllocationMethod || 'BY_HOURS'
  };
}

/**
 * 解析客户数据
 */
function parseCustomers(workbook: XLSX.WorkBook): any[] {
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  const data = XLSX.utils.sheet_to_json(sheet);
  
  return data.map((row: any) => ({
    customerName: row.customerName,
    companyName: row.companyName,
    bossName: row.bossName,
    bossPhone: row.bossPhone,
    contactName: row.contactName,
    contactPhone: row.contactPhone,
    primaryContact: row.primaryContact,
    primaryEmail: row.primaryEmail,
    primaryPhone: row.primaryPhone,
    jobTitle: row.jobTitle,
    industry: row.industry,
    source: row.source,
    opportunityChannel: row.opportunityChannel, // 商机渠道
    channelInfo: row.channelInfo,               // 渠道信息
    status: row.status,
    tags: processTags(row.tags),
    notes: row.notes,
    addressLine: row.addressLine,
    city: row.city,
    state: row.state,
    country: row.country,
    postalCode: row.postalCode
  }));
}

/**
 * 解析项目数据
 */
function parseProjects(workbook: XLSX.WorkBook): any[] {
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  const data = XLSX.utils.sheet_to_json(sheet);
  
  return data.map((row: any) => ({
    name: row.name,
    projectType: row.projectType,
    customerName: row.customerName,
    status: row.status,
    currentPhase: row.currentPhase,
    startDate: processDate(row.startDate),
    plannedEndDate: processDate(row.plannedEndDate),
    actualEndDate: processDate(row.actualEndDate),
    budgetAmount: row.budgetAmount,
    currency: row.currency,
    description: row.description
  }));
}

/**
 * 解析合同数据
 */
function parseContracts(workbook: XLSX.WorkBook): any[] {
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  const data = XLSX.utils.sheet_to_json(sheet);
  
  return data.map((row: any) => ({
    projectName: row.projectName,
    contractNo: row.contractNo,
    totalAmount: row.totalAmount,
    currency: row.currency,
    signDate: processDate(row.signDate),
    effectiveDate: processDate(row.effectiveDate),
    expiryDate: processDate(row.expiryDate),
    fullText: row.fullText,
    summary: row.summary,
    status: row.status
  }));
}

/**
 * 解析里程碑数据
 */
function parseMilestones(workbook: XLSX.WorkBook): any[] {
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  const data = XLSX.utils.sheet_to_json(sheet);
  
  return data.map((row: any) => ({
    projectName: row.projectName,
    contractNo: row.contractNo,
    name: row.name,
    dueDate: processDate(row.dueDate),
    paymentDueDate: processDate(row.paymentDueDate),
    status: row.status,
    deliverableDesc: row.deliverableDesc
  }));
}

/**
 * 解析任务数据
 */
function parseTasks(workbook: XLSX.WorkBook): any[] {
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  const data = XLSX.utils.sheet_to_json(sheet);
  
  return data.map((row: any) => ({
    projectName: row.projectName,
    name: row.name,
    description: row.description,
    status: row.status,
    priority: row.priority,
    dueDate: processDate(row.dueDate),
    estimatedHours: row.estimatedHours,
    actualHours: row.actualHours
  }));
}

/**
 * 解析财务数据
 */
function parseFinance(workbook: XLSX.WorkBook): { income: any[], expense: any[] } {
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  const data = XLSX.utils.sheet_to_json(sheet);
  
  const income: any[] = [];
  const expense: any[] = [];
  
  data.forEach((row: any) => {
    if (row.type === 'income') {
      income.push({
        projectName: row.projectName,
        sourceParty: row.party || row.sourceParty,
        amount: row.amount,
        currency: row.currency,
        receivedDate: processDate(row.date || row.receivedDate),
        memo: row.memo
      });
    } else if (row.type === 'expense') {
      expense.push({
        projectName: row.projectName,
        supplier: row.party || row.supplier,
        amount: row.amount,
        currency: row.currency,
        expenseDate: processDate(row.date || row.expenseDate),
        memo: row.memo,
        paymentMethod: row.paymentMethod,
        invoiceId: row.invoiceId,
        taxAmount: row.taxAmount,
        taxRate: row.taxRate,
        // 费用分摊配置
        allocationMethod: row.allocationMethod,
        allocationRatio: row.allocationRatio ? parseFloat(row.allocationRatio) : undefined,
        allocationNote: row.allocationNote
      });
    }
  });
  
  return { income, expense };
}

/**
 * 解析现金余额
 */
function parseCashBalance(workbook: XLSX.WorkBook): any {
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  const data = XLSX.utils.sheet_to_json(sheet);
  
  if (data.length === 0) return undefined;
  
  const row: any = data[0];
  return {
    amount: row.amount,
    currency: row.currency,
    asOfDate: processDate(row.asOfDate),
    memo: row.memo
  };
}

