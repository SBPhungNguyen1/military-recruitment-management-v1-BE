import { Test, TestingModule } from '@nestjs/testing';
import { RecruitmentPeriodService } from './recruitment-period.service';

describe('RecruitmentPeriodService', () => {
  let service: RecruitmentPeriodService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [RecruitmentPeriodService],
    }).compile();

    service = module.get<RecruitmentPeriodService>(RecruitmentPeriodService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
