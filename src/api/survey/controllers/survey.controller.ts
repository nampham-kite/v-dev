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
  Req,
} from '@nestjs/common';
import { UpdateResult } from 'typeorm';
import { SurveyReqDto } from '../dto/survey.req';
import { SurveyResDto } from '../dto/survey.res';
import { SurveyFillterReqDto } from '../dto/surveyFillter.req';
import { SurveyService } from '../services/survey.service';

@Controller('/surveys')
export class SurveyController {
  constructor(private readonly surveyService: SurveyService) {}
  @Get()
  @Public()
  async getAll(): Promise<SurveyResDto[]> {
    return await this.surveyService.findAll();
  }

  @Post()
  @Public()
  async createSurvey(@Body() dto: SurveyReqDto): Promise<SurveyResDto> {
    return await this.surveyService.createSurvey(dto);
  }

  @Put('/update/:id')
  @Public()
  async updateSurvey(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: SurveyReqDto,
  ): Promise<SurveyResDto> {
    return await this.surveyService.updateSurvey(id, dto);
  }

  @Delete('/remove/:id')
  @Public()
  async removeSurvey(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<UpdateResult> {
    return await this.surveyService.removeSurvey(id);
  }

  @Public()
  @Get('/filters')
  async surveyFilter(
    @Body() filterDto: SurveyFillterReqDto,
    @Req() request: Request,
  ): Promise<SurveyResDto[]> {
    return await this.surveyService.surveyFilter(filterDto);
  }
}
