import { Injectable } from '@nestjs/common';
import { CitizenImportRepository } from 'src/common/repositories/citizen-import.repository';
import { CitizenImportDto } from './dto/citizen-import.dto';
import { readDataFromExcelFile } from 'src/common/excel-helper';
import { CitizenImportCommitDto } from './dto/citizen-import-commit.dto';
import {
  copyFile,
  fileExists,
  getBaseDirectory,
  getPagination,
  getUploadDirectory,
  parseDateRange,
  strToDate,
  throwError,
} from 'src/common/helpers';
import { I18nService } from 'nestjs-i18n';
import { CitizenService } from '../citizen/citizen.service';
import { CitizenEntity } from 'src/common/entities/citizen.entity';
import { DATE_F_ISO, DATE_F_VN } from 'src/common/constants';
import { MasterCategoryService } from '../master-category/master-category.service';
import { UserEntity } from 'src/common/entities/user.entity';
import {
  MasterCategoryCodeEnum,
  MasterCategoryEntity,
} from 'src/common/entities/master-category.entity';
import * as path from 'path';
import { CitizenImportListDto } from './dto/citizen-import-list.dto';
import { ShareService } from '../share/share.service';
import { ImportCommitAge18To27Dto } from './dto/import-commit-age-18-27.dto';
import { ImportCommitAge17Dto } from './dto/import-commit-age-17.dto';
import { RecruitmentPeriodService } from '../recruitment-period/recruitment-period.service';

const AGE_17_MAP_COLS = {
  B: 'birth_full_name',
  C: 'preferred_full_name',
  D: 'date_of_birth',
  E: 'identity_number',
  F: 'education_level',
  G: 'school_or_workplace',
  H: 'technical_qualification',
  I: 'permanent_address',
  J: 'current_address',
  K: 'hamlet_village_area',
  L: 'family_component',
  M: 'personal_component',
  N: 'ethnicity',
  O: 'religion',
  P: 'number_of_siblings',
  Q: 'birth_order',
  R: 'father_full_name',
  S: 'father_birth_year',
  T: 'father_occupation',
  U: 'mother_full_name',
  V: 'mother_birth_year',
  W: 'mother_occupation',
  X: 'policy',
  Y: 'management_status',
  Z: 'note',
};

const AGE_18_27_MAP_COLS = {
  B: 'birth_full_name',
  C: 'preferred_full_name',
  D: 'date_of_birth',
  E: 'identity_number',
  F: 'occupation',
  G: 'workplace',
  H: 'permanent_address',
  I: 'current_address',
  J: 'hamlet_village_area',
  K: 'family_component',
  L: 'personal_component',
  M: 'ethnicity',
  N: 'religion',
  O: 'education_level',
  P: 'technical_qualification',
  Q: 'party_membership',
  R: 'father_full_name',
  S: 'father_birth_year',
  T: 'father_occupation',
  U: 'mother_full_name',
  V: 'mother_birth_year',
  W: 'mother_occupation',
  X: 'spouse_full_name',
  Y: 'spouse_birth_year',
  Z: 'spouse_occupation',
  AA: 'health_classification',
  AB: 'military_classification',
  AC: 'reason',
  AD: 'note',
};

const CATEGORY_FIELDS_CODES: Record<string, string> = {
  education_level: MasterCategoryCodeEnum['EDUCATION_LEVEL'],
  hamlet_village_area: MasterCategoryCodeEnum['HAMLET_VILLAGE_AREA'],
  family_component: MasterCategoryCodeEnum['COMPONENT'],
  personal_component: MasterCategoryCodeEnum['COMPONENT'],
  ethnicity: MasterCategoryCodeEnum['ETHNICITY'],
  religion: MasterCategoryCodeEnum['RELIGION'],
  father_occupation: MasterCategoryCodeEnum['OCCUPATION'],
  mother_occupation: MasterCategoryCodeEnum['OCCUPATION'],
  spouse_occupation: MasterCategoryCodeEnum['OCCUPATION'],
  management_status: MasterCategoryCodeEnum['MANAGEMENT_STATUS'],
  party_membership: MasterCategoryCodeEnum['PARTY_MEMBERSHIP'],
  health_classification: MasterCategoryCodeEnum['HEALTH_CLASSIFICATION'],
  military_classification: MasterCategoryCodeEnum['MILITARY_CLASSIFICATION'],
};

@Injectable()
export class CitizenImportService {
  constructor(
    private readonly citizenImportRepo: CitizenImportRepository,
    private readonly i18n: I18nService,
    private readonly citizenService: CitizenService,
    private readonly masterCategoryService: MasterCategoryService,
    private readonly shareService: ShareService,
    private readonly recruitmentPeriodService: RecruitmentPeriodService,
  ) {}

  async importAnalyze(
    fileInfo: {
      name: string;
      mime_type: string;
      size: number;
      path: string;
    },
    data: CitizenImportDto,
  ) {
    // Read file, analyze data and return result to client to show preview before import
    const rows = await readDataFromExcelFile(fileInfo.path, {
      start_row: 2,
      map_cols:
        data.import_type === 'age_17' ? AGE_17_MAP_COLS : AGE_18_27_MAP_COLS,
      require_cols: data.import_type === 'age_17' ? ['B'] : ['B'],
      col_types:
        data.import_type === 'age_17'
          ? {
              D: 'date',
              E: 'string',
              F: 'string',
              P: 'number',
              Q: 'number',
              S: 'number',
              V: 'number',
            }
          : {
              D: 'date',
              E: 'string',
              O: 'string',
              S: 'number',
              V: 'number',
              Y: 'number',
            },
      max_rows: 1000,
    });
    return {
      file: {
        name: fileInfo.name,
        mime_type: fileInfo.mime_type,
        size: fileInfo.size,
        url: fileInfo.path
          .replace(/\\/g, '/')
          .replace(/.*\/temp\//, '/uploads/temp/'),
      },
      rows,
      total_rows: rows.length,
    };
  }

  async importCommit(data: CitizenImportCommitDto, user: UserEntity) {
    try {
      const result = {
        total_rows: data.rows.length,
        inserted_rows: 0,
        updated_rows: 0,
      };
      if (data.rows.length === 0) {
        throwError(this.i18n.t('index.no_data_to_import'));
      }
      // Check Recruitment period exists
      const recruitmentPeriod = await this.recruitmentPeriodService.findOneById(
        data.recruitment_period_id,
      );
      if (!recruitmentPeriod) {
        return throwError(
          this.i18n.t('index._not_found', {
            args: { o: 'recruitment_period' },
          }),
        );
      }
      // Save import data to database, then save file to permanent storage and db
      const identityNumbers = data.rows
        .filter(
          (row) => row.identity_number !== '' && row.identity_number !== null,
        )
        .map((row) => row.identity_number);
      const itemsInDb =
        await this.citizenService.findByIdentityNumbers(identityNumbers);
      const itemsToUpdate: CitizenEntity[] = [];
      const itemsToInsert: CitizenEntity[] = [];
      const categoryFieldsToUpdate: Record<string, string[]> = {};
      // Collect category fields to update
      data.rows.forEach(
        (row: ImportCommitAge18To27Dto | ImportCommitAge17Dto) => {
          Object.keys(CATEGORY_FIELDS_CODES).forEach((field) => {
            const categoryCode = CATEGORY_FIELDS_CODES[field];
            const categoryValue = row[field] as string;
            if (categoryValue) {
              if (!categoryFieldsToUpdate[categoryCode]) {
                categoryFieldsToUpdate[categoryCode] = [];
              }
              if (
                !categoryFieldsToUpdate[categoryCode].includes(categoryValue)
              ) {
                categoryFieldsToUpdate[categoryCode].push(categoryValue);
              }
            }
          });
        },
      );
      // Save category fields to database and map category names to category entities for easy access when save citizen data
      const categoryNameToEntityMaps: Record<
        string,
        Record<string, MasterCategoryEntity>
      > = {};
      for (const [categoryCode, categoryValues] of Object.entries(
        categoryFieldsToUpdate,
      )) {
        const categoryItems =
          await this.masterCategoryService.saveItemsFromImport(
            categoryCode as MasterCategoryCodeEnum,
            categoryValues,
            user,
          );
        categoryNameToEntityMaps[categoryCode] = {};
        categoryItems.forEach((item) => {
          categoryNameToEntityMaps[categoryCode][item.name] = item;
        });
      }
      // Import data
      if (data.import_type === 'age_17') {
        const rows = data.rows as ImportCommitAge17Dto[];
        rows.forEach((row) => {
          const existItem = itemsInDb.find(
            (item) => item.identity_number === row.identity_number,
          );
          let dateOfBirth = strToDate(row.date_of_birth, DATE_F_ISO);
          if (!dateOfBirth) {
            dateOfBirth = null;
          }
          // Map data from import file to citizen entity, for both insert and update case
          const paramsToEntity: Partial<CitizenEntity> = {
            birth_full_name: row.birth_full_name,
            preferred_full_name: row.preferred_full_name,
            date_of_birth: dateOfBirth ? dateOfBirth.toDate() : null,
            education_level_id:
              categoryNameToEntityMaps['education_level']?.[row.education_level]
                ?.id || null,
            school_or_workplace: row.school_or_workplace,
            technical_qualification: row.technical_qualification,
            permanent_address: row.permanent_address,
            current_address: row.current_address,
            hamlet_village_area_id:
              categoryNameToEntityMaps['hamlet_village_area']?.[
                row.hamlet_village_area
              ]?.id || null,
            family_component_id:
              categoryNameToEntityMaps['component']?.[row.family_component]
                ?.id || null,
            personal_component_id:
              categoryNameToEntityMaps['component']?.[row.personal_component]
                ?.id || null,
            ethnicity_id:
              categoryNameToEntityMaps['ethnicity']?.[row.ethnicity]?.id ||
              null,
            religion_id:
              categoryNameToEntityMaps['religion']?.[row.religion]?.id || null,
            father_full_name: row.father_full_name,
            father_birth_year: row.father_birth_year,
            father_occupation_id:
              categoryNameToEntityMaps['occupation']?.[row.father_occupation]
                ?.id || null,
            mother_full_name: row.mother_full_name,
            mother_birth_year: row.mother_birth_year,
            mother_occupation_id:
              categoryNameToEntityMaps['occupation']?.[row.mother_occupation]
                ?.id || null,
            policy: row.policy,
            management_status_id:
              categoryNameToEntityMaps['management_status']?.[
                row.management_status
              ]?.id || null,
            note: row.note,
            current_recruitment_period: recruitmentPeriod,
          };
          if (existItem) {
            itemsToUpdate.push({
              ...existItem,
              ...paramsToEntity,
              updated_by: user.id,
            });
          } else {
            itemsToInsert.push({
              identity_number: row.identity_number,
              ...paramsToEntity,
              created_by: user.id,
            } as CitizenEntity);
          }
        });
        // Update existing items and insert new items to database
        if (itemsToUpdate.length > 0) {
          await this.citizenService.saveItemsFromImport(itemsToUpdate);
          result.updated_rows = itemsToUpdate.length;
        }
        if (itemsToInsert.length > 0) {
          await this.citizenService.saveItemsFromImport(itemsToInsert);
          result.inserted_rows = itemsToInsert.length;
        }
      } else if (data.import_type === 'age_18_27') {
        const rows = data.rows as ImportCommitAge18To27Dto[];
        rows.forEach((row) => {
          const existItem = itemsInDb.find(
            (item) => item.identity_number === row.identity_number,
          );
          let dateOfBirth = strToDate(row.date_of_birth, DATE_F_ISO);
          if (!dateOfBirth) {
            dateOfBirth = null;
          }
          // Map data from import file to citizen entity, for both insert and update case
          const paramsToEntity: Partial<CitizenEntity> = {
            birth_full_name: row.birth_full_name,
            preferred_full_name: row.preferred_full_name,
            date_of_birth: dateOfBirth ? dateOfBirth.toDate() : null,
            occupation_id:
              categoryNameToEntityMaps['occupation']?.[row.occupation]?.id ||
              null,
            school_or_workplace: row.workplace,
            permanent_address: row.permanent_address,
            current_address: row.current_address,
            hamlet_village_area_id:
              categoryNameToEntityMaps['hamlet_village_area']?.[
                row.hamlet_village_area
              ]?.id || null,
            family_component_id:
              categoryNameToEntityMaps['component']?.[row.family_component]
                ?.id || null,
            personal_component_id:
              categoryNameToEntityMaps['component']?.[row.personal_component]
                ?.id || null,
            ethnicity_id:
              categoryNameToEntityMaps['ethnicity']?.[row.ethnicity]?.id ||
              null,
            religion_id:
              categoryNameToEntityMaps['religion']?.[row.religion]?.id || null,
            education_level_id:
              categoryNameToEntityMaps['education_level']?.[row.education_level]
                ?.id || null,
            technical_qualification: row.technical_qualification,
            party_membership_id:
              categoryNameToEntityMaps['party_membership']?.[
                row.party_membership
              ]?.id || null,
            father_full_name: row.father_full_name,
            father_birth_year: row.father_birth_year,
            father_occupation_id:
              categoryNameToEntityMaps['occupation']?.[row.father_occupation]
                ?.id || null,
            mother_full_name: row.mother_full_name,
            mother_birth_year: row.mother_birth_year,
            mother_occupation_id:
              categoryNameToEntityMaps['occupation']?.[row.mother_occupation]
                ?.id || null,
            spouse_full_name: row.spouse_full_name,
            spouse_birth_year: row.spouse_birth_year,
            spouse_occupation_id:
              categoryNameToEntityMaps['occupation']?.[row.spouse_occupation]
                ?.id || null,
            health_classification_id:
              categoryNameToEntityMaps['health_classification']?.[
                row.health_classification
              ]?.id || null,
            military_classification_id:
              categoryNameToEntityMaps['military_classification']?.[
                row.military_classification
              ]?.id || null,
            reason: row.reason,
            note: row.note,
            current_recruitment_period: recruitmentPeriod,
          };
          if (existItem) {
            itemsToUpdate.push({
              ...existItem,
              ...paramsToEntity,
              updated_by: user.id,
            });
          } else {
            itemsToInsert.push({
              identity_number: row.identity_number,
              ...paramsToEntity,
              created_by: user.id,
            } as CitizenEntity);
          }
        });
        // Update existing items and insert new items to database
        if (itemsToUpdate.length > 0) {
          await this.citizenService.saveItemsFromImport(itemsToUpdate);
          result.updated_rows = itemsToUpdate.length;
        }
        if (itemsToInsert.length > 0) {
          await this.citizenService.saveItemsFromImport(itemsToInsert);
          result.inserted_rows = itemsToInsert.length;
        }
      } else {
        throwError(
          this.i18n.t('index.invalid_', { args: { o: 'import_type' } }),
        );
      }
      // Save import file to permanent storage and db
      const importItem = await this.saveImportItem(data, user);
      await this.shareService.createUserLog(
        'Citizen Import',
        'Import',
        importItem,
        {
          created_by: user.id,
        },
      );
      return result;
    } catch (error) {
      throwError(
        (error as Error).message || this.i18n.t('index.commit_failed'),
      );
    }
  }

  getImportDirectory() {
    return getUploadDirectory('imports');
  }

  async saveImportItem(data: CitizenImportCommitDto, user: UserEntity) {
    const filePath = path.join(
      getBaseDirectory(),
      data.file.url.replace(/\\/g, '/'),
    );
    if (!fileExists(filePath)) {
      return throwError(
        this.i18n.t('index._not_found', { args: { o: 'file' } }),
      );
    }
    const importDir = this.getImportDirectory();
    const newFilePath = path.join(importDir, path.basename(data.file.url));
    copyFile(filePath, newFilePath);
    const newUrl = newFilePath
      .replace(/\\/g, '/')
      .replace(/.*\/imports\//, '/uploads/imports/');
    const importItem = this.citizenImportRepo.create({
      type: data.import_type,
      name: data.file.name,
      mime_type: data.file.mime_type,
      size: data.file.size,
      url: newUrl,
      created_by: user.id,
    });
    await this.citizenImportRepo.save(importItem);
    return importItem;
  }

  async list(data: CitizenImportListDto) {
    const builder = this.citizenImportRepo.getBuilder('ci');
    if (data.name) {
      builder.andWhere('ci.name LIKE :name', { name: `%${data.name}%` });
    }
    if (data.type) {
      builder.andWhere('ci.type = :type', { type: data.type });
    }
    if (data.date_range) {
      const dateRange = parseDateRange(data.date_range, {
        format: DATE_F_VN,
        separator: ' - ',
      });
      if (dateRange) {
        const { start, end } = dateRange;
        builder.andWhere('ci.created_at BETWEEN :start AND :end', {
          start: new Date(start.format(DATE_F_ISO) + ' 00:00:00'),
          end: new Date(end.format(DATE_F_ISO) + ' 23:59:59'),
        });
      } else {
        throwError(
          this.i18n.t('index.invalid_', { args: { o: 'date_range' } }),
        );
      }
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

  async detail(id: string) {
    const item = await this.citizenImportRepo.findOneBy({ id });
    if (!item) {
      return throwError(this.i18n.t('index.data_not_found'));
    }
    return item;
  }

  async delete(ids: string[], user: UserEntity) {
    const items = await this.citizenImportRepo.findByIds(ids);
    if (items.length === 0) {
      return throwError(this.i18n.t('index.data_not_found'));
    }
    await this.citizenImportRepo.remove(items);
    for (const item of items) {
      await this.shareService.createUserLog('Citizen Import', 'Delete', item, {
        created_by: user.id,
      });
    }
  }
}
