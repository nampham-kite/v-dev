import { BaseService } from '@/api/base/base.service';
import { Injectable, Logger } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { In } from 'typeorm';
import { TimePeriod } from '../dto/timePeriod.enum';
import { TopicFillterReqDto } from '../dto/topicFillter.req';
import { TopicSetReqDto } from '../dto/topicSet.req';
import { TopicSetResDto } from '../dto/topicSet.res';
import { QuestionEntity } from '../entities/question.entity';
import { TopicSetEntity } from '../entities/topicSet.entity';
import { LabelRepository } from '../repositories/labelRepository';
import { QuestionRepository } from '../repositories/questionRepository';
import { TopicSetRepository } from '../repositories/topicSetRepository';

@Injectable()
export class TopicSetService extends BaseService<
  TopicSetEntity,
  TopicSetResDto,
  TopicSetReqDto
> {
  private readonly logger = new Logger(TopicSetService.name);

  constructor(
    private readonly topicSetRepository: TopicSetRepository,
    private readonly labelRepository: LabelRepository,
    private readonly questionRepository: QuestionRepository,
  ) {
    super(topicSetRepository);
  }

  async topicSetFilters(
    filterDto: TopicFillterReqDto,
  ): Promise<TopicSetResDto[]> {
    const { labels, isListQuestion, time, txtSearch } = filterDto;

    const queryBuilder = this.topicSetRepository.createQueryBuilder('topicSet');

    if (labels && labels.length > 0) {
      queryBuilder
        .leftJoinAndSelect('topicSet.labels', 'label')
        .andWhere('label.id IN (:...labelIds)', { labelIds: labels });
    }

    if (isListQuestion !== undefined) {
      queryBuilder.andWhere('topicSet.isListQuestion = :isListQuestion', {
        isListQuestion,
      });
    }

    // Apply filter for time period
    if (time) {
      const now = new Date();
      switch (time) {
        case TimePeriod.Today:
          const startOfDay = new Date(now.setHours(0, 0, 0, 0));
          const endOfDay = new Date(now.setHours(23, 59, 59, 999));
          queryBuilder.andWhere(
            'topicSet.createdAt BETWEEN :startOfDay AND :endOfDay',
            {
              startOfDay,
              endOfDay,
            },
          );
          break;

        case TimePeriod.Yesterday:
          const yesterday = new Date();
          yesterday.setDate(yesterday.getDate() - 1);
          const startOfYesterday = new Date(yesterday.setHours(0, 0, 0, 0));
          const endOfYesterday = new Date(yesterday.setHours(23, 59, 59, 999));
          queryBuilder.andWhere(
            'topicSet.createdAt BETWEEN :startOfYesterday AND :endOfYesterday',
            {
              startOfYesterday,
              endOfYesterday,
            },
          );
          break;

        case TimePeriod.LastWeek:
          const lastWeek = new Date();
          lastWeek.setDate(lastWeek.getDate() - 7);
          const startOfLastWeek = new Date(lastWeek.setHours(0, 0, 0, 0));
          const endOfLastWeek = new Date(lastWeek.setHours(23, 59, 59, 999));
          queryBuilder.andWhere(
            'topicSet.createdAt BETWEEN :startOfLastWeek AND :endOfLastWeek',
            {
              startOfLastWeek,
              endOfLastWeek,
            },
          );
          break;

        case TimePeriod.LastMonth:
          const lastMonth = new Date();
          lastMonth.setMonth(lastMonth.getMonth() - 1);
          const startOfLastMonth = new Date(lastMonth.setDate(1));
          const endOfLastMonth = new Date(
            lastMonth.setMonth(lastMonth.getMonth() + 1, 0),
          );
          queryBuilder.andWhere(
            'topicSet.createdAt BETWEEN :startOfLastMonth AND :endOfLastMonth',
            {
              startOfLastMonth,
              endOfLastMonth,
            },
          );
          break;

        case TimePeriod.LastYear:
          const lastYear = new Date();
          lastYear.setFullYear(lastYear.getFullYear() - 1);
          const startOfLastYear = new Date(lastYear.setMonth(0, 1));
          const endOfLastYear = new Date(lastYear.setMonth(11, 31));
          queryBuilder.andWhere(
            'topicSet.createdAt BETWEEN :startOfLastYear AND :endOfLastYear',
            {
              startOfLastYear,
              endOfLastYear,
            },
          );
          break;

        case TimePeriod.AllTime:
          break;

        default:
          break;
      }
    }

    if (txtSearch) {
      queryBuilder.andWhere(
        '(topicSet.title LIKE :txtSearch OR topicSet.description LIKE :txtSearch)',
        { txtSearch: `%${txtSearch}%` },
      );
    }

    // Execute the query
    const topics = await queryBuilder.getMany();
    return plainToInstance(TopicSetResDto, topics);
  }

  async findAll(): Promise<TopicSetResDto[]> {
    try {
      const topicSets = await this.topicSetRepository.find({
        relations: ['questions', 'labels'],
      });
      return topicSets.map((tps) => plainToInstance(TopicSetResDto, tps));
    } catch (err) {
      this.logger.error(err);
      throw new Error('Can not find labels.');
    }
  }
  async createTopicSet(dto: TopicSetReqDto): Promise<TopicSetResDto> {
    const {
      title,
      description,
      type,
      questions,
      labels,
      isListQuestion,
      isAuto,
      isReverseQuestion,
      isDisplayDescription,
      recomendType,
      topicConditions,
    } = dto;

    try {
      const labelEntities = await this.labelRepository.findBy({
        id: In(labels),
      });
      console.log(labelEntities);

      let questionIds: string[] = [];
      // If not a list question, create questions based on topic conditions and labels
      if (!isListQuestion) {
        const questionPromises = topicConditions.map(async (tc) => {
          const labelsForCondition = await this.labelRepository.findBy({
            id: In(tc.labels),
          });

          console.log(labelsForCondition);

          const qsSet = await this.questionRepository
            .createQueryBuilder('question')
            .leftJoinAndSelect('question.labels', 'label')
            .where('question.type = :type', { type: tc.questionType })
            .andWhere('question.difficulty = :difficulty', {
              difficulty: tc.difficultyLevel,
            })
            .andWhere('label.id IN (:...labelIds)', {
              labelIds: labelsForCondition.map((label) => label.id),
            })
            .take(tc.numberOfQuestions)
            .getMany();
          console.log(qsSet);

          return qsSet.map((qs) => qs.id); // Return only question IDs
        });
        const questionSets = await Promise.all(questionPromises);
        questionIds = questionSets.flat();
      }
      // Create topic set entity with appropriate question structure (Question IDs or Question objects)
      let qsResult: QuestionEntity[] = await this.handleSetQuestion(
        isListQuestion,
        questions,
        questionIds,
      );

      const topicSetEntity = this.topicSetRepository.create({
        title,
        description,
        type,
        questions: qsResult,
        labels: labelEntities,
        isListQuestion,
        isAuto,
        isReverseQuestion,
        isDisplayDescription,
        recomendType,
        createdBy: '',
        updatedBy: '',
      });

      const savedTopicSet = await this.topicSetRepository.save(topicSetEntity);
      return plainToInstance(TopicSetResDto, savedTopicSet);
    } catch (error) {
      console.error('Error creating topic set:', error);
      throw new Error('There was an issue creating the topic set.');
    }
  }

  async updateTopicSet(
    topicSetId: string,
    dto: TopicSetReqDto,
  ): Promise<TopicSetResDto> {
    const {
      title,
      description,
      type,
      questions,
      labels,
      isListQuestion,
      isAuto,
      isReverseQuestion,
      isDisplayDescription,
      recomendType,
      topicConditions,
    } = dto;

    try {
      // Check if the Topic Set exists
      const existingTopicSet = await this.topicSetRepository.findOne({
        where: { id: topicSetId },
        relations: ['questions', 'labels'],
      });

      if (!existingTopicSet) {
        throw new Error('Topic Set not found');
      }

      // Prepare the list of labels upfront (reuse logic from createTopicSet)
      const labelEntities = await this.labelRepository.findBy({
        id: In(labels),
      });

      // If we are not using list questions, process the topic conditions asynchronously
      // Return only question IDs
      let questionIds: string[] = [];
      if (!isListQuestion) {
        const questionPromises = topicConditions.map(async (tc) => {
          const labelsForCondition = await this.labelRepository.findBy({
            id: In(tc.labels),
          });

          const qsSet = await this.questionRepository
            .createQueryBuilder('question')
            .leftJoinAndSelect('question.labels', 'label')
            .where('question.type = :type', { type: tc.questionType })
            .andWhere('question.difficulty = :difficulty', {
              difficulty: tc.difficultyLevel,
            })
            .andWhere('label.id IN (:...labelIds)', {
              labelIds: labelsForCondition.map((label) => label.id),
            })
            .take(tc.numberOfQuestions)
            .getMany();

          return qsSet.map((qs) => qs.id);
        });

        const questionSets = await Promise.all(questionPromises);
        questionIds = questionSets.flat();
      }

      // Update the topic set entity (use spread operator to retain old values not being updated)
      existingTopicSet.title = title ?? existingTopicSet.title;
      existingTopicSet.description =
        description ?? existingTopicSet.description;
      existingTopicSet.type = type ?? existingTopicSet.type;
      existingTopicSet.isListQuestion =
        isListQuestion ?? existingTopicSet.isListQuestion;
      existingTopicSet.isAuto = isAuto ?? existingTopicSet.isAuto;
      existingTopicSet.isReverseQuestion =
        isReverseQuestion ?? existingTopicSet.isReverseQuestion;
      existingTopicSet.isDisplayDescription =
        isDisplayDescription ?? existingTopicSet.isDisplayDescription;
      existingTopicSet.recomendType =
        recomendType ?? existingTopicSet.recomendType;

      let qsResult: QuestionEntity[] = await this.handleSetQuestion(
        isListQuestion,
        questions,
        questionIds,
      );

      existingTopicSet.questions = qsResult;

      const updatedTopicSet =
        await this.topicSetRepository.save(existingTopicSet);

      return plainToInstance(TopicSetResDto, updatedTopicSet);
    } catch (error) {
      console.error('Error updating topic set:', error);
      throw new Error('There was an issue updating the topic set.');
    }
  }
  async handleSetQuestion(
    isListQuestion: boolean,
    questions: string[],
    questionIds: string[],
  ): Promise<QuestionEntity[]> {
    const idsToSearch = isListQuestion ? questions : questionIds;
    const questionUpdate = await this.questionRepository.findBy({
      id: In(idsToSearch),
    });
    return questionUpdate;
  }

  async remove(id: string): Promise<TopicSetEntity> {
    try {
      const label = await this.topicSetRepository.findOneByOrFail({ id });
      const result = await this.topicSetRepository.softRemove(label);
      return result;
    } catch (error) {
      console.error('Error removing topic set:', error);
      throw new Error('There was an issue removing the topic set.');
    }
  }
}
