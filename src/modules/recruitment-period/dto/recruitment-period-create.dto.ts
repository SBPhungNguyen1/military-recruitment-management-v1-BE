import { ApiProperty } from '@nestjs/swagger';
import { type RecruitmentPeriodType } from 'src/common/entities/recruitment-period.entity';
import {
  IsDateFormat,
  IsIn,
  IsNotEmpty,
  IsString,
  MaxLength,
} from 'src/common/validations';

export class RecruitmentPeriodCreateDto {
  @ApiProperty({ example: 'Recruitment Period 1' })
  @IsNotEmpty()
  @IsString()
  @MaxLength(255)
  name!: string;

  @ApiProperty({
    example: 'nvqs',
    description: 'Type of recruitment period, e.g., nvqs or other',
  })
  @IsNotEmpty()
  @IsIn(['nvqs', 'other'])
  type!: RecruitmentPeriodType;

  @ApiProperty({ example: 2024, description: 'Year of the recruitment period' })
  @IsNotEmpty()
  year!: number;

  @ApiProperty({
    example: '05/02/2026',
    description: 'Start date of the recruitment period',
  })
  @IsNotEmpty()
  @IsDateFormat('DD/MM/YYYY')
  start_date!: string;

  @ApiProperty({
    example: '05/12/2026',
    description: 'End date of the recruitment period',
  })
  @IsNotEmpty()
  @IsDateFormat('DD/MM/YYYY')
  end_date!: string;
}
