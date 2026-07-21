import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength } from 'src/common/validations';

export class LogoutDto {
  @ApiProperty({
    example: 'device_1',
  })
  @IsNotEmpty()
  @IsString()
  @MaxLength(100)
  device_id!: string;
}
