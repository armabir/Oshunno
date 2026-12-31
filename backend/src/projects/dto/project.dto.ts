import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';

export class WorkAttachmentDto {
  @IsString()
  id!: string;

  @IsString()
  name!: string;

  @IsOptional()
  @IsString()
  url?: string;

  @IsOptional()
  @IsString()
  sizeLabel?: string;
}

const COMP_TYPES = ['Monetary', 'Barter', 'Hybrid', 'Voluntary'] as const;

export class CreateProjectDto {
  @IsString()
  @MinLength(5)
  title!: string;

  @IsString()
  organizationId!: string;

  @IsOptional()
  @IsString()
  summary?: string;

  @IsString()
  @MinLength(15)
  description!: string;

  @IsString()
  category!: string;

  @IsArray()
  @IsString({ each: true })
  requiredSkills!: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  deliverables?: string[];

  @IsString()
  deadline!: string;

  @IsOptional()
  @IsString()
  workload?: string;

  @IsIn(COMP_TYPES)
  compensationType!: (typeof COMP_TYPES)[number];

  @IsOptional()
  @IsInt()
  @Min(1)
  compensationAmount?: number;

  @IsOptional()
  @IsString()
  compensationExchange?: string;
}

export class ApplyProjectDto {
  @IsString()
  @MinLength(15)
  message!: string;

  @IsString()
  proposedTimeline!: string;

  @IsOptional()
  @IsString()
  portfolioNote?: string;
}

export class UpdateApplicationStatusDto {
  @IsIn(['Pending', 'Accepted', 'Rejected'])
  status!: 'Pending' | 'Accepted' | 'Rejected';
}

export class SubmitWorkDto {
  @IsOptional()
  @IsString()
  note?: string;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => WorkAttachmentDto)
  attachments?: WorkAttachmentDto[];
}

export class RequestReworkDto {
  @IsString()
  @MinLength(5)
  reason!: string;
}

export class CompleteProjectDto {
  @IsInt()
  @Min(1)
  @Max(5)
  rating!: number;

  @IsOptional()
  @IsString()
  comment?: string;
}

export class SuspendEntityDto {
  @IsIn(['user', 'organization', 'project'])
  entityType!: 'user' | 'organization' | 'project';

  @IsString()
  entityId!: string;

  @IsBoolean()
  suspend!: boolean;

  @IsOptional()
  @IsString()
  reason?: string;
}
