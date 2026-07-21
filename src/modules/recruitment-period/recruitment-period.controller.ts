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
import { RecruitmentPeriodService } from './recruitment-period.service';
import { BaseDeleteDto } from 'src/common/base/dto/base-delete.dto';
import { CheckPermission } from 'src/common/decorators/check-permission.decorator';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { UserEntity } from 'src/common/entities/user.entity';
import { PERMISSIONS } from '../role/permissions';
import { RecruitmentPeriodListDto } from './dto/recruitment-period-list.dto';
import { RecruitmentPeriodCreateDto } from './dto/recruitment-period-create.dto';
import { RecruitmentPeriodUpdateStatusDto } from './dto/recruitment-period-update-status.dto';

@Controller('recruitment-period')
@ApiTags('Recruitment Periods')
@ApiBearerAuth()
export class RecruitmentPeriodController {
  constructor(
    private readonly recruitmentPeriodService: RecruitmentPeriodService,
  ) {}

  @Get()
  @CheckPermission(PERMISSIONS.recruitment_period.list)
  async list(@Query() data: RecruitmentPeriodListDto) {
    const result = await this.recruitmentPeriodService.list(data);
    return {
      ...result,
      page: data.page,
      limit: data.limit,
    };
  }

  @Post()
  @CheckPermission(PERMISSIONS.recruitment_period.create)
  async create(
    @Body() data: RecruitmentPeriodCreateDto,
    @CurrentUser() user: UserEntity,
  ) {
    return await this.recruitmentPeriodService.create(data, user);
  }

  @Get(':id/detail')
  @CheckPermission(PERMISSIONS.recruitment_period.detail)
  async detail(@Param('id', new ParseUUIDPipe({ version: '4' })) id: string) {
    const recruitmentPeriod = await this.recruitmentPeriodService.detail(id);
    return recruitmentPeriod;
  }

  @Put(':id')
  @CheckPermission(PERMISSIONS.recruitment_period.update)
  async update(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Body() data: RecruitmentPeriodCreateDto,
    @CurrentUser() user: UserEntity,
  ) {
    return await this.recruitmentPeriodService.update(id, data, user);
  }

  @Delete()
  @CheckPermission(PERMISSIONS.recruitment_period.delete)
  async delete(@Body() data: BaseDeleteDto, @CurrentUser() user: UserEntity) {
    await this.recruitmentPeriodService.delete(data.ids, user);
  }

  @Put(':id/update-status')
  @CheckPermission(PERMISSIONS.recruitment_period.update)
  async updateStatus(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Body() data: RecruitmentPeriodUpdateStatusDto,
    @CurrentUser() user: UserEntity,
  ) {
    return await this.recruitmentPeriodService.updateStatus(
      id,
      data.status,
      user,
    );
  }

  @Get('total-items')
  async totalItems() {
    const total = await this.recruitmentPeriodService.totalItems();
    return { total };
  }

  @Get('status-count')
  async statusCount() {
    const result = await this.recruitmentPeriodService.statusCount();
    return result;
  }
}
