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
import { LabelReqDto } from '../dto/label.req';
import { LabelResDto } from '../dto/label.res';
import { LablelService } from '../services/label.service';

@Controller('/labels')
export class LabelController {
  constructor(private readonly labelService: LablelService) {}

  @Public()
  @Get()
  async getLabels(): Promise<LabelResDto[]> {
    return await this.labelService.findAll();
  }

  @Public()
  @Post()
  async createLabels(@Body() label: LabelReqDto): Promise<LabelResDto> {
    return await this.labelService.create(label);
  }

  @Public()
  @Patch(':id')
  @ApiParam({ name: 'id', type: 'String' })
  async updateLabels(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() reqDto: LabelReqDto,
  ): Promise<any> {
    return await this.labelService.updateLabel(id, reqDto);
  }

  @Public()
  @Delete(':id')
  @ApiParam({ name: 'id', type: 'String' })
  async removeLabels(@Param('id', ParseUUIDPipe) id: string): Promise<any> {
    return await this.labelService.remove(id);
  }
}
