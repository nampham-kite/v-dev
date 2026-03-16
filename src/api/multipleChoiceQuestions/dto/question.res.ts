import {
  BooleanField,
  ClassField,
  StringField,
} from '@/decorators/field.decorators';
import { Expose } from 'class-transformer';
import { QuestionType } from '../entities/QuestionType';
import { DifficultyLevel } from '../entities/difficultyLevel';
import { AnswerReqDto } from './answer.req';

export class QuestionResDto {
  @StringField()
  @Expose()
  type: QuestionType;
  @StringField()
  @Expose()
  questionText: string;
  fileUrl: string;
  @BooleanField()
  isPositionReversal: boolean;
  @StringField()
  @Expose()
  difficulty: DifficultyLevel;
  @BooleanField()
  isAnswerExplanation: boolean;
  @StringField()
  @Expose()
  answerExplanation: string;
  @ClassField(() => AnswerReqDto)
  @Expose()
  answers: AnswerReqDto[];
}
