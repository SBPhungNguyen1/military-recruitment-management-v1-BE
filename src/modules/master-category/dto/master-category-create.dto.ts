import { ApiProperty } from '@nestjs/swagger';
import { MasterCategoryCodeEnum } from 'src/common/entities/master-category.entity';
import {
  IsEnum,
  IsNotEmpty,
  IsString,
  IsUUID,
  MaxLength,
  ValidateIfNotEmpty,
} from 'src/common/validations';

export class MasterCategoryCreateDto {
  @ApiProperty({ example: 'Master Category 1' })
  @IsNotEmpty()
  @IsString()
  @MaxLength(255)
  name!: string;

  @ApiProperty({
    example: 'occupation',
    enum: MasterCategoryCodeEnum,
    description:
      'Code of the master category, used to group categories into different types',
  })
  @IsNotEmpty()
  @IsString()
  @MaxLength(100)
  @IsEnum(MasterCategoryCodeEnum)
  code!: MasterCategoryCodeEnum;

  @ApiProperty({
    example: '',
  })
  @ValidateIfNotEmpty('parent_id')
  @IsUUID('4')
  parent_id!: string;
}
