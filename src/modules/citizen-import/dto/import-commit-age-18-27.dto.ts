import { ApiProperty } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsString,
  MinLength,
  MaxLength,
  IsInt,
  Min,
  ValidateIfNotEmpty,
} from 'src/common/validations';
import { DATE_F_ISO } from 'src/common/constants';
import { IsDateFormat } from 'src/common/validations';
import { Type } from 'class-transformer';

export class ImportCommitAge18To27Dto {
  @ApiProperty({ example: 'Nguyễn Văn A', description: 'Họ và tên khai sinh' })
  @IsNotEmpty()
  @IsString()
  @MaxLength(150)
  birth_full_name!: string;

  @ApiProperty({ example: 'Nguyễn Văn A', description: 'Họ và tên thường gọi' })
  @IsString()
  @MaxLength(150)
  preferred_full_name!: string;

  @ApiProperty({ example: '2000-01-01', description: 'Ngày sinh' })
  @ValidateIfNotEmpty('date_of_birth')
  @IsDateFormat(DATE_F_ISO)
  date_of_birth!: string;

  @ApiProperty({ example: '123456789', description: 'Số CMND/CCCD' })
  @ValidateIfNotEmpty('identity_number')
  @IsString()
  @MaxLength(20)
  @MinLength(5)
  identity_number!: string;

  @ApiProperty({ example: 'Công nhân', description: 'Nghề nghiệp' })
  @IsString()
  occupation!: string;

  @ApiProperty({ example: 'Công ty ABC', description: 'Nơi làm việc' })
  @IsString()
  workplace!: string;

  @ApiProperty({
    example: '123 Đường ABC, Phường XYZ, Quận 1, TP.HCM',
    description: 'Địa chỉ thường trú',
  })
  @IsString()
  permanent_address!: string;

  @ApiProperty({
    example: '456 Đường DEF, Phường UVW, Quận 2, TP.HCM',
    description: 'Địa chỉ hiện tại',
  })
  @IsString()
  current_address!: string;

  @ApiProperty({
    example: 'Ấp 1, Xã ABC, Huyện XYZ, Tỉnh TP.HCM',
    description: 'Thôn/Ấp/Khu Phố',
  })
  @IsString()
  hamlet_village_area!: string;

  @ApiProperty({
    example: 'Thành phần gia đình',
    description: 'Thành phần gia đình',
  })
  @IsString()
  family_component!: string;

  @ApiProperty({
    example: 'Thành phần cá nhân',
    description: 'Thành phần cá nhân',
  })
  @IsString()
  personal_component!: string;

  @ApiProperty({ example: 'Kinh', description: 'Dân tộc' })
  @IsString()
  ethnicity!: string;

  @ApiProperty({ example: 'Phật giáo', description: 'Tôn giáo' })
  @IsString()
  religion!: string;

  @ApiProperty({ example: 'CĐ', description: 'Trình độ học vấn' })
  @IsString()
  education_level!: string;

  @ApiProperty({ example: 'Kỹ sư', description: 'Trình độ CMKT' })
  @IsString()
  technical_qualification!: string;

  @ApiProperty({ example: 'Đảng viên', description: 'Tình trạng Đảng/Đoàn' })
  @IsString()
  party_membership!: string;

  @ApiProperty({ example: 'Nguyễn Văn B', description: 'Họ và tên cha' })
  @IsString()
  father_full_name!: string;

  @ApiProperty({ example: '1970', description: 'Năm sinh cha' })
  @Type(() => Number)
  @IsInt()
  @Min(0)
  father_birth_year!: number;

  @ApiProperty({ example: 'Công nhân', description: 'Nghề nghiệp cha' })
  @IsString()
  father_occupation!: string;

  @ApiProperty({ example: 'Nguyễn Thị C', description: 'Họ và tên mẹ' })
  @IsString()
  mother_full_name!: string;

  @ApiProperty({ example: '1972', description: 'Năm sinh mẹ' })
  @Type(() => Number)
  @IsInt()
  @Min(0)
  mother_birth_year!: number;

  @ApiProperty({ example: 'Giáo viên', description: 'Nghề nghiệp mẹ' })
  @IsString()
  mother_occupation!: string;

  @ApiProperty({ example: 'Nguyễn Văn D', description: 'Họ và tên vợ/chồng' })
  @IsString()
  spouse_full_name!: string;

  @ApiProperty({ example: '2000', description: 'Năm sinh vợ/chồng' })
  @Type(() => Number)
  @IsInt()
  @Min(0)
  spouse_birth_year!: number;

  @ApiProperty({ example: 'Kỹ sư', description: 'Nghề nghiệp vợ/chồng' })
  @IsString()
  spouse_occupation!: string;

  @ApiProperty({ example: 'Đủ điều kiện', description: 'Phân loại sức khỏe' })
  @IsString()
  health_classification!: string;

  @ApiProperty({ example: 'Miễn gọi nhập ngũ', description: 'Phân loại NVQS' })
  @IsString()
  military_classification!: string;

  @ApiProperty({ example: 'Lý do', description: 'Lý do' })
  @IsString()
  reason!: string;

  @ApiProperty({ example: 'Ghi chú', description: 'Ghi chú' })
  @IsString()
  note!: string;
}
