import { QuestionResDto } from '@/api/multipleChoiceQuestions/dto/question.res';

export class SurveyResDto {
  id: string;
  title: string;
  description: string;
  questions: QuestionResDto[];
}
