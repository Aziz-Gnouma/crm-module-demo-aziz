import { IsEnum, IsOptional } from 'class-validator';
import { ClientType } from '../../../generated/prisma/client';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';

export class QueryClientsDto extends PaginationQueryDto {
  @IsOptional()
  @IsEnum(ClientType)
  type?: ClientType;
}
