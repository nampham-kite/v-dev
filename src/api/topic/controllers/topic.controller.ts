import { Public } from '@/decorators/public.decorator';
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { UpdateResult } from 'typeorm';
import { TopicReqDto } from '../dto/topic.req';
import { TopicResDto } from '../dto/topic.res';
import { TopicService } from '../services/topic.service';

@Controller('/topics')
export class TopicController {
  constructor(private readonly topicService: TopicService) {}
  @Get()
  @Public()
  async getAll(): Promise<TopicResDto[]> {
    return await this.topicService.findAll();
  }

  @Get('/search')
  @Public()
  async search(@Query() query: { term: string }): Promise<TopicResDto[]> {
    return await this.topicService.search(query);
  }
  @Post()
  @Public()
  async createTopic(@Body() dto: TopicReqDto): Promise<TopicResDto> {
    return await this.topicService.createTopic(dto);
  }

  @Put('/update/:id')
  @Public()
  async updateTopic(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: TopicReqDto,
  ): Promise<TopicResDto> {
    return await this.topicService.updateTopic(id, dto);
  }

  @Delete('/remove/:id')
  @Public()
  async removeTopic(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<UpdateResult> {
    return await this.topicService.removeTopic(id);
  }
}
