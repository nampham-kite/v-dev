import { CreateBaseReqDto } from '@/api/base/dto/create-base.req.dto';
import { IsNotEmpty, Length, Matches, MaxLength } from 'class-validator';

const slugRegex = /^[a-z0-9]+(-[a-z0-9]+)*(\.[a-z0-9]+(-[a-z0-9]+)*)*$/;

export class CreatePermissionReqDto extends CreateBaseReqDto {
  @IsNotEmpty()
  @Matches(slugRegex)
  @MaxLength(60)
  slug: string;

  @IsNotEmpty()
  @Length(3, 160)
  description: string;
}
