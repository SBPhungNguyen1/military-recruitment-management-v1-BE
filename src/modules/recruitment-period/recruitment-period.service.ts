import { Injectable } from '@nestjs/common';
import { UserEntity } from 'src/common/entities/user.entity';
import { getPagination, strToDate, throwError } from 'src/common/helpers';
import { RecruitmentPeriodRepository } from 'src/common/repositories/recruitment-period.repository';
import { RecruitmentPeriodListDto } from './dto/recruitment-period-list.dto';
import { RecruitmentPeriodCreateDto } from './dto/recruitment-period-create.dto';
import { ShareService } from '../share/share.service';
import { I18nService } from 'nestjs-i18n';
import { DATE_F_VN } from 'src/common/constants';
import { RecruitmentPeriodStatusType } from 'src/common/entities/recruitment-period.entity';

@Injectable()
export class RecruitmentPeriodService {
  constructor(
    private readonly recruitmentPeriodRepo: RecruitmentPeriodRepository,
    private readonly shareService: ShareService,
    private readonly i18n: I18nService,
  ) {}

  getRepository() {
    return this.recruitmentPeriodRepo;
  }

  async findOneById(id: string) {
    return await this.recruitmentPeriodRepo.findOneBy({ id });
  }

  async list(data: RecruitmentPeriodListDto) {
    const builder = this.recruitmentPeriodRepo.getBuilder();
    if (data.name) {
      builder.andWhere('name LIKE :name', { name: `%${data.name}%` });
    }
    if (data.year && data.year > 0) {
      builder.andWhere('year = :year', { year: data.year });
    }
    const result = await getPagination(
      builder,
      data.page,
      data.limit,
      data.sort_by,
      data.sort_order,
    );
    return { ...result };
  }

  async create(data: RecruitmentPeriodCreateDto, user: UserEntity) {
    if (await this.recruitmentPeriodRepo.existsData({ name: data.name })) {
      throwError(this.i18n.t('index._exists', { args: { o: 'name' } }));
    }
    if (await this.recruitmentPeriodRepo.existsData({ year: data.year })) {
      throwError(this.i18n.t('index._exists', { args: { o: 'year' } }));
    }
    const startDate = strToDate(data.start_date, DATE_F_VN);
    const endDate = strToDate(data.end_date, DATE_F_VN);
    if (!startDate || !endDate) {
      return throwError(this.i18n.t('index.invalid_', { args: { o: 'date' } }));
    }
    if (startDate.isAfter(endDate)) {
      throwError(this.i18n.t('index.start_date_must_before_end_date'));
    }
    const item = this.recruitmentPeriodRepo.create({
      name: data.name,
      type: data.type,
      year: data.year,
      start_date: startDate.toDate(),
      end_date: endDate.toDate(),
      status: 'preparation',
    });
    item.created_by = user.id;
    await this.recruitmentPeriodRepo.save(item);
    await this.shareService.createUserLog(
      'Recruitment Period',
      'Create',
      item,
      {
        created_by: user.id,
      },
    );
    return item;
  }

  async detail(id: string) {
    const item = await this.recruitmentPeriodRepo.findOneBy({ id });
    if (!item) {
      return throwError(
        this.i18n.t('index._not_found', { args: { o: 'recruitment_period' } }),
      );
    }
    return item;
  }

  async update(id: string, data: RecruitmentPeriodCreateDto, user: UserEntity) {
    const item = await this.recruitmentPeriodRepo.findOneBy({ id });
    if (!item) {
      return throwError(
        this.i18n.t('index._not_found', { args: { o: 'recruitment_period' } }),
      );
    }
    if (await this.recruitmentPeriodRepo.existsData({ name: data.name }, id)) {
      throwError(this.i18n.t('index._exists', { args: { o: 'name' } }));
    }
    if (await this.recruitmentPeriodRepo.existsData({ year: data.year }, id)) {
      throwError(this.i18n.t('index._exists', { args: { o: 'year' } }));
    }
    const startDate = strToDate(data.start_date, DATE_F_VN);
    const endDate = strToDate(data.end_date, DATE_F_VN);
    if (!startDate || !endDate) {
      return throwError(this.i18n.t('index.invalid_', { args: { o: 'date' } }));
    }
    if (startDate.isAfter(endDate)) {
      throwError(this.i18n.t('index.start_date_must_before_end_date'));
    }
    item.name = data.name;
    item.type = data.type;
    item.year = data.year;
    item.start_date = startDate.toDate();
    item.end_date = endDate.toDate();
    item.updated_by = user.id;
    await this.recruitmentPeriodRepo.save(item);
    await this.shareService.createUserLog(
      'Recruitment Period',
      'Update',
      item,
      {
        created_by: user.id,
      },
    );
    return item;
  }

  async delete(ids: string[], user: UserEntity) {
    const items = await this.recruitmentPeriodRepo.findByIds(ids);
    if (items.length === 0) {
      return throwError(
        this.i18n.t('index._not_found', { args: { o: 'recruitment_period' } }),
      );
    }
    for (const item of items) {
      if (item.status === 'on-going' || item.status === 'completed') {
        return throwError(
          this.i18n.t(
            'index.cannot_delete_data_if_status_is_on_going_or_completed',
          ),
        );
      }
    }
    await this.recruitmentPeriodRepo.remove(items);
    for (const item of items) {
      await this.shareService.createUserLog(
        'Recruitment Period',
        'Delete',
        item,
        {
          created_by: user.id,
        },
      );
    }
  }

  async updateStatus(
    id: string,
    status: RecruitmentPeriodStatusType,
    user: UserEntity,
  ) {
    const item = await this.recruitmentPeriodRepo.findOneBy({ id });
    if (!item) {
      return throwError(
        this.i18n.t('index._not_found', { args: { o: 'recruitment_period' } }),
      );
    }
    if (item.status === status) {
      return item;
    }
    item.status = status;
    item.updated_by = user.id;
    await this.recruitmentPeriodRepo.save(item);
    await this.shareService.createUserLog(
      'Recruitment Period',
      'Update Status',
      item,
      {
        created_by: user.id,
      },
    );
    return item;
  }

  async totalItems() {
    return await this.recruitmentPeriodRepo.count();
  }

  async statusCount() {
    const statusList: RecruitmentPeriodStatusType[] = [
      'preparation',
      'on-going',
      'completed',
    ];
    const result = await this.recruitmentPeriodRepo
      .getBuilder()
      .select('status')
      .addSelect('COUNT(*)', 'count')
      .groupBy('status')
      .getRawMany<{
        status: RecruitmentPeriodStatusType;
        count: string;
      }>();
    const countMap = new Map<RecruitmentPeriodStatusType, number>();
    for (const { status, count } of result) {
      countMap.set(status, parseInt(count, 10));
    }
    const finalResult = statusList.map((status) => ({
      status,
      count: countMap.get(status) || 0,
    }));
    return finalResult;
  }
}
