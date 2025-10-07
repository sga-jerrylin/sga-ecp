import { FastifyInstance } from 'fastify';
import { initializeSystem } from '../../modules/system/initialize.service.js';
import { initializeSystemSchema } from '../../modules/system/initialize.schemas.js';
import { parseExcelFiles } from '../../modules/system/excel-import.service.js';

export async function registerInitializeRoutes(app: FastifyInstance) {
  // 批量导入系统初始化数据（JSON）
  app.post('/', async (request, reply) => {
    try {
      const data = initializeSystemSchema.parse(request.body);
      const result = await initializeSystem(data);
      return reply.code(201).send(result);
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return reply.code(400).send({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: '数据校验失败',
            details: error.errors
          }
        });
      }
      throw error;
    }
  });

  // 批量导入系统初始化数据（Excel 文件上传）
  app.post('/upload', async (request, reply) => {
    try {
      const parts = request.parts();
      const files = new Map<string, Buffer>();

      for await (const part of parts) {
        if (part.type === 'file') {
          const buffer = await part.toBuffer();
          files.set(part.filename, buffer);
        }
      }

      if (files.size === 0) {
        return reply.code(400).send({
          success: false,
          error: {
            code: 'NO_FILES',
            message: '未上传任何文件'
          }
        });
      }

      // 解析 Excel 文件
      const data = parseExcelFiles(files);

      // 验证数据
      const validatedData = initializeSystemSchema.parse(data);

      // 导入数据
      const result = await initializeSystem(validatedData);

      return reply.code(201).send(result);
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return reply.code(400).send({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: '数据校验失败',
            details: error.errors
          }
        });
      }

      return reply.code(500).send({
        success: false,
        error: {
          code: 'IMPORT_ERROR',
          message: error.message || '导入失败'
        }
      });
    }
  });
}

