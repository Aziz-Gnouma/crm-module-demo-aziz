import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { RecordStatus, Prisma } from '../../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { PaginatedResponse, paginate } from '../common/dto/paginated-response';
import { CreateOpportunityDto } from './dto/create-opportunity.dto';
import { UpdateOpportunityDto } from './dto/update-opportunity.dto';
import { QueryOpportunitiesDto } from './dto/query-opportunities.dto';
import { OpportunityView, toOpportunityView } from './opportunity.presenter';
import { PipelineSummary, buildPipelineSummary } from './pipeline-summary';
import {
  TERMINAL_STAGES,
  staleThresholdDate,
  startOfDay,
} from './domain/opportunity-risk';

const WITH_CLIENT = { client: true } as const;

@Injectable()
export class OpportunitiesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateOpportunityDto): Promise<OpportunityView> {
    await this.ensureClientExists(dto.clientId);

    const created = await this.prisma.opportunity.create({
      data: {
        title: dto.title,
        amount: new Prisma.Decimal(dto.amount),
        stage: dto.stage,
        expectedCloseDate: new Date(dto.expectedCloseDate),
        clientId: dto.clientId,
      },
      include: WITH_CLIENT,
    });
    return toOpportunityView(created);
  }

  async findAll(
    query: QueryOpportunitiesDto,
  ): Promise<PaginatedResponse<OpportunityView>> {
    const { page, pageSize } = query;
    const now = new Date();
    const where = this.buildWhere(query, now);

    const [rows, total] = await Promise.all([
      this.prisma.opportunity.findMany({
        where,
        include: WITH_CLIENT,
        orderBy: { expectedCloseDate: 'asc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.opportunity.count({ where }),
    ]);

    return paginate(
      rows.map((row) => toOpportunityView(row, now)),
      total,
      page,
      pageSize,
    );
  }

  async findOne(id: string): Promise<OpportunityView> {
    const opportunity = await this.prisma.opportunity.findUnique({
      where: { id },
      include: WITH_CLIENT,
    });
    if (!opportunity) {
      throw new NotFoundException(`Opportunité ${id} introuvable.`);
    }
    return toOpportunityView(opportunity);
  }

  async update(
    id: string,
    dto: UpdateOpportunityDto,
  ): Promise<OpportunityView> {
    await this.ensureExists(id);
    if (dto.clientId) {
      await this.ensureClientExists(dto.clientId);
    }

    const updated = await this.prisma.opportunity.update({
      where: { id },
      data: {
        title: dto.title,
        amount:
          dto.amount === undefined ? undefined : new Prisma.Decimal(dto.amount),
        stage: dto.stage,
        expectedCloseDate: dto.expectedCloseDate
          ? new Date(dto.expectedCloseDate)
          : undefined,
        clientId: dto.clientId,
      },
      include: WITH_CLIENT,
    });
    return toOpportunityView(updated);
  }

  async remove(id: string): Promise<void> {
    await this.ensureExists(id);
    await this.prisma.opportunity.update({
      where: { id },
      data: { status: RecordStatus.INACTIVE },
    });
  }

  async pipelineSummary(): Promise<PipelineSummary> {
    const now = new Date();
    const opportunities = await this.prisma.opportunity.findMany({
      where: { status: RecordStatus.ACTIVE },
    });
    return buildPipelineSummary(opportunities, now);
  }

  private buildWhere(
    query: QueryOpportunitiesDto,
    now: Date,
  ): Prisma.OpportunityWhereInput {
    const and: Prisma.OpportunityWhereInput[] = [
      { status: RecordStatus.ACTIVE },
    ];

    if (query.stage) {
      and.push({ stage: query.stage });
    }
    if (query.clientId) {
      and.push({ clientId: query.clientId });
    }
    if (query.clientType) {
      and.push({ client: { type: query.clientType } });
    }
    if (query.atRisk === 'true') {
      and.push({ stage: { notIn: [...TERMINAL_STAGES] } });
      and.push({
        OR: [
          { expectedCloseDate: { lt: startOfDay(now) } },
          { updatedAt: { lt: staleThresholdDate(now) } },
        ],
      });
    }

    return and.length > 0 ? { AND: and } : {};
  }

  private async ensureExists(id: string): Promise<void> {
    const count = await this.prisma.opportunity.count({ where: { id } });
    if (count === 0) {
      throw new NotFoundException(`Opportunité ${id} introuvable.`);
    }
  }

  private async ensureClientExists(clientId: string): Promise<void> {
    const count = await this.prisma.client.count({ where: { id: clientId } });
    if (count === 0) {
      throw new BadRequestException(`Client ${clientId} inexistant.`);
    }
  }
}
