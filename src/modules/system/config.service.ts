import { prisma } from '../../infra/prisma.js';
import crypto from 'crypto';
import { env } from '../../config/env.js';

/**
 * 配置服务 - 处理系统配置的加密存储和读取
 */

// 加密算法配置
const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 16;
const SALT_LENGTH = 64;
const TAG_LENGTH = 16;
const KEY_LENGTH = 32;

/**
 * 从密钥派生加密密钥
 */
function deriveKey(password: string, salt: Buffer): Buffer {
  return crypto.pbkdf2Sync(password, salt, 100000, KEY_LENGTH, 'sha512');
}

/**
 * 加密敏感数据
 */
function encrypt(text: string): string {
  const salt = crypto.randomBytes(SALT_LENGTH);
  const key = deriveKey(env.jwtSecret, salt);
  const iv = crypto.randomBytes(IV_LENGTH);
  
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  
  const tag = cipher.getAuthTag();
  
  // 格式: salt:iv:tag:encrypted
  return `${salt.toString('hex')}:${iv.toString('hex')}:${tag.toString('hex')}:${encrypted}`;
}

/**
 * 解密敏感数据
 */
function decrypt(encryptedData: string): string {
  const parts = encryptedData.split(':');
  if (parts.length !== 4) {
    throw new Error('Invalid encrypted data format');
  }
  
  const salt = Buffer.from(parts[0], 'hex');
  const iv = Buffer.from(parts[1], 'hex');
  const tag = Buffer.from(parts[2], 'hex');
  const encrypted = parts[3];
  
  const key = deriveKey(env.jwtSecret, salt);
  
  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
  decipher.setAuthTag(tag);
  
  let decrypted = decipher.update(encrypted, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  
  return decrypted;
}

/**
 * 获取配置值
 */
export async function getConfig(key: string): Promise<string | null> {
  const config = await prisma.systemConfig.findUnique({
    where: { key }
  });
  
  if (!config) {
    return null;
  }
  
  if (config.isEncrypted) {
    try {
      return decrypt(config.value);
    } catch (error) {
      console.error(`Failed to decrypt config ${key}:`, error);
      throw new Error('Failed to decrypt configuration');
    }
  }
  
  return config.value;
}

/**
 * 获取多个配置值
 */
export async function getConfigs(keys: string[]): Promise<Record<string, string | null>> {
  const configs = await prisma.systemConfig.findMany({
    where: {
      key: { in: keys }
    }
  });
  
  const result: Record<string, string | null> = {};
  
  for (const key of keys) {
    const config = configs.find(c => c.key === key);
    if (!config) {
      result[key] = null;
      continue;
    }
    
    if (config.isEncrypted) {
      try {
        result[key] = decrypt(config.value);
      } catch (error) {
        console.error(`Failed to decrypt config ${key}:`, error);
        result[key] = null;
      }
    } else {
      result[key] = config.value;
    }
  }
  
  return result;
}

/**
 * 获取分类下的所有配置
 */
export async function getConfigsByCategory(category: string): Promise<Record<string, string>> {
  const configs = await prisma.systemConfig.findMany({
    where: { category }
  });
  
  const result: Record<string, string> = {};
  
  for (const config of configs) {
    if (config.isEncrypted) {
      try {
        result[config.key] = decrypt(config.value);
      } catch (error) {
        console.error(`Failed to decrypt config ${config.key}:`, error);
        // 跳过解密失败的配置
      }
    } else {
      result[config.key] = config.value;
    }
  }
  
  return result;
}

/**
 * 设置配置值
 */
export async function setConfig(
  key: string,
  value: string,
  options: {
    category: string;
    description?: string;
    isEncrypted?: boolean;
    updatedBy?: string;
  }
): Promise<void> {
  const { category, description, isEncrypted = false, updatedBy } = options;
  
  const storedValue = isEncrypted ? encrypt(value) : value;
  
  await prisma.systemConfig.upsert({
    where: { key },
    create: {
      key,
      value: storedValue,
      category,
      description,
      isEncrypted,
      createdBy: updatedBy,
      updatedBy
    },
    update: {
      value: storedValue,
      category,
      description,
      isEncrypted,
      updatedBy,
      updatedAt: new Date()
    }
  });
}

/**
 * 批量设置配置
 */
export async function setConfigs(
  configs: Array<{
    key: string;
    value: string;
    category: string;
    description?: string;
    isEncrypted?: boolean;
  }>,
  updatedBy?: string
): Promise<void> {
  await prisma.$transaction(
    configs.map(config =>
      prisma.systemConfig.upsert({
        where: { key: config.key },
        create: {
          key: config.key,
          value: config.isEncrypted ? encrypt(config.value) : config.value,
          category: config.category,
          description: config.description,
          isEncrypted: config.isEncrypted || false,
          createdBy: updatedBy,
          updatedBy
        },
        update: {
          value: config.isEncrypted ? encrypt(config.value) : config.value,
          category: config.category,
          description: config.description,
          isEncrypted: config.isEncrypted || false,
          updatedBy,
          updatedAt: new Date()
        }
      })
    )
  );
}

/**
 * 删除配置
 */
export async function deleteConfig(key: string): Promise<void> {
  await prisma.systemConfig.delete({
    where: { key }
  });
}

/**
 * 获取 Dify 配置
 */
export async function getDifyConfig() {
  const configs = await getConfigsByCategory('dify');
  
  return {
    apiUrl: configs['dify.api_url'] || '',
    apiKey: configs['dify.api_key'] || '',
    conversationId: configs['dify.conversation_id'] || 'todo-generation-conversation',
    userId: configs['dify.user_id'] || 'system-scheduler',
    maxRetries: parseInt(configs['dify.max_retries'] || '3'),
    retryDelay: parseInt(configs['dify.retry_delay'] || '2000')
  };
}

/**
 * 保存 Dify 配置
 */
export async function saveDifyConfig(
  config: {
    apiUrl: string;
    apiKey: string;
    conversationId?: string;
    userId?: string;
    maxRetries?: number;
    retryDelay?: number;
  },
  updatedBy?: string
): Promise<void> {
  const configs = [
    {
      key: 'dify.api_url',
      value: config.apiUrl,
      category: 'dify',
      description: 'Dify API URL',
      isEncrypted: false
    },
    {
      key: 'dify.api_key',
      value: config.apiKey,
      category: 'dify',
      description: 'Dify API Key',
      isEncrypted: true // API Key 加密存储
    },
    {
      key: 'dify.conversation_id',
      value: config.conversationId || 'todo-generation-conversation',
      category: 'dify',
      description: 'Dify Conversation ID',
      isEncrypted: false
    },
    {
      key: 'dify.user_id',
      value: config.userId || 'system-scheduler',
      category: 'dify',
      description: 'Dify User ID',
      isEncrypted: false
    }
  ];
  
  if (config.maxRetries !== undefined) {
    configs.push({
      key: 'dify.max_retries',
      value: config.maxRetries.toString(),
      category: 'dify',
      description: 'Maximum retry attempts',
      isEncrypted: false
    });
  }
  
  if (config.retryDelay !== undefined) {
    configs.push({
      key: 'dify.retry_delay',
      value: config.retryDelay.toString(),
      category: 'dify',
      description: 'Retry delay in milliseconds',
      isEncrypted: false
    });
  }
  
  await setConfigs(configs, updatedBy);
}

