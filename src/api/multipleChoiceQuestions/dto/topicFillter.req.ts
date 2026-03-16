import {
  BooleanFieldOptional,
  EnumFieldOptional,
  StringFieldOptional,
} from '@/decorators/field.decorators';
import { IsArray } from 'class-validator';
import { TimePeriod } from './timePeriod.enum';

export class TopicFillterReqDto {
  @IsArray()
  labels: string[];
  @BooleanFieldOptional()
  isListQuestion: boolean;
  @EnumFieldOptional(() => TimePeriod, {})
  time: TimePeriod;
  @StringFieldOptional()
  txtSearch: string;
}
