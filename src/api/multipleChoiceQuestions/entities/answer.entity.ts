import { AbstractEntity } from '@/database/entities/abstract.entity';
import {
  Column,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  Relation,
} from 'typeorm';
import { v7 } from 'uuid';
import { QuestionEntity } from './question.entity';

@Entity('answers')
export class AnswerEntity extends AbstractEntity {
  constructor(data?: Partial<AnswerEntity>) {
    super();
    this.id = v7();
    Object.assign(this, data);
  }
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // @Column()
  // type: string;

  @ManyToOne(() => QuestionEntity, (question) => question.answers)
  questions: Relation<QuestionEntity>;

  @Column({ default: false })
  isCorrect: boolean;

  @Column({ nullable: true })
  textAnswer: string;

  @Column({ type: 'enum', enum: ['D', 'I', 'S', 'C'], nullable: true })
  typeDISC: 'D' | 'I' | 'S' | 'C';
}
