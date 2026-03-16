import { CreateBaseReqDto } from '@/api/base/dto/create-base.req.dto';
import { BooleanField, StringField } from '@/decorators/field.decorators';
import { IsOptional } from 'class-validator';
import { QuestionType } from '../entities/QuestionType';
import { DifficultyLevel } from '../entities/difficultyLevel';
import { AnswerReqDto } from './answer.req';

export class QuestionReqDto extends CreateBaseReqDto {
  id: string;
  @StringField()
  type: QuestionType;
  @StringField()
  questionText: string;
  fileUrl: string;
  @BooleanField()
  isPositionReversal: boolean;
  @StringField()
  difficulty: DifficultyLevel;
  @BooleanField()
  isAnswerExplanation: boolean;
  @StringField()
  answerExplanation: string;
  @IsOptional()
  answers: AnswerReqDto[];
  @IsOptional()
  labels: string[];
}
