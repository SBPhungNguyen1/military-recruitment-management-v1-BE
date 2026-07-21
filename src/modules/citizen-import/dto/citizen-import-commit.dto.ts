import { ApiExtraModels, ApiProperty, getSchemaPath } from '@nestjs/swagger';
import { type RecruitmentPeriodImportType } from 'src/common/entities/citizen-import.entity';
import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsString,
  IsUUID,
  Min,
} from 'src/common/validations';
import { ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ImportCommitAge17Dto } from './import-commit-age-17.dto';
import { ImportCommitAge18To27Dto } from './import-commit-age-18-27.dto';

class ImportCitizenCommitFileDto {
  @ApiProperty({
    example: 'Template_Import_DuLieu_NVQS_Tuoi17_v1.3.xlsx',
    description: 'File name',
  })
  @IsNotEmpty()
  @IsString()
  name!: string;

  @ApiProperty({
    example:
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    description: 'MIME type of the file',
  })
  @IsNotEmpty()
  @IsString()
  mime_type!: string;

  @ApiProperty({ example: 10880, description: 'File size in bytes' })
  @Type(() => Number)
  @IsNotEmpty()
  @IsInt()
  @Min(1)
  size!: number;

  @ApiProperty({
    example: '/uploads/temp/c68ac4cb-2f52-479b-8d98-dc826a728a49.xlsx',
    description: 'URL to access the file',
  })
  @IsNotEmpty()
  @IsString()
  url!: string;
}

const IMPORT_COMMIT_ROW_EXAMPLE = {
  birth_full_name: 'Nguyễn Văn A',
  preferred_full_name: 'Nguyễn Văn A',
  date_of_birth: '2000-01-01',
  identity_number: '123456789',
  education_level: '12',
  school_or_workplace: 'Trường THPT ABC',
  technical_qualification: 'Kỹ sư',
  permanent_address: '123 Đường ABC, Quận XYZ',
  current_address: '456 Đường DEF, Quận UVW',
  hamlet_village_area: 'Thôn 1, Xã 2',
  family_component: 'Thành phần gia đình',
  personal_component: 'Thành phần cá nhân',
  ethnicity: 'Kinh',
  religion: 'Không',
  number_of_siblings: 3,
  birth_order: 1,
  father_full_name: 'Nguyễn Văn B',
  father_birth_year: 1970,
  father_occupation: 'Kỹ sư',
  mother_full_name: 'Nguyễn Thị C',
  mother_birth_year: 1972,
  mother_occupation: 'Giáo viên',
  policy: '',
  management_status: 'Đang quản lý',
  note: 'Ghi chú',
};

@ApiExtraModels(ImportCommitAge17Dto, ImportCommitAge18To27Dto)
export class CitizenImportCommitDto {
  @ApiProperty({ example: 'age_17', description: 'Type: age_17, age_18_27' })
  @IsNotEmpty()
  @IsIn(['age_17', 'age_18_27'])
  import_type!: RecruitmentPeriodImportType;

  @ApiProperty({ example: '', description: 'Recruitment period ID' })
  @IsNotEmpty()
  @IsUUID('4')
  recruitment_period_id!: string;

  @ApiProperty({ type: ImportCitizenCommitFileDto })
  @ValidateNested()
  @Type(() => ImportCitizenCommitFileDto)
  file!: ImportCitizenCommitFileDto;

  @ApiProperty({
    type: 'array',
    description: 'Analyzed data rows',
    example: [IMPORT_COMMIT_ROW_EXAMPLE],
    items: {
      oneOf: [
        { $ref: getSchemaPath(ImportCommitAge17Dto) },
        { $ref: getSchemaPath(ImportCommitAge18To27Dto) },
      ],
    },
  })
  @ValidateNested({ each: true })
  @Type((options) => {
    if (options?.object?.import_type === 'age_17') {
      return ImportCommitAge17Dto;
    }
    return ImportCommitAge18To27Dto;
  })
  rows!: ImportCommitAge17Dto[] | ImportCommitAge18To27Dto[];
}
