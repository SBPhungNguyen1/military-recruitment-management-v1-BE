import { ApiProperty } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsString,
  MaxLength,
  MinLength,
} from 'src/common/validations';

export class LoginDto {
  @ApiProperty({
    example: 'admin',
  })
  @IsNotEmpty()
  @IsString()
  @MaxLength(100)
  username!: string;

  @ApiProperty({
    example: '123',
  })
  @IsNotEmpty()
  @IsString()
  @MinLength(3)
  password!: string;

  @ApiProperty({
    example: 'device_1',
  })
  @IsNotEmpty()
  @IsString()
  @MaxLength(100)
  device_id!: string;
}
