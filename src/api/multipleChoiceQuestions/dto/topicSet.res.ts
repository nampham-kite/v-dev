import { BooleanField, StringField } from '@/decorators/field.decorators';
import { RecomendType, TopicType } from '../entities/topicSet.entity';
import { LabelResDto } from './label.res';
import { QuestionResDto } from './question.res';

export class TopicSetResDto {
  id: string;
  @StringField()
  title: string;
  @StringField()
  description: string;
  @StringField()
  type: TopicType;
  questions: QuestionResDto[];
  labels: LabelResDto[];
  @BooleanField()
  isListQuestion: boolean;
  @BooleanField()
  isAuto: boolean;
  @BooleanField()
  isReverseQuestion: boolean;
  @BooleanField()
  isDisplayDescription: boolean;
  @StringField()
  recomendType: RecomendType;
}
