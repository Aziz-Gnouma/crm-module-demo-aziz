import { Type } from 'class-transformer';
import {
  IsDateString,
  IsEnum,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  MinLength,
} from 'class-validator';
import { PipelineStage } from '../../../generated/prisma/client';

export class CreateOpportunityDto {
  @IsString()
  @MinLength(1)
  @MaxLength(150)
  title!: string;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  @Max(1_000_000_000)
  amount!: number;

  @IsOptional()
  @IsEnum(PipelineStage)
  stage?: PipelineStage;

  @IsDateString()
  expectedCloseDate!: string;

  @IsUUID()
  clientId!: string;
}
