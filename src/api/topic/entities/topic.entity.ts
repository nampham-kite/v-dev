import { AbstractEntity } from '@/database/entities/abstract.entity';
import { Column, DeleteDateColumn, Entity, PrimaryColumn } from 'typeorm';
import { v7 } from 'uuid';

@Entity({ name: 'topics' })
export class TopicEntity extends AbstractEntity {
  constructor(data?: Partial<TopicEntity>) {
    super();
    this.id = v7();
    Object.assign(this, data);
  }
  @PrimaryColumn({ name: 'id', type: 'uuid' })
  id: string;

  @Column({
    type: 'varchar',
    nullable: false,
    length: 200,
  })
  name: string;
  @Column({
    type: 'varchar',
    nullable: false,
    length: 200,
  })
  slug: string;
  @DeleteDateColumn()
  deletedAt: Date | null;
}
