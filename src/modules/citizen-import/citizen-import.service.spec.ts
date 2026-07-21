import { Test, TestingModule } from '@nestjs/testing';
import { CitizenImportService } from './citizen-import.service';

describe('CitizenImportService', () => {
  let service: CitizenImportService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [CitizenImportService],
    }).compile();

    service = module.get<CitizenImportService>(CitizenImportService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
