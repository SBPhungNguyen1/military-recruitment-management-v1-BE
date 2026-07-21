import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsNotEmpty,
  IsString,
  MaxLength,
} from 'src/common/validations';

export class ForgotPasswordDto {
  @ApiProperty({
    example: 'testing1@honeynet.vn',
  })
  @IsNotEmpty()
  @IsString()
  @IsEmail()
  @MaxLength(100)
  email!: string;
}
