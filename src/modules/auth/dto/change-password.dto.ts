import { ApiProperty } from '@nestjs/swagger';
import { MinLength } from 'class-validator';
import {
  CompareField,
  IsEmail,
  IsNotEmpty,
  IsString,
  MaxLength,
} from 'src/common/validations';

export class ChangePasswordDto {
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

  @ApiProperty({
    example: '',
  })
  @IsNotEmpty()
  @IsString()
  @MaxLength(100)
  new_password!: string;

  @ApiProperty({
    example: '',
  })
  @CompareField('new_password')
  @IsNotEmpty()
  @IsString()
  @MaxLength(100)
  confirm_new_password!: string;
}
