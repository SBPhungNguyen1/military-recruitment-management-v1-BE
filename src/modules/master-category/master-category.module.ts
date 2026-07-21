import { Module } from '@nestjs/common';
import { MasterCategoryController } from './master-category.controller';
import { MasterCategoryService } from './master-category.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MasterCategoryEntity } from 'src/common/entities/master-category.entity';
import { MasterCategoryRepository } from 'src/common/repositories/master-category.repository';

@Module({
  imports: [TypeOrmModule.forFeature([MasterCategoryEntity])],
  controllers: [MasterCategoryController],
  providers: [MasterCategoryService, MasterCategoryRepository],
  exports: [MasterCategoryService],
})
export class MasterCategoryModule {}
