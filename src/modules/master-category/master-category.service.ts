import { Injectable } from '@nestjs/common';
import { UserEntity } from 'src/common/entities/user.entity';
import { MasterCategoryRepository } from 'src/common/repositories/master-category.repository';
import { MasterCategoryListDto } from './dto/master-category-list.dto';
import { throwError } from 'rxjs';
import { getPagination } from 'src/common/helpers';
import { MasterCategoryCreateDto } from './dto/master-category-create.dto';
import { ShareService } from '../share/share.service';
import { I18nService } from 'nestjs-i18n';
import { MasterCategoryCodeEnum } from 'src/common/entities/master-category.entity';

@Injectable()
export class MasterCategoryService {
  constructor(
    private readonly masterCategoryRepo: MasterCategoryRepository,
    private readonly shareService: ShareService,
    private readonly i18n: I18nService,
  ) {}

  async findByCode(code: MasterCategoryCodeEnum) {
    return this.masterCategoryRepo.findBy({ code });
  }

  async saveItemsFromImport(
    code: MasterCategoryCodeEnum,
    names: string[],
    user: UserEntity,
  ) {
    const existingItems = await this.findByCode(code);
    const existingNames = existingItems.map((item) => item.name);
    const newNames = names.filter((name) => !existingNames.includes(name));
    if (newNames.length > 0) {
      const newItems = newNames.map((name) => ({
        code,
        name,
        parent: null,
        created_by: user.id,
      }));
      await this.masterCategoryRepo.save(newItems);
      return this.findByCode(code);
    }
    return existingItems;
  }

  async list(data: MasterCategoryListDto) {
    const builder = this.masterCategoryRepo.getBuilder('m');
    builder.leftJoinAndSelect('m.parent', 'parent');
    builder.select([
      'm.id',
      'm.name',
      'm.code',
      'm.created_by',
      'm.created_at',
      'parent.id',
      'parent.name',
    ]);
    if (data.name) {
      builder.andWhere('m.name LIKE :name', { name: `%${data.name}%` });
    }
    if (data.code) {
      builder.andWhere('m.code LIKE :code', { code: `%${data.code}%` });
    }
    const result = await getPagination(
      builder,
      data.page,
      data.limit,
      'm.' + data.sort_by,
      data.sort_order,
    );
    return { ...result };
  }

  async create(data: MasterCategoryCreateDto, user: UserEntity) {
    if (
      await this.masterCategoryRepo.existsData({
        name: data.name,
        code: data.code,
      })
    ) {
      throwError(this.i18n.t('index._exists', { args: { o: 'name' } }));
    }
    const parentItem = data.parent_id
      ? await this.masterCategoryRepo.findOneBy({ id: data.parent_id })
      : null;
    const item = this.masterCategoryRepo.create(data);
    item.parent = parentItem;
    item.created_by = user.id;
    await this.masterCategoryRepo.save(item);
    await this.shareService.createUserLog('Master Category', 'Create', item, {
      created_by: user.id,
    });
    return item;
  }

  async detail(id: string) {
    const item = await this.masterCategoryRepo.findOne({
      where: { id },
      relations: {
        parent: true,
      },
    });
    if (!item) {
      return throwError(this.i18n.t('index.data_not_found'));
    }
    return item;
  }

  async update(id: string, data: MasterCategoryCreateDto, user: UserEntity) {
    const item = await this.masterCategoryRepo.findOneBy({ id });
    if (!item) {
      return throwError(this.i18n.t('index.data_not_found'));
    }
    if (
      await this.masterCategoryRepo.existsData(
        { name: data.name, code: data.code },
        id,
      )
    ) {
      throwError(this.i18n.t('index._exists', { args: { o: 'name' } }));
    }
    item.name = data.name;
    item.code = data.code;
    const parentItem = data.parent_id
      ? await this.masterCategoryRepo.findOneBy({ id: data.parent_id })
      : null;
    item.parent = parentItem;
    item.updated_by = user.id;
    await this.masterCategoryRepo.save(item);
    await this.shareService.createUserLog('Master Category', 'Update', item, {
      created_by: user.id,
    });
    return item;
  }

  async delete(ids: string[], user: UserEntity) {
    const items = await this.masterCategoryRepo.findByIds(ids);
    if (items.length === 0) {
      return throwError(this.i18n.t('index.data_not_found'));
    }
    // Update parent of child items to null before deleting
    for (const item of items) {
      await this.masterCategoryRepo.update(
        { parent: { id: item.id } },
        { parent: null },
      );
    }
    await this.masterCategoryRepo.remove(items);
    for (const item of items) {
      await this.shareService.createUserLog('Master Category', 'Delete', item, {
        created_by: user.id,
      });
    }
  }
}
