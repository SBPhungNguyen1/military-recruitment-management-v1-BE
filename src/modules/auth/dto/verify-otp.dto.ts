import { ApiProperty } from '@nestjs/swagger';
import { MinLength } from 'class-validator';
import {
  IsEmail,
  IsNotEmpty,
  IsString,
  MaxLength,
} from 'src/common/validations';

export class VerifyOtpDto {
  @ApiProperty({
    example: 'testing1@honeynet.vn',
  })
  @IsNotEmpty()
  @IsString()
  @IsEmail()
  @MaxLength(100)
  email!: string;

  @ApiProperty({
    example: '',
  })
  @IsNotEmpty()
  @IsString()
  @MaxLength(6)
  @MinLength(6)
  otp!: string;
}
