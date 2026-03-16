import { CreateBaseReqDto } from '@/api/base/dto/create-base.req.dto';
import {
  StringField,
  StringFieldOptional,
} from '@/decorators/field.decorators';

export class TopicReqDto extends CreateBaseReqDto {
  @StringFieldOptional()
  id: string;
  @StringField()
  name: string;
  @StringField()
  slug: string;
}
