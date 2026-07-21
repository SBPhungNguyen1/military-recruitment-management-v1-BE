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
import { UserService } from './user.service';
import { BaseDeleteDto } from 'src/common/base/dto/base-delete.dto';
import { UserCreateDto } from './dto/user-create.dto';
import { UserListDto } from './dto/user-list.dto';
import { UserUpdateDto } from './dto/user-update.dto';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { UserEntity } from 'src/common/entities/user.entity';
import { UserUpdatePasswordDto } from './dto/user-update-password.dto';
import { CheckPermission } from 'src/common/decorators/check-permission.decorator';
import { PERMISSIONS } from '../role/permissions';

@Controller('users')
@ApiTags('Users')
@ApiBearerAuth()
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get()
  @CheckPermission(PERMISSIONS.user.list)
  async list(@Query() data: UserListDto, @CurrentUser() user: UserEntity) {
    const result = await this.userService.list(data, user);
    return {
      ...result,
      page: data.page,
      limit: data.limit,
    };
  }

  @Post()
  @CheckPermission(PERMISSIONS.user.create)
  async create(@Body() data: UserCreateDto, @CurrentUser() user: UserEntity) {
    return await this.userService.create(data, user);
  }

  @Get(':id/detail')
  @CheckPermission(PERMISSIONS.user.detail)
  async detail(@Param('id', new ParseUUIDPipe({ version: '4' })) id: string) {
    const user = await this.userService.detail(id);
    return user;
  }

  @Put(':id')
  @CheckPermission(PERMISSIONS.user.update)
  async update(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Body() data: UserUpdateDto,
    @CurrentUser() user: UserEntity,
  ) {
    return await this.userService.update(id, data, user);
  }

  @Put(':id/change-password')
  @CheckPermission(PERMISSIONS.user.update)
  async changePassword(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Body() data: UserUpdatePasswordDto,
    @CurrentUser() user: UserEntity,
  ) {
    await this.userService.updatePassword(id, data, user);
  }

  @Delete()
  @CheckPermission(PERMISSIONS.user.delete)
  async delete(@Body() data: BaseDeleteDto, @CurrentUser() user: UserEntity) {
    await this.userService.delete(data.ids, user);
  }
}
