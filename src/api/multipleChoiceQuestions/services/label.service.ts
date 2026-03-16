import { BaseService } from '@/api/base/base.service';
import { HttpException, HttpStatus, Injectable, Logger } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { LabelReqDto } from '../dto/label.req';
import { LabelResDto } from '../dto/label.res';
import { LabelEntity } from '../entities/label.entity';
import { LabelRepository } from '../repositories/labelRepository';

@Injectable()
export class LablelService extends BaseService<
  LabelEntity,
  LabelResDto,
  LabelReqDto
> {
  private readonly logger = new Logger(LablelService.name);

  constructor(private readonly labelRepository: LabelRepository) {
    super(labelRepository);
  }

  async findAll(): Promise<LabelResDto[]> {
    try {
      const labels = await this.labelRepository.find();
      return plainToInstance(LabelResDto, labels);
    } catch (error) {
      throw new HttpException(error.messge, HttpStatus.BAD_REQUEST);
    }
  }

  async create(dto: LabelReqDto): Promise<LabelResDto> {
    try {
      const { name } = dto;

      const LabelEntity = this.labelRepository.create({
        name,
        createdBy: ' ',
        updatedBy: ' ',
      });

      const labelSave = await this.labelRepository.save(LabelEntity);
      this.logger.debug(labelSave);
      return plainToInstance(LabelResDto, labelSave);
    } catch (error) {
      throw new HttpException(error.messge, HttpStatus.BAD_REQUEST);
    }
  }

  async updateLabel(id: string, dto: LabelReqDto) {
    try {
      const { name } = dto;
      const label = await this.labelRepository.findOneByOrFail({ id });
      label.name = name;
      const labelUpdate = await this.labelRepository.update({ id }, label);
      return labelUpdate;
    } catch (error) {
      throw new HttpException(error.messge, HttpStatus.BAD_REQUEST);
    }
  }
  async remove(id: string) {
    try {
      const label = await this.labelRepository.findOneByOrFail({ id });
      const result = await this.labelRepository.softRemove(label);
      return result;
    } catch (error) {
      throw new HttpException(error.messge, HttpStatus.BAD_REQUEST);
    }
  }
}
