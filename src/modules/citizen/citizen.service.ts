import { Injectable } from '@nestjs/common';
import { CitizenEntity } from 'src/common/entities/citizen.entity';
import { CitizenRepository } from 'src/common/repositories/citizen.repository';
import { In } from 'typeorm';
import { CitizenListDto } from './dto/citizen-list.dto';
import { UserEntity } from 'src/common/entities/user.entity';
import {
  dayjsFromDate,
  getBaseDirectory,
  getPagination,
  getUploadTempDirectory,
  throwError,
} from 'src/common/helpers';
import { CitizenCreateDto } from './dto/citizen-create.dto';
import { ShareService } from '../share/share.service';
import { I18nService } from 'nestjs-i18n';
import { writeDataToExcelFile } from 'src/common/excel-helper';
import { DATE_F_VN } from 'src/common/constants';

@Injectable()
export class CitizenService {
  constructor(
    private readonly citizenRepo: CitizenRepository,
    private readonly shareService: ShareService,
    private readonly i18n: I18nService,
  ) {}

  async findByIdentityNumbers(identityNumbers: string[]) {
    return this.citizenRepo.findBy({ identity_number: In(identityNumbers) });
  }

  async saveItemsFromImport(items: Partial<CitizenEntity>[]) {
    return this.citizenRepo.save(items);
  }

  async list(data: CitizenListDto) {
    const builder = this.beforeSearchList(data);
    const result = await getPagination(
      builder,
      data.page,
      data.limit,
      `c.${data.sort_by}`,
      data.sort_order,
    );
    return { ...result };
  }

  beforeSearchList(data: CitizenListDto) {
    const builder = this.citizenRepo.getBuilder('c');
    builder
      .leftJoinAndSelect('c.hamlet_village_area', 'hamlet_village_area')
      .leftJoinAndSelect('c.family_component', 'family_component')
      .leftJoinAndSelect('c.personal_component', 'personal_component')
      .leftJoinAndSelect('c.ethnicity', 'ethnicity')
      .leftJoinAndSelect('c.religion', 'religion')
      .leftJoinAndSelect('c.father_occupation', 'father_occupation')
      .leftJoinAndSelect('c.mother_occupation', 'mother_occupation')
      .leftJoinAndSelect('c.education_level', 'education_level')
      .leftJoinAndSelect('c.occupation', 'occupation')
      .leftJoinAndSelect('c.management_status', 'management_status')
      .leftJoinAndSelect('c.spouse_occupation', 'spouse_occupation')
      .leftJoinAndSelect('c.health_classification', 'health_classification')
      .leftJoinAndSelect('c.military_classification', 'military_classification')
      .leftJoinAndSelect(
        'c.military_classification_level_2',
        'military_classification_level_2',
      )
      .leftJoinAndSelect('c.gender', 'gender')
      .leftJoinAndSelect('c.party_membership', 'party_membership')
      .leftJoinAndSelect(
        'c.current_recruitment_period',
        'current_recruitment_period',
      )
      .select([
        'c.id',
        'c.birth_full_name',
        'c.preferred_full_name',
        'c.date_of_birth',
        'c.identity_number',
        'c.permanent_address',
        'c.current_address',
        'c.hamlet_village_area_id',
        'c.family_component_id',
        'c.personal_component_id',
        'c.ethnicity_id',
        'c.religion_id',
        'c.father_full_name',
        'c.father_birth_year',
        'c.father_occupation_id',
        'c.mother_full_name',
        'c.mother_birth_year',
        'c.mother_occupation_id',
        'c.education_level_id',
        'c.school_or_workplace',
        'c.technical_qualification',
        'c.number_of_siblings',
        'c.birth_order',
        'c.policy',
        'c.management_status_id',
        'c.occupation_id',
        'c.party_membership_id',
        'c.spouse_full_name',
        'c.spouse_birth_year',
        'c.spouse_occupation_id',
        'c.health_classification_id',
        'c.military_classification_id',
        'c.military_classification_level_2_id',
        'c.reason',
        'c.note',
        'c.gender_id',
        'c.created_at',
        'c.created_by',
        'hamlet_village_area.id',
        'hamlet_village_area.name',
        'family_component.id',
        'family_component.name',
        'personal_component.id',
        'personal_component.name',
        'ethnicity.id',
        'ethnicity.name',
        'religion.id',
        'religion.name',
        'father_occupation.id',
        'father_occupation.name',
        'mother_occupation.id',
        'mother_occupation.name',
        'education_level.id',
        'education_level.name',
        'occupation.id',
        'occupation.name',
        'management_status.id',
        'management_status.name',
        'spouse_occupation.id',
        'spouse_occupation.name',
        'health_classification.id',
        'health_classification.name',
        'military_classification.id',
        'military_classification.name',
        'military_classification_level_2.id',
        'military_classification_level_2.name',
        'gender.id',
        'gender.name',
        'party_membership.id',
        'party_membership.name',
        'current_recruitment_period.id',
        'current_recruitment_period.name',
      ]);
    if (data.birth_full_name) {
      builder.andWhere('c.birth_full_name LIKE :birth_full_name', {
        birth_full_name: `%${data.birth_full_name}%`,
      });
    }
    if (data.preferred_full_name) {
      builder.andWhere('c.preferred_full_name LIKE :preferred_full_name', {
        preferred_full_name: `%${data.preferred_full_name}%`,
      });
    }
    if (data.identity_number) {
      builder.andWhere('c.identity_number LIKE :identity_number', {
        identity_number: `%${data.identity_number}%`,
      });
    }
    if (data.birth_year !== undefined && data.birth_year > 0) {
      builder.andWhere('EXTRACT(YEAR FROM c.date_of_birth) = :birth_year', {
        birth_year: data.birth_year,
      });
    }
    if (data.permanent_address) {
      builder.andWhere('c.permanent_address LIKE :permanent_address', {
        permanent_address: `%${data.permanent_address}%`,
      });
    }
    if (data.current_address) {
      builder.andWhere('c.current_address LIKE :current_address', {
        current_address: `%${data.current_address}%`,
      });
    }
    if (data.hamlet_village_area_id) {
      builder.andWhere('c.hamlet_village_area_id = :hamlet_village_area_id', {
        hamlet_village_area_id: data.hamlet_village_area_id,
      });
    }
    if (data.recruitment_period_id && data.recruitment_period_id !== '') {
      builder.andWhere(
        'c.current_recruitment_period_id = :recruitment_period_id',
        {
          recruitment_period_id: data.recruitment_period_id,
        },
      );
    }
    return builder;
  }

  async create(data: CitizenCreateDto, user: UserEntity) {
    if (
      await this.citizenRepo.existsData({
        identity_number: data.identity_number,
      })
    ) {
      throwError(
        this.i18n.t('index._exists', { args: { o: 'identity_number' } }),
      );
    }
    const item = this.citizenRepo.create(data);
    item.created_by = user.id;
    await this.citizenRepo.save(item);
    await this.shareService.createUserLog('Citizen', 'Create', item, {
      created_by: user.id,
    });
    return item;
  }

  async detail(id: string) {
    const item = await this.citizenRepo.findOne({
      where: { id },
      relations: {
        hamlet_village_area: true,
        family_component: true,
        personal_component: true,
        ethnicity: true,
        religion: true,
        father_occupation: true,
        mother_occupation: true,
        education_level: true,
        occupation: true,
        management_status: true,
        spouse_occupation: true,
        health_classification: true,
        military_classification: true,
        military_classification_level_2: true,
        current_recruitment_period: true,
      },
    });
    if (!item) {
      return throwError(this.i18n.t('index.data_not_found'));
    }
    return item;
  }

  async update(id: string, data: CitizenCreateDto, user: UserEntity) {
    const item = await this.citizenRepo.findOneBy({ id });
    if (!item) {
      return throwError(this.i18n.t('index.data_not_found'));
    }
    if (
      await this.citizenRepo.existsData(
        { identity_number: data.identity_number },
        id,
      )
    ) {
      throwError(
        this.i18n.t('index._exists', { args: { o: 'identity_number' } }),
      );
    }
    await this.citizenRepo.save({
      ...item,
      ...data,
      updated_by: user.id,
    });
    await this.shareService.createUserLog('Citizen', 'Update', item, {
      created_by: user.id,
    });
    return item;
  }

  async delete(ids: string[], user: UserEntity) {
    const items = await this.citizenRepo.findByIds(ids);
    if (items.length === 0) {
      return throwError(this.i18n.t('index.data_not_found'));
    }
    await this.citizenRepo.remove(items);
    for (const item of items) {
      await this.shareService.createUserLog('Citizen', 'Delete', item, {
        created_by: user.id,
      });
    }
  }

  async totalItems() {
    return await this.citizenRepo.count();
  }

  async countByHamletVillageArea() {
    const builder = this.citizenRepo.getBuilder('c');
    builder
      .leftJoin('c.hamlet_village_area', 'hamlet_village_area')
      .select(['hamlet_village_area.id', 'hamlet_village_area.name'])
      .addSelect('COUNT(c.id)', 'count')
      .groupBy('hamlet_village_area.id');
    const result = await builder.getRawMany<{
      hamlet_village_area_id: string;
      hamlet_village_area_name: string;
      count: string;
    }>();
    return result.map((item) => ({
      hamlet_village_area_id: item.hamlet_village_area_id,
      hamlet_village_area_name: item.hamlet_village_area_name,
      count: parseInt(item.count, 10),
    }));
  }

  async countByGender() {
    const builder = this.citizenRepo.getBuilder('c');
    builder
      .leftJoin('c.gender', 'gender')
      .select(['gender.id', 'gender.name'])
      .addSelect('COUNT(c.id)', 'count')
      .groupBy('gender.id');
    const result = await builder.getRawMany<{
      gender_id: string;
      gender_name: string;
      count: string;
    }>();
    return result.map((item) => ({
      gender_id: item.gender_id,
      gender_name: item.gender_name,
      count: parseInt(item.count, 10),
    }));
  }

  async countByCurrentRecruitmentPeriod() {
    const builder = this.citizenRepo.getBuilder('c');
    builder
      .leftJoin('c.current_recruitment_period', 'current_recruitment_period')
      .select([
        'current_recruitment_period.id',
        'current_recruitment_period.name',
      ])
      .addSelect('COUNT(c.id)', 'count')
      .groupBy('current_recruitment_period.id');
    const result = await builder.getRawMany<{
      current_recruitment_period_id: string;
      current_recruitment_period_name: string;
      count: string;
    }>();
    return result.map((item) => ({
      current_recruitment_period_id: item.current_recruitment_period_id,
      current_recruitment_period_name: item.current_recruitment_period_name,
      count: parseInt(item.count, 10),
    }));
  }

  async countByEthnicity() {
    const builder = this.citizenRepo.getBuilder('c');
    builder
      .leftJoin('c.ethnicity', 'ethnicity')
      .select(['ethnicity.id', 'ethnicity.name'])
      .addSelect('COUNT(c.id)', 'count')
      .groupBy('ethnicity.id');
    const result = await builder.getRawMany<{
      ethnicity_id: string;
      ethnicity_name: string;
      count: string;
    }>();
    return result.map((item) => ({
      ethnicity_id: item.ethnicity_id,
      ethnicity_name: item.ethnicity_name,
      count: parseInt(item.count, 10),
    }));
  }

  async countByReligion() {
    const builder = this.citizenRepo.getBuilder('c');
    builder
      .leftJoin('c.religion', 'religion')
      .select(['religion.id', 'religion.name'])
      .addSelect('COUNT(c.id)', 'count')
      .groupBy('religion.id');
    const result = await builder.getRawMany<{
      religion_id: string;
      religion_name: string;
      count: string;
    }>();
    return result.map((item) => ({
      religion_id: item.religion_id,
      religion_name: item.religion_name,
      count: parseInt(item.count, 10),
    }));
  }

  async exportFromList(data: CitizenListDto) {
    const builder = this.beforeSearchList(data);
    const items = await builder.getMany();
    const titles = [
      this.i18n.t('index.birth_full_name'),
      this.i18n.t('index.preferred_full_name'),
      this.i18n.t('index.gender'),
      this.i18n.t('index.identity_number'),
      this.i18n.t('index.date_of_birth'),
      this.i18n.t('index.permanent_address'),
      this.i18n.t('index.current_address'),
      this.i18n.t('index.hamlet_village_area'),
      this.i18n.t('index.family_component'),
      this.i18n.t('index.personal_component'),
      this.i18n.t('index.ethnicity'),
      this.i18n.t('index.religion'),
      this.i18n.t('index.father_full_name'),
      this.i18n.t('index.father_birth_year'),
      this.i18n.t('index.father_occupation'),
      this.i18n.t('index.mother_full_name'),
      this.i18n.t('index.mother_birth_year'),
      this.i18n.t('index.mother_occupation'),
      this.i18n.t('index.education_level'),
      this.i18n.t('index.school_or_workplace'),
      this.i18n.t('index.technical_qualification'),
      this.i18n.t('index.number_of_siblings'),
      this.i18n.t('index.birth_order'),
      this.i18n.t('index.policy'),
      this.i18n.t('index.management_status'),
      this.i18n.t('index.occupation'),
      this.i18n.t('index.party_membership'),
      this.i18n.t('index.spouse_full_name'),
      this.i18n.t('index.spouse_birth_year'),
      this.i18n.t('index.spouse_occupation'),
      this.i18n.t('index.health_classification'),
      this.i18n.t('index.military_classification'),
      this.i18n.t('index.military_classification_level_2'),
      this.i18n.t('index.reason'),
      this.i18n.t('index.note'),
    ];
    const dataToExport: string[][] = items.map((item) => [
      item.birth_full_name,
      item.preferred_full_name,
      item.gender?.name || '',
      item.identity_number,
      item.date_of_birth
        ? dayjsFromDate(item.date_of_birth).format(DATE_F_VN)
        : '',
      item.permanent_address,
      item.current_address,
      item.hamlet_village_area?.name || '',
      item.family_component?.name || '',
      item.personal_component?.name || '',
      item.ethnicity?.name || '',
      item.religion?.name || '',
      item.father_full_name,
      item.father_birth_year.toString(),
      item.father_occupation?.name || '',
      item.mother_full_name,
      item.mother_birth_year.toString(),
      item.mother_occupation?.name || '',
      item.education_level?.name || '',
      item.school_or_workplace || '',
      item.technical_qualification || '',
      item.number_of_siblings.toString(),
      item.birth_order.toString(),
      item.policy || '',
      item.management_status?.name || '',
      item.occupation?.name || '',
      item.party_membership?.name || '',
      item.spouse_full_name || '',
      item.spouse_birth_year ? item.spouse_birth_year.toString() : '',
      item.spouse_occupation?.name || '',
      item.health_classification?.name || '',
      item.military_classification?.name || '',
      item.military_classification_level_2?.name || '',
      item.reason || '',
      item.note || '',
    ]);
    const filePath =
      getUploadTempDirectory() + `/citizens_list_${Date.now()}.xlsx`;
    await writeDataToExcelFile(filePath, titles, dataToExport);
    return {
      url: filePath
        .replace(/\\/g, '/')
        .replace(getBaseDirectory().replace(/\\/g, '/'), '/')
        .replace('//', '/'),
    };
  }
}
