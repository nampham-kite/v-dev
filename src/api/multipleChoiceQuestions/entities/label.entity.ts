import { AbstractEntity } from '@/database/entities/abstract.entity';
import {
  Column,
  DeleteDateColumn,
  Entity,
  ManyToOne,
  PrimaryColumn,
  Relation,
} from 'typeorm';
import { v7 } from 'uuid';
import { TopicSetEntity } from './topicSet.entity';

@Entity('labels')
export class LabelEntity extends AbstractEntity {
  constructor(data?: Partial<LabelEntity>) {
    super();
    this.id = v7();
    Object.assign(this, data);
  }

  @PrimaryColumn('uuid', { primaryKeyConstraintName: 'PR_user_id' })
  id: string;
  @Column({
    length: 50,
    nullable: true,
  })
  @Column({ type: 'varchar', length: 255 })
  name: string;

  @ManyToOne(() => TopicSetEntity, (topicSet) => topicSet.labels, {
    onDelete: 'CASCADE',
  })
  topicSet: Relation<TopicSetEntity>;
  @DeleteDateColumn()
  deletedAt: Date;
}
