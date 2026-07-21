import { Module } from '@nestjs/common';
import { CitizenImportController } from './citizen-import.controller';
import { CitizenImportService } from './citizen-import.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CitizenImportEntity } from 'src/common/entities/citizen-import.entity';
import { CitizenImportRepository } from 'src/common/repositories/citizen-import.repository';
import { CitizenModule } from '../citizen/citizen.module';
import { MasterCategoryModule } from '../master-category/master-category.module';
import { RecruitmentPeriodModule } from '../recruitment-period/recruitment-period.module';

@Module({
  imports: [
    CitizenModule,
    RecruitmentPeriodModule,
    MasterCategoryModule,
    TypeOrmModule.forFeature([CitizenImportEntity]),
  ],
  controllers: [CitizenImportController],
  providers: [CitizenImportService, CitizenImportRepository],
})
export class CitizenImportModule {}
