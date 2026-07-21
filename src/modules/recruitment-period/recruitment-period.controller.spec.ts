import { Test, TestingModule } from '@nestjs/testing';
import { RecruitmentPeriodController } from './recruitment-period.controller';

describe('RecruitmentPeriodController', () => {
  let controller: RecruitmentPeriodController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [RecruitmentPeriodController],
    }).compile();

    controller = module.get<RecruitmentPeriodController>(RecruitmentPeriodController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
