import { Test, TestingModule } from '@nestjs/testing';
import { CitizenImportController } from './citizen-import.controller';

describe('CitizenImportController', () => {
  let controller: CitizenImportController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CitizenImportController],
    }).compile();

    controller = module.get<CitizenImportController>(CitizenImportController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
