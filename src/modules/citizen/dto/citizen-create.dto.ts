import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { DATE_F_ISO } from 'src/common/constants';
import {
  IsDateFormat,
  IsInt,
  IsNotEmpty,
  IsString,
  IsUUID,
  MaxLength,
  Min,
  ValidateIfNotEmpty,
} from 'src/common/validations';

export class CitizenCreateDto {
  @ApiProperty({ example: 'Nguyen Van A' })
  @IsNotEmpty()
  @IsString()
  @MaxLength(150)
  birth_full_name!: string;

  @ApiProperty({ example: 'Nguyen Van A' })
  @IsNotEmpty()
  @IsString()
  @MaxLength(150)
  preferred_full_name!: string;

  @ApiProperty({ example: '2000-01-01' })
  @IsNotEmpty()
  @IsDateFormat(DATE_F_ISO)
  date_of_birth!: string;

  @ApiProperty({ example: '123456789' })
  @IsNotEmpty()
  @IsString()
  @MaxLength(20)
  identity_number!: string;

  @ApiProperty({ example: '123 Main St' })
  @IsString()
  @MaxLength(255)
  permanent_address!: string;

  @ApiProperty({ example: '456 Another St' })
  @IsString()
  @MaxLength(255)
  current_address!: string;

  @ApiProperty({ example: '' })
  @ValidateIfNotEmpty('hamlet_village_area_id')
  @IsUUID('4')
  hamlet_village_area_id!: string;

  @ApiProperty({ example: '' })
  @ValidateIfNotEmpty('family_component_id')
  @IsUUID('4')
  family_component_id!: string;

  @ApiProperty({ example: '' })
  @ValidateIfNotEmpty('personal_component_id')
  @IsUUID('4')
  personal_component_id!: string;

  @ApiProperty({ example: '' })
  @ValidateIfNotEmpty('ethnicity_id')
  @IsUUID('4')
  ethnicity_id!: string;

  @ApiProperty({ example: '' })
  @ValidateIfNotEmpty('religion_id')
  @IsUUID('4')
  religion_id!: string;

  @ApiProperty({ example: 'Nguyen Van C' })
  @IsString()
  @MaxLength(255)
  father_full_name!: string;

  @ApiProperty({ example: 2000 })
  @Type(() => Number)
  @IsInt()
  @Min(0)
  mother_birth_year!: number;

  @ApiProperty({ example: '' })
  @ValidateIfNotEmpty('father_occupation_id')
  @IsUUID('4')
  father_occupation_id!: string;

  @ApiProperty({ example: '' })
  @ValidateIfNotEmpty('education_level_id')
  @IsUUID('4')
  education_level_id!: string;

  @ApiProperty({ example: 'School 1' })
  @IsString()
  @MaxLength(255)
  school_or_workplace!: string;

  @ApiProperty({ example: 'Technical Qualification 1' })
  @IsString()
  @MaxLength(255)
  technical_qualification!: string;

  @ApiProperty({ example: 2 })
  @Type(() => Number)
  @IsInt()
  @Min(0)
  number_of_siblings!: number;

  @ApiProperty({ example: 1 })
  @Type(() => Number)
  @IsInt()
  @Min(0)
  birth_order!: number;

  @ApiProperty({ example: 'Policy 1' })
  @IsString()
  @MaxLength(255)
  policy!: string;

  @ApiProperty({ example: '' })
  @ValidateIfNotEmpty('management_status_id')
  @IsUUID('4')
  management_status_id!: string;

  @ApiProperty({ example: '' })
  @ValidateIfNotEmpty('occupation_id')
  @IsUUID('4')
  occupation_id!: string;

  @ApiProperty({ example: '' })
  @ValidateIfNotEmpty('party_membership_id')
  @IsUUID('4')
  party_membership_id!: string;

  @ApiProperty({ example: 'Nguyen Van D' })
  @IsString()
  @MaxLength(255)
  spouse_full_name!: string;

  @ApiProperty({ example: 2000 })
  @Type(() => Number)
  @IsInt()
  @Min(0)
  spouse_birth_year!: number;

  @ApiProperty({ example: '' })
  @ValidateIfNotEmpty('spouse_occupation_id')
  @IsUUID('4')
  spouse_occupation_id!: string;

  @ApiProperty({ example: '' })
  @ValidateIfNotEmpty('health_classification_id')
  @IsUUID('4')
  health_classification_id!: string;

  @ApiProperty({ example: '' })
  @ValidateIfNotEmpty('military_classification_id')
  @IsUUID('4')
  military_classification_id!: string;

  @ApiProperty({ example: '' })
  @ValidateIfNotEmpty('military_classification_level_2_id')
  @IsUUID('4')
  military_classification_level_2_id!: string;

  @ApiProperty({ example: 'Reason 1' })
  @IsString()
  reason!: string;

  @ApiProperty({ example: 'Note 1' })
  @IsString()
  @MaxLength(255)
  note!: string;

  @ApiProperty({ example: '' })
  @ValidateIfNotEmpty('gender_id')
  @IsUUID('4')
  gender_id!: string;

  @ApiProperty({ example: '' })
  @ValidateIfNotEmpty('recruitment_period_id')
  @IsUUID('4')
  recruitment_period_id!: string;
}
