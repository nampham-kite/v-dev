import { BaseService } from '@/api/base/base.service';
import { HttpException, HttpStatus, Injectable, Logger } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { AttachmentResDto } from '../dto/attachment.res';
import { AttachmentEntity } from '../entities/attachment.entity';
import { AttachmentRepository } from '../repositories/attachment.repository';

@Injectable()
export class UploadedFileService extends BaseService<AttachmentEntity> {
  private readonly logger = new Logger(UploadedFileService.name);

  constructor(private readonly attachmentRepository: AttachmentRepository) {
    super(attachmentRepository);
  }

  async uploadFiles(files: Express.Multer.File[]): Promise<AttachmentResDto[]> {
    try {
      const attachments: AttachmentEntity[] = [];
      Promise.all(
        files.map(async (file) => {
          attachments.push(
            this.attachmentRepository.create({
              url: file.path,
              extention: file.originalname.split('.').pop(),
            }),
          );
        }),
      );

      const result = await this.attachmentRepository.save(attachments);

      return plainToInstance(AttachmentResDto, result);
    } catch (error) {
      this.logger.error('Error uploading files:', error);
      throw new HttpException(
        'There was an issue uploading the files.' + error.message,
        HttpStatus.BAD_REQUEST,
      );
    }
  }
}
