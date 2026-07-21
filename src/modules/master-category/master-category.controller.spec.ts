import { Test, TestingModule } from '@nestjs/testing';
import { MasterCategoryController } from './master-category.controller';

describe('MasterCategoryController', () => {
  let controller: MasterCategoryController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [MasterCategoryController],
    }).compile();

    controller = module.get<MasterCategoryController>(MasterCategoryController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
