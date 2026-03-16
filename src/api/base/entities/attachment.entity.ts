import { AbstractEntity } from '@/database/entities/abstract.entity';
import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { v7 } from 'uuid';

@Entity('attachments')
export class AttachmentEntity extends AbstractEntity {
  constructor(data?: Partial<AttachmentEntity>) {
    super();
    this.id = v7();
    Object.assign(this, data);
  }
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  url: string;

  @Column()
  extention: string;
}
