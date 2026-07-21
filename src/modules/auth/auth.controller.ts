import { Body, Controller, Ip, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { LoginDto } from './dto/login.dto';
import { AuthService } from './auth.service';
import { Public } from 'src/common/decorators/is-public.decorator';
import { CurrentUserId } from 'src/common/decorators/current-user-id.decorator';
import { LogoutDto } from './dto/logout.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import { ChangePasswordDto } from './dto/change-password.dto';

@Controller('auth')
@ApiTags('Auth')
@ApiBearerAuth()
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('login')
  async login(@Body() data: LoginDto, @Ip() ip: string) {
    return await this.authService.login(data, ip);
  }

  @Post('logout')
  async logout(@CurrentUserId() userId: string, @Body() data: LogoutDto) {
    return await this.authService.logout(userId, data.device_id);
  }

  @Public()
  @Post('forgot-password')
  async forgotPassword(@Body() data: ForgotPasswordDto) {
    await this.authService.forgotPassword(data);
  }

  @Public()
  @Post('verify-otp')
  async verifyOtp(@Body() data: VerifyOtpDto) {
    await this.authService.verifyOtpToken(data);
  }

  @Public()
  @Post('reset-password')
  async resetPassword(@Body() data: ChangePasswordDto) {
    await this.authService.changePassword(data);
  }
}
