import {
  EnumFieldOptional,
  StringFieldOptional,
} from '@/decorators/field.decorators';
import { IsArray } from 'class-validator';
import { QuestionType } from '../entities/QuestionType';
import { TimePeriod } from './timePeriod.enum';

export class QuestionFillterReqDto {
  @IsArray()
  labels?: string[];
  @EnumFieldOptional(() => QuestionType, {})
  type?: QuestionType;
  @EnumFieldOptional(() => TimePeriod, {})
  time?: TimePeriod;
  @StringFieldOptional()
  txtSearch?: string;
}
