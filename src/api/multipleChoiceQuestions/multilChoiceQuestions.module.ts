import { Module } from '@nestjs/common';
import { LabelController } from './controllers/label.controller';
import { QuestionController } from './controllers/question.controller';
import { TopicSetController } from './controllers/topicSet.controller';
import { AnswerRepository } from './repositories/answerRepository';
import { LabelRepository } from './repositories/labelRepository';
import { QuestionRepository } from './repositories/questionRepository';
import { TopicSetRepository } from './repositories/topicSetRepository';
import { LablelService } from './services/label.service';
import { QuestionService } from './services/question.service';
import { TopicSetService } from './services/topicSet.service';
@Module({
  controllers: [LabelController, QuestionController, TopicSetController],
  providers: [
    LablelService,
    QuestionService,
    LabelRepository,
    AnswerRepository,
    QuestionRepository,
    TopicSetService,
    TopicSetRepository,
  ],
  imports: [],
})
export class MultilChoiceQuestionModule {}
