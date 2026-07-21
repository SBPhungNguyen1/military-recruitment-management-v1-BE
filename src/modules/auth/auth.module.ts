import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserTokenEntity } from 'src/common/entities/user-token.entity';
import { OtpTokenRepository } from 'src/common/repositories/otp-token.repository';
import { UserTokenRepository } from 'src/common/repositories/user-token.repository';
import { OtpTokenEntity } from 'src/common/entities/otp-token.entity';
import { APP_GUARD } from '@nestjs/core';
import { AuthGuard } from './auth.guard';
import { UserModule } from '../user/user.module';
import { ConsumerModule } from 'src/consumers/consumer.module';

@Module({
  imports: [
    UserModule,
    TypeOrmModule.forFeature([UserTokenEntity, OtpTokenEntity]),
    ConsumerModule,
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    UserTokenRepository,
    OtpTokenRepository,
    {
      provide: APP_GUARD,
      useClass: AuthGuard,
    },
  ],
})
export class AuthModule {}
