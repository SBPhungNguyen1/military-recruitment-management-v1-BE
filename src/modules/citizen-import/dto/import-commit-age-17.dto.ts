import { ApiProperty } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsString,
  MinLength,
  MaxLength,
  IsInt,
  ValidateIfNotEmpty,
} from 'src/common/validations';
import { DATE_F_ISO } from 'src/common/constants';
import { IsDateFormat } from 'src/common/validations';
import { Type } from 'class-transformer';

export class ImportCommitAge17Dto {
  @ApiProperty({ example: 'Nguyễn Văn A', description: 'Họ và tên khai sinh' })
  @IsNotEmpty()
  @IsString()
  birth_full_name!: string;

  @ApiProperty({ example: 'Nguyễn Văn A', description: 'Họ và tên thường gọi' })
  @IsString()
  preferred_full_name!: string;

  @ApiProperty({ example: '2000-01-01', description: 'Ngày sinh' })
  @ValidateIfNotEmpty('date_of_birth')
  @IsString()
  @IsDateFormat(DATE_F_ISO)
  date_of_birth!: string;

  @ApiProperty({ example: '123456789', description: 'Số CMND/CCCD' })
  @ValidateIfNotEmpty('identity_number')
  @IsString()
  @MinLength(9)
  @MaxLength(12)
  identity_number!: string;

  @ApiProperty({ example: '12', description: 'Trình độ học vấn' })
  @IsString()
  education_level!: string;

  @ApiProperty({
    example: 'Trường THPT ABC',
    description: 'Trường học hoặc nơi làm việc',
  })
  @IsString()
  school_or_workplace!: string;

  @ApiProperty({ example: 'Kỹ sư', description: 'Trình độ chuyên môn' })
  @IsString()
  technical_qualification!: string;

  @ApiProperty({
    example: '123 Đường ABC, Quận XYZ',
    description: 'Địa chỉ thường trú',
  })
  @IsString()
  permanent_address!: string;

  @ApiProperty({
    example: '456 Đường DEF, Quận UVW',
    description: 'Địa chỉ hiện tại',
  })
  @IsString()
  current_address!: string;

  @ApiProperty({ example: 'Thôn 1, Xã 2', description: 'Thôn, làng, khu vực' })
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

  @ApiProperty({ example: 'Không', description: 'Tôn giáo' })
  @IsString()
  religion!: string;

  @ApiProperty({ example: 3, description: 'Số lượng anh chị em' })
  @Type(() => Number)
  @IsInt()
  number_of_siblings!: number;

  @ApiProperty({ example: 1, description: 'Là con thứ mấy' })
  @Type(() => Number)
  @IsInt()
  birth_order!: number;

  @ApiProperty({ example: 'Nguyễn Văn B', description: 'Họ và tên cha' })
  @IsString()
  father_full_name!: string;

  @ApiProperty({ example: 1970, description: 'Năm sinh cha' })
  @Type(() => Number)
  @IsInt()
  father_birth_year!: number;

  @ApiProperty({ example: 'Kỹ sư', description: 'Nghề nghiệp cha' })
  @IsString()
  father_occupation!: string;

  @ApiProperty({ example: 'Nguyễn Thị C', description: 'Họ và tên mẹ' })
  @IsString()
  mother_full_name!: string;

  @ApiProperty({ example: 1972, description: 'Năm sinh mẹ' })
  @Type(() => Number)
  @IsInt()
  mother_birth_year!: number;

  @ApiProperty({ example: 'Giáo viên', description: 'Nghề nghiệp mẹ' })
  @IsString()
  mother_occupation!: string;

  @ApiProperty({ example: '', description: 'Chính sách' })
  @IsString()
  policy!: string;

  @ApiProperty({ example: 'Đang quản lý', description: 'Trạng thái quản lý' })
  @IsString()
  management_status!: string;

  @ApiProperty({ example: 'Ghi chú', description: 'Ghi chú' })
  @IsString()
  note!: string;
}
