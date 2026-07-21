import { Injectable } from '@nestjs/common';
import { OtpTokenRepository } from 'src/common/repositories/otp-token.repository';
import { UserTokenRepository } from 'src/common/repositories/user-token.repository';
import { LoginDto } from './dto/login.dto';
import {
  comparePassword,
  hashPassword,
  isValidEmail,
  parseExpiresIn,
  throwError,
} from 'src/common/helpers';
import { I18nService } from 'nestjs-i18n';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { UserService } from '../user/user.service';
import { ShareService } from '../share/share.service';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { QUEUE_JOB_SEND_EMAIL, QUEUE_NAME_EMAIL } from 'src/common/constants';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import { MoreThan } from 'typeorm';
import { ChangePasswordDto } from './dto/change-password.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UserService,
    private readonly userTokenRepo: UserTokenRepository,
    private readonly otpTokenRepo: OtpTokenRepository,
    private readonly i18n: I18nService,
    private readonly shareService: ShareService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    @InjectQueue(QUEUE_NAME_EMAIL) private readonly emailQueue: Queue,
  ) {}

  async login(data: LoginDto, ip: string) {
    const user = await this.userService.findOneByUsername(data.username, {
      selectPassword: true,
    });
    if (!user) {
      // Username or password is incorrect
      throwError(this.i18n.t('index.username_or_password_incorrect'));
      return;
    }
    if (!(await comparePassword(data.password, user.password || ''))) {
      throwError(this.i18n.t('index.username_or_password_incorrect'));
    }
    if (user.status === 0) {
      throwError(
        this.i18n.t('index._inactive', {
          args: { o: 'user' },
        }),
      );
    }
    const payload = { user_id: user.id };
    const accessToken = await this.jwtService.signAsync(payload);
    const accessTokenExpiresIn =
      this.configService.getOrThrow<string>('JWT_EXPIRES_IN');
    await this.userTokenRepo.saveItem(
      user,
      data.device_id,
      accessToken,
      new Date(Date.now() + parseExpiresIn(accessTokenExpiresIn)),
    );
    await this.shareService.createUserLog(
      'auth',
      'login',
      {
        id: user.id,
        username: user.username,
        ip,
      },
      {
        created_by: user.id,
      },
    );
    return {
      access_token: accessToken,
      access_token_expires_in: accessTokenExpiresIn,
      user: { id: user.id, username: user.username, email: user.email },
    };
  }

  async logout(userId: string, deviceId: string) {
    const userToken = await this.userTokenRepo.findOne({
      where: {
        user: { id: userId },
        device_id: deviceId,
      },
    });
    if (userToken) {
      await this.userTokenRepo.delete({ id: userToken.id });
    }
  }

  async forgotPassword(data: ForgotPasswordDto) {
    const user = await this.userService.findOneByEmail(data.email);
    if (!user) {
      return throwError(
        this.i18n.t('index._not_found', { args: { o: 'user' } }),
      );
    }
    if (!isValidEmail(data.email)) {
      return throwError(
        this.i18n.t('index.invalid_', { args: { o: 'email' } }),
      );
    }
    // Generate OTP and save to database
    const otpToken = await this.otpTokenRepo.generateOtpToken();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // OTP expires in 10 minutes
    await this.otpTokenRepo.saveItem(
      user.id,
      'mail',
      data.email,
      otpToken,
      expiresAt,
    );
    // Push OTP to message queue for sending email
    await this.emailQueue.add(QUEUE_JOB_SEND_EMAIL, {
      to: data.email,
      subject: this.i18n.t('index.email_subject_forgot_password'),
      template: 'forgot-password',
      language: this.shareService.getCurrentLang(),
      context: {
        name: user.name,
        otp_token: otpToken,
      },
    });
  }

  async verifyOtpToken(data: VerifyOtpDto) {
    const otpToken = await this.otpTokenRepo.findOneBy({
      type: 'mail',
      target: data.email,
      token: data.otp,
      expires_at: MoreThan(new Date()),
      is_used: 0,
    });
    if (!otpToken) {
      return throwError(this.i18n.t('index.invalid_', { args: { o: 'otp' } }));
    }
    return true;
  }

  async changePassword(data: ChangePasswordDto) {
    const user = await this.userService.findOneByEmail(data.email, {
      selectPassword: true,
    });
    if (!user) {
      return throwError(
        this.i18n.t('index._not_found', { args: { o: 'user' } }),
      );
    }
    if (!isValidEmail(data.email)) {
      return throwError(
        this.i18n.t('index.invalid_', { args: { o: 'email' } }),
      );
    }
    const otpToken = await this.otpTokenRepo.findOneBy({
      type: 'mail',
      target: data.email,
      token: data.otp,
      expires_at: MoreThan(new Date()),
      is_used: 0,
    });
    if (!otpToken) {
      return throwError(this.i18n.t('index.invalid_', { args: { o: 'otp' } }));
    }
    // Mark OTP token as used
    await this.otpTokenRepo.update({ id: otpToken.id }, { is_used: 1 });
    // Update user password
    await this.userService
      .getUserRepository()
      .update(
        { id: user.id },
        { password: await hashPassword(data.new_password) },
      );
    // Create user log
    await this.shareService.createUserLog(
      'Auth',
      'Change Password',
      { id: user.id, username: user.username, email: user.email },
      {
        created_by: user.id,
      },
    );
    // Push notification to message queue for sending email
    await this.emailQueue.add(QUEUE_JOB_SEND_EMAIL, {
      to: data.email,
      subject: this.i18n.t('index.email_subject_change_password'),
      template: 'change-password',
      language: this.shareService.getCurrentLang(),
      context: {
        name: user.name,
      },
    });
  }
}
