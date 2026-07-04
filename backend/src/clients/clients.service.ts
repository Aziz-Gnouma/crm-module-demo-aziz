import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, RecordStatus } from '../../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { PaginatedResponse, paginate } from '../common/dto/paginated-response';
import { CreateClientDto } from './dto/create-client.dto';
import { UpdateClientDto } from './dto/update-client.dto';
import { QueryClientsDto } from './dto/query-clients.dto';
import { ClientView, toClientView } from './client.presenter';

@Injectable()
export class ClientsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateClientDto): Promise<ClientView> {
    const client = await this.prisma.client.create({ data: dto });
    return toClientView(client);
  }

  async findAll(
    query: QueryClientsDto,
  ): Promise<PaginatedResponse<ClientView>> {
    const { page, pageSize, type } = query;
    const where: Prisma.ClientWhereInput = {
      status: RecordStatus.ACTIVE,
      ...(type ? { type } : {}),
    };

    const [rows, total] = await Promise.all([
      this.prisma.client.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.client.count({ where }),
    ]);

    return paginate(rows.map(toClientView), total, page, pageSize);
  }

  async findOne(id: string): Promise<ClientView> {
    const client = await this.prisma.client.findUnique({ where: { id } });
    if (!client) {
      throw new NotFoundException(`Client ${id} introuvable.`);
    }
    return toClientView(client);
  }

  async update(id: string, dto: UpdateClientDto): Promise<ClientView> {
    await this.ensureExists(id);
    const client = await this.prisma.client.update({
      where: { id },
      data: dto,
    });
    return toClientView(client);
  }

  async remove(id: string): Promise<void> {
    await this.ensureExists(id);
    await this.prisma.client.update({
      where: { id },
      data: { status: RecordStatus.INACTIVE },
    });
  }

  private async ensureExists(id: string): Promise<void> {
    const count = await this.prisma.client.count({ where: { id } });
    if (count === 0) {
      throw new NotFoundException(`Client ${id} introuvable.`);
    }
  }
}
