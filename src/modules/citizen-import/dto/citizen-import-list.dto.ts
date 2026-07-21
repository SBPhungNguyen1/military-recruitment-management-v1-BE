import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { BaseListDto } from 'src/common/base/dto/base-list.dto';
import { type RecruitmentPeriodImportType } from 'src/common/entities/citizen-import.entity';
import {
  IsIn,
  IsOptional,
  IsString,
  IsUUID,
  ValidateIfNotEmpty,
} from 'src/common/validations';

export class CitizenImportListDto extends BaseListDto {
  @ApiProperty({ example: '' })
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ example: '', description: 'Type: age_17, age_18_27' })
  @ApiPropertyOptional()
  @ValidateIfNotEmpty('type')
  @IsOptional()
  @IsString()
  @IsIn(['age_17', 'age_18_27'])
  type?: RecruitmentPeriodImportType;

  @ApiProperty({ example: '', description: 'Recruitment period ID' })
  @ApiPropertyOptional()
  @ValidateIfNotEmpty('recruitment_period_id')
  @IsOptional()
  @IsUUID('4')
  recruitment_period_id?: string;

  @ApiProperty({
    example: '',
    description: 'Date range in format "DD/MM/YYYY - DD/MM/YYYY"',
  })
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @ValidateIfNotEmpty('date_range')
  date_range?: string;
}
