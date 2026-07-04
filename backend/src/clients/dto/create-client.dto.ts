import {
  IsEmail,
  IsEnum,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
  ValidateIf,
} from 'class-validator';
import { ClientType } from '../../../generated/prisma/client';

export class CreateClientDto {
  @IsEnum(ClientType)
  type!: ClientType;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  phone?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  notes?: string;

  @ValidateIf((o: CreateClientDto) => o.type === ClientType.COMPANY)
  @IsString()
  @MinLength(1)
  @MaxLength(150)
  companyName?: string;

  @ValidateIf((o: CreateClientDto) => o.type === ClientType.COMPANY)
  @Matches(/^\d{14}$/, {
    message: 'Le SIRET doit contenir exactement 14 chiffres.',
  })
  siret?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  industry?: string;

  @ValidateIf((o: CreateClientDto) => o.type === ClientType.INDIVIDUAL)
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  firstName?: string;

  @ValidateIf((o: CreateClientDto) => o.type === ClientType.INDIVIDUAL)
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  lastName?: string;
}
