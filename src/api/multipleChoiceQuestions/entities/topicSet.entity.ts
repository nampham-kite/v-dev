import { AbstractEntity } from '@/database/entities/abstract.entity';
import {
  Column,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  Relation,
} from 'typeorm';
import { v7 } from 'uuid';
import { LabelEntity } from './label.entity';
import { QuestionEntity } from './question.entity';

export enum TopicType {
  MultipleChoice = 'Trắc nghiệm',
  DISC = 'DISC',
}

export enum RecomendType {
  changeSentences = 'Tự động',
  list = 'Danh sách',
}

@Entity('topic_sets')
export class TopicSetEntity extends AbstractEntity {
  constructor(data?: Partial<TopicSetEntity>) {
    super();
    this.id = v7();
    Object.assign(this, data);
  }
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({
    type: 'enum',
    enum: TopicType,
    nullable: false,
  })
  type: TopicType;

  @OneToMany(() => QuestionEntity, (question) => question.topicSet, {
    cascade: true,
  })
  questions: Relation<QuestionEntity[]>;

  @OneToMany(() => LabelEntity, (lb) => lb.topicSet, { cascade: true })
  labels: Relation<LabelEntity[]>;

  @Column({ default: false })
  isListQuestion: boolean;

  @Column({ default: false })
  isAuto: boolean;

  @Column({ default: false })
  isReverseQuestion: boolean;

  @Column({ default: false })
  isDisplayDescription: boolean;
  @Column({
    type: 'enum',
    enum: RecomendType,
  })
  recomendType: RecomendType;
}
