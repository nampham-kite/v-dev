import { Module } from '@nestjs/common';
import { TopicController } from './controllers/topic.controller';
import { TopicRepository } from './repositories/topic.repository';
import { TopicService } from './services/topic.service';

@Module({
  controllers: [TopicController],
  providers: [TopicRepository, TopicService],
})
export class TopicModule {}
