import { Module } from '@nestjs/common';
import { AnswerRepository } from '../multipleChoiceQuestions/repositories/answerRepository';
import { QuestionRepository } from '../multipleChoiceQuestions/repositories/questionRepository';
import { SurveyController } from './controllers/survey.controller';
import { SurveyRepository } from './repositories/survey.repository';
import { SurveyService } from './services/survey.service';

@Module({
  controllers: [SurveyController],
  providers: [
    SurveyService,
    SurveyRepository,
    QuestionRepository,
    AnswerRepository,
  ],
})
export class SurveyModule {}
