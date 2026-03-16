import { Public } from '@/decorators/public.decorator';
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiParam } from '@nestjs/swagger';
import { TopicFillterReqDto } from '../dto/topicFillter.req';
import { TopicSetReqDto } from '../dto/topicSet.req';
import { TopicSetResDto } from '../dto/topicSet.res';
import { TopicSetEntity } from '../entities/topicSet.entity';
import { TopicSetService } from '../services/topicSet.service';

@Controller('/topic-set')
export class TopicSetController {
  constructor(private readonly topicSetService: TopicSetService) {}

  @Public()
  @Get()
  async getTopicSet(): Promise<TopicSetResDto[]> {
    return await this.topicSetService.findAll();
  }

  @Public()
  @Get('/filters')
  async topicSetFilter(
    @Body() filter: TopicFillterReqDto,
  ): Promise<TopicSetResDto[]> {
    return await this.topicSetService.topicSetFilters(filter);
  }

  @Public()
  @Post()
  async createTopicSet(
    @Body() reqDto: TopicSetReqDto,
  ): Promise<TopicSetResDto> {
    return await this.topicSetService.createTopicSet(reqDto);
  }

  @Public()
  @Patch('/update/:id')
  @ApiParam({ name: 'id', type: 'String' })
  async updateLabels(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() reqDto: TopicSetReqDto,
  ): Promise<TopicSetResDto> {
    return await this.topicSetService.updateTopicSet(id, reqDto);
  }

  @Public()
  @Delete('/delete/:id')
  @ApiParam({ name: 'id', type: 'String' })
  async removeTopicSet(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<TopicSetEntity> {
    return await this.topicSetService.remove(id);
  }
}
