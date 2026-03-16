import { CreateBaseReqDto } from '@/api/base/dto/create-base.req.dto';
import {
  BooleanField,
  EnumField,
  NumberField,
  StringField,
} from '@/decorators/field.decorators';
import { IsOptional } from 'class-validator';
import { DifficultyLevel } from '../entities/difficultyLevel';
import { QuestionType } from '../entities/QuestionType';
import { RecomendType, TopicType } from '../entities/topicSet.entity';

export class TopicSetReqDto extends CreateBaseReqDto {
  id: string;
  @StringField()
  title: string;
  @StringField()
  description: string;
  @StringField()
  type: TopicType;
  @IsOptional()
  questions: string[];
  @IsOptional()
  labels: string[];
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
  @IsOptional()
  topicConditions: TopicCondition[];
}

export class TopicCondition {
  @NumberField()
  numberOfQuestions: number;
  @EnumField(() => QuestionType)
  questionType: QuestionType;
  @IsOptional()
  labels: string[];
  @EnumField(() => DifficultyLevel)
  difficultyLevel: DifficultyLevel;
}
