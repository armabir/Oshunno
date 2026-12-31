import { IsEmail, IsIn, IsOptional, IsString, MinLength } from 'class-validator';

const ORG_TYPES = ['Business', 'Club', 'Team', 'Startup', 'Other'] as const;

export class CreateOrganizationDto {
  @IsString()
  @MinLength(2)
  name!: string;

  @IsIn(ORG_TYPES)
  type!: (typeof ORG_TYPES)[number];

  @IsOptional()
  @IsString()
  logoUrl?: string;

  @IsOptional()
  @IsString()
  logoColor?: string;

  @IsString()
  @MinLength(10)
  description!: string;

  @IsOptional()
  @IsString()
  website?: string;

  @IsOptional()
  @IsString()
  socialLink?: string;

  @IsOptional()
  @IsString()
  universityAffiliation?: string;

  @IsOptional()
  @IsString()
  location?: string;

  @IsOptional()
  @IsEmail()
  contactEmail?: string;
}

export class UpdateOrganizationDto {
  @IsOptional()
  @IsString()
  @MinLength(2)
  name?: string;

  @IsOptional()
  @IsIn(ORG_TYPES)
  type?: (typeof ORG_TYPES)[number];

  @IsOptional()
  @IsString()
  logoUrl?: string;

  @IsOptional()
  @IsString()
  logoColor?: string;

  @IsOptional()
  @IsString()
  @MinLength(10)
  description?: string;

  @IsOptional()
  @IsString()
  website?: string;

  @IsOptional()
  @IsString()
  socialLink?: string;

  @IsOptional()
  @IsString()
  universityAffiliation?: string;

  @IsOptional()
  @IsString()
  location?: string;

  @IsOptional()
  @IsEmail()
  contactEmail?: string;
}

