import { SurveyEntity } from '@/api/survey/entities/survey.entity';
import { AbstractEntity } from '@/database/entities/abstract.entity';
import {
  Column,
  DeleteDateColumn,
  Entity,
  JoinTable,
  ManyToMany,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  Relation,
} from 'typeorm';
import { v7 } from 'uuid';
import { AnswerEntity } from './answer.entity';
import { DifficultyLevel } from './difficultyLevel';
import { LabelEntity } from './label.entity';
import { QuestionType } from './QuestionType';
import { TopicSetEntity } from './topicSet.entity';

@Entity('questions')
export class QuestionEntity extends AbstractEntity {
  constructor(data?: Partial<QuestionEntity>) {
    super();
    this.id = v7();
    Object.assign(this, data);
  }

  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    type: 'enum',
    enum: QuestionType,
    nullable: false,
  })
  type: QuestionType;

  @Column()
  questionText: string;

  @Column({ nullable: true })
  fileUrl: string;

  @Column({ default: false })
  isPositionReversal: boolean;

  @Column({
    type: 'enum',
    enum: DifficultyLevel,
    nullable: true,
  })
  difficulty: DifficultyLevel;

  @Column({ default: false })
  isAnswerExplanation: boolean;

  @Column({ nullable: true })
  answerExplanation: string;

  @ManyToOne(() => TopicSetEntity, (topicSet) => topicSet.questions)
  topicSet: Relation<TopicSetEntity>;

  @OneToMany(() => AnswerEntity, (answer) => answer.questions, {
    onDelete: 'CASCADE',
  })
  answers: Relation<AnswerEntity>[];

  @ManyToMany(() => LabelEntity)
  @JoinTable()
  labels: Relation<LabelEntity>[];

  @Column({ default: false })
  isReverseChoice: boolean;

  @ManyToOne(() => SurveyEntity, (survey) => survey.questions)
  survey: Relation<SurveyEntity>;

  @DeleteDateColumn()
  deletedAt: Date;
}
