import { ApiProperty } from '@nestjs/swagger';
import { type RecruitmentPeriodStatusType } from 'src/common/entities/recruitment-period.entity';
import { IsIn, IsNotEmpty, IsString } from 'src/common/validations';

export class RecruitmentPeriodUpdateStatusDto {
  @ApiProperty({
    example: 'preparation',
    description: 'Status: preparation, on-going, completed',
  })
  @IsNotEmpty()
  @IsString()
  @IsIn(['preparation', 'on-going', 'completed'])
  status!: RecruitmentPeriodStatusType;
}
