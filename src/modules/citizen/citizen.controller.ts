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
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { BaseDeleteDto } from 'src/common/base/dto/base-delete.dto';
import { CheckPermission } from 'src/common/decorators/check-permission.decorator';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { UserEntity } from 'src/common/entities/user.entity';
import { PERMISSIONS } from '../role/permissions';
import { CitizenService } from './citizen.service';
import { CitizenListDto } from './dto/citizen-list.dto';
import { CitizenCreateDto } from './dto/citizen-create.dto';

@Controller('citizen')
@ApiTags('Citizens')
@ApiBearerAuth()
export class CitizenController {
  constructor(private readonly citizenService: CitizenService) {}

  @Get()
  @CheckPermission(PERMISSIONS.citizen.list)
  async list(@Query() data: CitizenListDto) {
    const result = await this.citizenService.list(data);
    return {
      ...result,
      page: data.page,
      limit: data.limit,
    };
  }

  @Get('export-from-list')
  @CheckPermission(PERMISSIONS.citizen.list)
  async exportFromList(@Query() data: CitizenListDto) {
    const result = await this.citizenService.exportFromList(data);
    return result;
  }

  @Post()
  @CheckPermission(PERMISSIONS.citizen.create)
  async create(
    @Body() data: CitizenCreateDto,
    @CurrentUser() user: UserEntity,
  ) {
    return await this.citizenService.create(data, user);
  }

  @Get(':id/detail')
  @CheckPermission(PERMISSIONS.citizen.detail)
  async detail(@Param('id', new ParseUUIDPipe({ version: '4' })) id: string) {
    const item = await this.citizenService.detail(id);
    return item;
  }

  @Put(':id')
  @CheckPermission(PERMISSIONS.citizen.update)
  async update(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Body() data: CitizenCreateDto,
    @CurrentUser() user: UserEntity,
  ) {
    return await this.citizenService.update(id, data, user);
  }

  @Delete()
  @CheckPermission(PERMISSIONS.citizen.delete)
  async delete(@Body() data: BaseDeleteDto, @CurrentUser() user: UserEntity) {
    await this.citizenService.delete(data.ids, user);
  }

  @Get('total-items')
  async totalItems() {
    const total = await this.citizenService.totalItems();
    return { total };
  }

  @Get('count-by-hamlet-village-area')
  async countByHamletVillageArea() {
    const result = await this.citizenService.countByHamletVillageArea();
    return result;
  }

  @Get('count-by-gender')
  async countByGender() {
    const result = await this.citizenService.countByGender();
    return result;
  }

  @Get('count-by-current-recruitment-period')
  async countByCurrentRecruitmentPeriod() {
    const result = await this.citizenService.countByCurrentRecruitmentPeriod();
    return result;
  }

  @Get('count-by-ethnicity')
  async countByEthnicity() {
    const result = await this.citizenService.countByEthnicity();
    return result;
  }

  @Get('count-by-religion')
  async countByReligion() {
    const result = await this.citizenService.countByReligion();
    return result;
  }
}
