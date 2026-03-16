import { TimePeriod } from '@/api/multipleChoiceQuestions/dto/timePeriod.enum';
import {
  EnumFieldOptional,
  StringFieldOptional,
} from '@/decorators/field.decorators';

export class SurveyFillterReqDto {
  @EnumFieldOptional(() => TimePeriod, {})
  time?: TimePeriod;
  @StringFieldOptional()
  txtSearch?: string;
}
