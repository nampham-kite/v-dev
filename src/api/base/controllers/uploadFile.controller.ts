import { Public } from '@/decorators/public.decorator';
import {
  Controller,
  Post,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { AttachmentResDto } from '../dto/attachment.res';
import { UploadedFileService } from '../services/uploadFile.service';

@Controller('/attachments')
export class UploadedFileController {
  constructor(private readonly uploadedFileService: UploadedFileService) {}
  @Post()
  @Public()
  @UseInterceptors(
    FilesInterceptor('files', 10, {
      storage: diskStorage({
        destination: './uploads',
        filename: (req, file, callback) => {
          const filename = Date.now() + extname(file.originalname);
          callback(null, filename);
        },
      }),
    }),
  )
  async uploadFiles(
    @UploadedFiles() files: Express.Multer.File[],
  ): Promise<AttachmentResDto[]> {
    return await this.uploadedFileService.uploadFiles(files);
  }
}
