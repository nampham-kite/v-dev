import { AccessModule } from '@/api/access/access.module';
import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { HealthModule } from './health/health.module';
import { HomeModule } from './home/home.module';
import { MultilChoiceQuestionModule } from './multipleChoiceQuestions/multilChoiceQuestions.module';
import { SurveyModule } from './survey/survey.module';
import { TopicModule } from './topic/topic.module';
import { UserModule } from './user/user.module';

@Module({
  imports: [
    AccessModule,
    UserModule,
    HealthModule,
    AuthModule,
    HomeModule,
    MultilChoiceQuestionModule,
    TopicModule,
    SurveyModule,
  ],
})
export class ApiModule {}
