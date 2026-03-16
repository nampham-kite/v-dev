import { CreateBaseReqDto } from '@/api/base/dto/create-base.req.dto';
import {
  ArrayNotEmpty,
  IsArray,
  IsNotEmpty,
  IsUUID,
  MaxLength,
} from 'class-validator';

export class CreateRoleReqDto extends CreateBaseReqDto {
  @IsNotEmpty()
  @MaxLength(50)
  name: string;

  @ArrayNotEmpty()
  @IsArray()
  @IsUUID('7', { each: true })
  permissions: string[];
}
