import { UserEntity } from 'src/common/entities/user.entity';

declare global {
  namespace Express {
    interface Request {
      user?: UserEntity; // 👈 Thêm thuộc tính user vào đây
    }
  }
}
