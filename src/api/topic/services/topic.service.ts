import { BaseService } from '@/api/base/base.service';
import { HttpException, HttpStatus, Injectable, Logger } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { Like, UpdateResult } from 'typeorm';
import { TopicReqDto } from '../dto/topic.req';
import { TopicResDto } from '../dto/topic.res';
import { TopicEntity } from '../entities/topic.entity';
import { TopicRepository } from '../repositories/topic.repository';

@Injectable()
export class TopicService extends BaseService<
  TopicEntity,
  TopicResDto,
  TopicReqDto
> {
  private readonly logger = new Logger(TopicService.name);

  constructor(private readonly topicRepository: TopicRepository) {
    super(topicRepository);
  }

  async findAll(): Promise<TopicResDto[]> {
    return plainToInstance(TopicResDto, await this.topicRepository.find());
  }

  async createTopic(dto: TopicReqDto): Promise<TopicResDto> {
    this.logger.debug(`Creating topic: ${JSON.stringify(dto)}`);
    const topic = plainToInstance(TopicEntity, dto);
    return plainToInstance(TopicResDto, await this.topicRepository.save(topic));
  }

  async updateTopic(id: string, dto: TopicReqDto): Promise<TopicResDto> {
    this.logger.debug(`Updating topic: ${id} with ${JSON.stringify(dto)}`);
    const topic: TopicEntity = plainToInstance(TopicEntity, dto);
    const topicExists = await this.topicRepository.findOneBy({
      id,
    });
    if (!topicExists) {
      throw new HttpException('Topic not found', HttpStatus.NOT_FOUND);
    }

    return plainToInstance(TopicResDto, await this.topicRepository.save(topic));
  }

  async removeTopic(id: string): Promise<UpdateResult> {
    return await this.topicRepository.softDelete(id);
  }

  async search(query: { term: string }): Promise<TopicResDto[]> {
    const result = await this.topicRepository.find({
      where: {
        name: Like(`%${query.term}%`),
      },
    });
    return plainToInstance(TopicResDto, result);
  }
}
