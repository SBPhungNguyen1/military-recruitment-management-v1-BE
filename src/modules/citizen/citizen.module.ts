import { Module } from '@nestjs/common';
import { CitizenController } from './citizen.controller';
import { CitizenService } from './citizen.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CitizenEntity } from 'src/common/entities/citizen.entity';
import { CitizenRepository } from 'src/common/repositories/citizen.repository';

@Module({
  imports: [TypeOrmModule.forFeature([CitizenEntity])],
  controllers: [CitizenController],
  providers: [CitizenService, CitizenRepository],
  exports: [CitizenService],
})
export class CitizenModule {}
