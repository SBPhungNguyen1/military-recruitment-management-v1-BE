import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { BaseListDto } from 'src/common/base/dto/base-list.dto';
import {
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Min,
  ValidateIfNotEmpty,
} from 'src/common/validations';

export class CitizenListDto extends BaseListDto {
  @ApiProperty({ example: '' })
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  birth_full_name?: string;

  @ApiProperty({ example: '' })
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  preferred_full_name?: string;

  @ApiProperty({ example: '' })
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  identity_number?: string;

  @ApiProperty({ example: '' })
  @ApiPropertyOptional()
  @ValidateIfNotEmpty('birth_year')
  @Type(() => Number)
  @IsOptional()
  @IsInt()
  @Min(0)
  birth_year?: number;

  @ApiProperty({ example: '' })
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  permanent_address?: string;

  @ApiProperty({ example: '' })
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  current_address?: string;

  @ApiProperty({ example: '' })
  @ApiPropertyOptional()
  @ValidateIfNotEmpty('hamlet_village_area_id')
  @IsOptional()
  @IsUUID('4')
  hamlet_village_area_id?: string;

  @ApiProperty({ example: '' })
  @ApiPropertyOptional()
  @ValidateIfNotEmpty('recruitment_period_id')
  @IsOptional()
  @IsUUID('4')
  recruitment_period_id?: string;
}
