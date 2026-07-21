import { Injectable } from '@nestjs/common';
import { I18nService } from 'nestjs-i18n';
import { UserRepository } from 'src/common/repositories/user.repository';
import { UserListDto } from './dto/user-list.dto';
import { getPagination, hashPassword, throwError } from 'src/common/helpers';
import { UserCreateDto } from './dto/user-create.dto';
import { UserEntity } from 'src/common/entities/user.entity';
import { ShareService } from '../share/share.service';
import { RoleService } from '../role/role.service';
import { UserUpdateDto } from './dto/user-update.dto';
import { UserUpdatePasswordDto } from './dto/user-update-password.dto';
import { RoleEntity } from 'src/common/entities/role.entity';

@Injectable()
export class UserService {
  constructor(
    private readonly userRepo: UserRepository,
    private readonly roleService: RoleService,
    private readonly i18n: I18nService,
    private readonly shareService: ShareService,
  ) {}

  getUserRepository() {
    return this.userRepo;
  }

  async findOneById(
    id: string,
    options?: { selectPassword?: boolean },
  ): Promise<UserEntity | null> {
    const builder = this.userRepo.getBuilder('user');
    if (options?.selectPassword) {
      builder.addSelect('user.password');
    }
    return builder.where('user.id = :id', { id }).getOne();
  }

  async findOneByEmail(
    email: string,
    options?: { selectPassword?: boolean },
  ): Promise<UserEntity | null> {
    const builder = this.userRepo.getBuilder('user');
    if (options?.selectPassword) {
      builder.addSelect('user.password');
    }
    return builder.where('user.email = :email', { email }).getOne();
  }

  async findOneByUsername(
    username: string,
    options?: { selectPassword?: boolean },
  ): Promise<UserEntity | null> {
    return this.userRepo.findOneByUsername(username, options);
  }

  async list(data: UserListDto, user: UserEntity) {
    const builder = this.userRepo.getBuilder('u');
    builder.andWhere('u.is_admin = 0');
    builder.andWhere('u.id != :current_user_id', {
      current_user_id: user.id,
    });
    builder
      .leftJoin('u.role', 'role')
      .select([
        'u.id',
        'u.name',
        'u.username',
        'u.email',
        'u.status',
        'u.created_at',
        'role.id',
        'role.name',
      ]);
    if (data.name) {
      builder.andWhere('u.name LIKE :name', { name: `%${data.name}%` });
    }
    if (data.username) {
      builder.andWhere('u.username LIKE :username', {
        username: `%${data.username}%`,
      });
    }
    if (data.email) {
      builder.andWhere('u.email LIKE :email', { email: `%${data.email}%` });
    }
    if (data.role_id) {
      builder.andWhere('role.id = :role_id', { role_id: data.role_id });
    }
    if (data.status !== -1) {
      builder.andWhere('u.status = :status', { status: data.status });
    }
    const result = await getPagination(
      builder,
      data.page,
      data.limit,
      'u.' + data.sort_by,
      data.sort_order,
    );
    return { ...result };
  }

  async create(data: UserCreateDto, user: UserEntity) {
    if (await this.userRepo.existsData({ name: data.name })) {
      throwError(this.i18n.t('index._exists', { args: { o: 'name' } }));
    }
    if (await this.userRepo.existsData({ username: data.username })) {
      throwError(this.i18n.t('index._exists', { args: { o: 'username' } }));
    }
    if (await this.userRepo.existsData({ email: data.email })) {
      throwError(this.i18n.t('index._exists', { args: { o: 'email' } }));
    }
    let role: RoleEntity | null = null;
    if (data.role_id) {
      role = await this.roleService.findOneById(data.role_id);
    }
    const userNew = this.userRepo.create(data);
    userNew.password = await hashPassword(data.password);
    userNew.created_by = user.id;
    userNew.role = role;
    userNew.is_admin = 0;
    await this.userRepo.save(userNew);
    await this.shareService.createUserLog('User', 'Create', userNew, {
      created_by: user.id,
    });
    return userNew;
  }

  async detail(id: string) {
    const user = await this.userRepo.findOne({
      where: { id },
      relations: {
        role: true,
      },
    });
    if (!user) {
      return throwError(
        this.i18n.t('index._not_found', { args: { o: 'user' } }),
      );
    }
    return user;
  }

  async update(id: string, data: UserUpdateDto, user: UserEntity) {
    const userToUpdate = await this.userRepo.findOneBy({ id });
    if (!userToUpdate) {
      return throwError(
        this.i18n.t('index._not_found', { args: { o: 'user' } }),
      );
    }
    if (await this.userRepo.existsData({ name: data.name }, id)) {
      throwError(this.i18n.t('index._exists', { args: { o: 'name' } }));
    }
    if (await this.userRepo.existsData({ username: data.username }, id)) {
      throwError(this.i18n.t('index._exists', { args: { o: 'username' } }));
    }
    if (await this.userRepo.existsData({ email: data.email }, id)) {
      throwError(this.i18n.t('index._exists', { args: { o: 'email' } }));
    }
    let role: RoleEntity | null = null;
    if (data.role_id) {
      role = await this.roleService.findOneById(data.role_id);
    }
    userToUpdate.name = data.name;
    userToUpdate.username = data.username;
    userToUpdate.email = data.email;
    userToUpdate.status = data.status;
    userToUpdate.role = role;
    userToUpdate.updated_by = user.id;
    await this.userRepo.save(userToUpdate);
    await this.shareService.createUserLog('User', 'Update', userToUpdate, {
      created_by: user.id,
    });
    return userToUpdate;
  }

  async updatePassword(
    id: string,
    data: UserUpdatePasswordDto,
    user: UserEntity,
  ) {
    const userToUpdate = await this.userRepo.findOneBy({ id });
    if (!userToUpdate) {
      return throwError(
        this.i18n.t('index._not_found', { args: { o: 'user' } }),
      );
    }
    userToUpdate.password = await hashPassword(data.password);
    userToUpdate.updated_by = user.id;
    await this.userRepo.save(userToUpdate);
    await this.shareService.createUserLog(
      'User',
      'Update Password',
      userToUpdate,
      {
        created_by: user.id,
      },
    );
    return userToUpdate;
  }

  async delete(ids: string[], user: UserEntity) {
    const builder = this.userRepo.getBuilder();
    builder.andWhere('is_admin = 0 AND id != :current_user_id', {
      current_user_id: user.id,
    });
    builder.andWhereInIds(ids);
    const users = await builder.getMany();
    if (users.length === 0) {
      return throwError(
        this.i18n.t('index._not_found', { args: { o: 'user' } }),
      );
    }
    await this.userRepo.remove(users);
    for (const userToDelete of users) {
      await this.shareService.createUserLog('User', 'delete', userToDelete, {
        created_by: user.id,
      });
    }
  }
}
