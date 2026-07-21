import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { BaseDeleteDto } from 'src/common/base/dto/base-delete.dto';
import { CheckPermission } from 'src/common/decorators/check-permission.decorator';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { UserEntity } from 'src/common/entities/user.entity';
import { PERMISSIONS } from '../role/permissions';
import { MasterCategoryService } from './master-category.service';
import { MasterCategoryListDto } from './dto/master-category-list.dto';
import { MasterCategoryCreateDto } from './dto/master-category-create.dto';
import { I18nService } from 'nestjs-i18n';
import { MasterCategoryCodeEnum } from 'src/common/entities/master-category.entity';

@Controller('master-category')
@ApiTags('Master Categories')
@ApiBearerAuth()
export class MasterCategoryController {
  constructor(
    private readonly masterCategoryService: MasterCategoryService,
    private readonly i18n: I18nService,
  ) {}

  @Get()
  @CheckPermission(PERMISSIONS.master_category.list)
  async list(@Query() data: MasterCategoryListDto) {
    const result = await this.masterCategoryService.list(data);
    return {
      ...result,
      page: data.page,
      limit: data.limit,
    };
  }

  @Post()
  @CheckPermission(PERMISSIONS.master_category.create)
  async create(
    @Body() data: MasterCategoryCreateDto,
    @CurrentUser() user: UserEntity,
  ) {
    return await this.masterCategoryService.create(data, user);
  }

  @Get(':id/detail')
  @CheckPermission(PERMISSIONS.master_category.detail)
  async detail(@Param('id', new ParseUUIDPipe({ version: '4' })) id: string) {
    const item = await this.masterCategoryService.detail(id);
    return item;
  }

  @Put(':id')
  @CheckPermission(PERMISSIONS.master_category.update)
  async update(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Body() data: MasterCategoryCreateDto,
    @CurrentUser() user: UserEntity,
  ) {
    return await this.masterCategoryService.update(id, data, user);
  }

  @Delete()
  @CheckPermission(PERMISSIONS.master_category.delete)
  async delete(@Body() data: BaseDeleteDto, @CurrentUser() user: UserEntity) {
    await this.masterCategoryService.delete(data.ids, user);
  }

  @Get('code-list')
  getCodeList() {
    const results: { code: string; name: string }[] = [];
    for (const code in MasterCategoryCodeEnum) {
      const value =
        MasterCategoryCodeEnum[code as keyof typeof MasterCategoryCodeEnum];
      results.push({
        code: value,
        name: this.i18n.t(`index.${value}`),
      });
    }
    return results;
  }
}
