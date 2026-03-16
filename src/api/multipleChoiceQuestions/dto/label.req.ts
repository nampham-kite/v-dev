import { CreateBaseReqDto } from '@/api/base/dto/create-base.req.dto';
import { StringField } from '@/decorators/field.decorators';

export class LabelReqDto extends CreateBaseReqDto {
  id: number;
  @StringField()
  name: string;
  createdAt: Date;
  updatedAt: Date;
}
