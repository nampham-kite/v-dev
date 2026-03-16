import { UserResDto } from '@/api/user/dto/user.res.dto';

declare global {
  namespace Express {
    export interface Request {
      user: UserResDto;
    }
  }
}
