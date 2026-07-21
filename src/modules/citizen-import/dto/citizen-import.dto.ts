import { ApiProperty } from '@nestjs/swagger';
import { type RecruitmentPeriodImportType } from 'src/common/entities/citizen-import.entity';
import { IsIn, IsNotEmpty, IsUUID } from 'src/common/validations';

export class CitizenImportDto {
  @ApiProperty({ example: 'age_17', description: 'Type: age_17, age_18_27' })
  @IsNotEmpty()
  @IsIn(['age_17', 'age_18_27'])
  import_type!: RecruitmentPeriodImportType;

  @ApiProperty({ example: '', description: 'Recruitment period ID' })
  @IsNotEmpty()
  @IsUUID('4')
  recruitment_period_id!: string;
}
