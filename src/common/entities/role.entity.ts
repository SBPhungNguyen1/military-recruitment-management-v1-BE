import { Column, Entity, Generated, OneToMany } from 'typeorm';
import { BaseEntity } from '../base/base.entity';
import { UserEntity } from './user.entity';

@Entity('roles', { schema: 'public' })
export class RoleEntity extends BaseEntity {
  @Column({ type: 'uuid', primary: true })
  @Generated('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 255 })
  name!: string;

  @Column({ type: 'text', nullable: true })
  description!: string;

  @Column({ type: 'simple-array', nullable: true })
  permissions!: string[];

  @OneToMany(() => UserEntity, (user) => user.role)
  users!: UserEntity[];
}
