import { QuestionEntity } from '@/api/multipleChoiceQuestions/entities/question.entity';
import { AbstractEntity } from '@/database/entities/abstract.entity';
import {
  Column,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  OneToMany,
  PrimaryColumn,
  Relation,
} from 'typeorm';
import { v7 } from 'uuid';

@Entity({ name: 'surveys' })
export class SurveyEntity extends AbstractEntity {
  constructor(data?: Partial<SurveyEntity>) {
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
  title: string;
  @Column({
    type: 'varchar',
    nullable: true,
  })
  description: string;

  @OneToMany(() => QuestionEntity, (question) => question.survey)
  @JoinColumn({ name: 'questionId' })
  questions: Relation<QuestionEntity>[];

  @DeleteDateColumn()
  deletedAt: Date | null;
}
