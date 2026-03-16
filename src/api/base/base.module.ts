import { Module } from '@nestjs/common';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { UploadedFileController } from './controllers/uploadFile.controller';
import { AttachmentRepository } from './repositories/attachment.repository';
import { UploadedFileService } from './services/uploadFile.service';

@Module({
  imports: [
    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', 'uploads'), // Path to your uploads folder
      serveRoot: '/uploads', // URL prefix for serving files
    }),
  ],
  controllers: [UploadedFileController],
  providers: [UploadedFileService, AttachmentRepository],
})
export class BaseModule {}
