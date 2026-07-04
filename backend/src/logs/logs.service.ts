import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PaginatedResponse, paginate } from '../common/dto/paginated-response';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto';
import { RequestLog } from '../../generated/prisma/client';

@Injectable()
export class LogsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(
    query: PaginationQueryDto,
  ): Promise<PaginatedResponse<RequestLog>> {
    const { page, pageSize } = query;
    const [data, total] = await Promise.all([
      this.prisma.requestLog.findMany({
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.requestLog.count(),
    ]);
    return paginate(data, total, page, pageSize);
  }
}
