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
  Req,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiParam } from '@nestjs/swagger';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { QuestionReqDto } from '../dto/question.req';
import { QuestionResDto } from '../dto/question.res';
import { QuestionFillterReqDto } from '../dto/questionFillter.req';
import { QuestionService } from '../services/question.service';

@Controller('/questions')
export class QuestionController {
  constructor(private readonly questionService: QuestionService) {}

  @Public()
  @Get()
  async getQuestions(): Promise<QuestionResDto[]> {
    return await this.questionService.findAll();
  }

  @Public()
  @Post()
  async createQuestions(@Body() reqDto: QuestionReqDto): Promise<any> {
    return await this.questionService.createQuestions(reqDto);
  }
  @Public()
  @Post('import')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads',
        filename: (req, file, callback) => {
          const filename = Date.now() + extname(file.originalname);
          callback(null, filename);
        },
      }),
      fileFilter: (req, file, callback) => {
        if (extname(file.originalname).toLowerCase() === '.xlsx') {
          callback(null, true);
        } else {
          callback(new Error('Only .xlsx files are allowed'), false);
        }
      },
    }),
  )
  async importQuestions(
    @UploadedFile() file: Express.Multer.File,
  ): Promise<any> {
    return await this.questionService.importQuestions(file);
  }
  @Public()
  @Patch('/update/:id')
  @ApiParam({ name: 'id', type: 'String' })
  async updateLabels(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() reqDto: QuestionReqDto,
  ): Promise<any> {
    return await this.questionService.updateQuestion(id, reqDto);
  }

  @Public()
  @Delete('/delete/:id')
  @ApiParam({ name: 'id', type: 'String' })
  async removeLabels(@Param('id', ParseUUIDPipe) id: string): Promise<any> {
    return await this.questionService.remove(id);
  }

  @Public()
  @Get('/filters')
  async questionFilter(
    @Body() filterDto: QuestionFillterReqDto,
    @Req() request: Request,
  ): Promise<QuestionResDto[]> {
    return await this.questionService.questionFilter(filterDto);
  }
}
