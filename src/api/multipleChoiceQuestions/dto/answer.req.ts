import { CreateBaseReqDto } from '@/api/base/dto/create-base.req.dto';
import { BooleanField, StringField } from '@/decorators/field.decorators';

export class AnswerReqDto extends CreateBaseReqDto {
  id: string;
  @StringField()
  type: string;
  @BooleanField()
  isCorrect: boolean;
  @StringField()
  textChoice: string;
  @StringField()
  trueFalseText: string;
  @StringField()
  textAnswer: string;
  @StringField()
  typeDISC: 'D' | 'I' | 'S' | 'C';
}
