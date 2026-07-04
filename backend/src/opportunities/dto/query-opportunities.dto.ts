import { IsBooleanString, IsEnum, IsOptional, IsUUID } from 'class-validator';
import { ClientType, PipelineStage } from '../../../generated/prisma/client';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';

export class QueryOpportunitiesDto extends PaginationQueryDto {
  @IsOptional()
  @IsEnum(PipelineStage)
  stage?: PipelineStage;

  @IsOptional()
  @IsEnum(ClientType)
  clientType?: ClientType;

  @IsOptional()
  @IsUUID()
  clientId?: string;

  @IsOptional()
  @IsBooleanString()
  atRisk?: string;
}
