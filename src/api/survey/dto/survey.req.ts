import { CreateBaseReqDto } from '@/api/base/dto/create-base.req.dto';
import { QuestionReqDto } from '@/api/multipleChoiceQuestions/dto/question.req';
import {
  StringField,
  StringFieldOptional,
} from '@/decorators/field.decorators';
import { IsOptional } from 'class-validator';

export class SurveyReqDto extends CreateBaseReqDto {
  @StringFieldOptional()
  id: string;
  @StringField()
  title: string;
  @StringFieldOptional()
  description: string;
  @IsOptional()
  questions: QuestionReqDto[];
}
