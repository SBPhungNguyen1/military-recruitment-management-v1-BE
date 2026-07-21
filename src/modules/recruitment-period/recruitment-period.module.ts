import { Module } from '@nestjs/common';
import { RecruitmentPeriodController } from './recruitment-period.controller';
import { RecruitmentPeriodService } from './recruitment-period.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RecruitmentPeriodEntity } from 'src/common/entities/recruitment-period.entity';
import { RecruitmentPeriodRepository } from 'src/common/repositories/recruitment-period.repository';

@Module({
  imports: [TypeOrmModule.forFeature([RecruitmentPeriodEntity])],
  controllers: [RecruitmentPeriodController],
  providers: [RecruitmentPeriodService, RecruitmentPeriodRepository],
  exports: [RecruitmentPeriodService],
})
export class RecruitmentPeriodModule {}
