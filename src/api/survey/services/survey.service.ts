import { BaseService } from '@/api/base/base.service';
import { TimePeriod } from '@/api/multipleChoiceQuestions/dto/timePeriod.enum';
import { AnswerEntity } from '@/api/multipleChoiceQuestions/entities/answer.entity';
import { AnswerRepository } from '@/api/multipleChoiceQuestions/repositories/answerRepository';
import { QuestionRepository } from '@/api/multipleChoiceQuestions/repositories/questionRepository';
import { HttpException, HttpStatus, Injectable, Logger } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { In, Like, UpdateResult } from 'typeorm';
import { Transactional } from 'typeorm-transactional';
import { SurveyReqDto } from '../dto/survey.req';
import { SurveyResDto } from '../dto/survey.res';
import { SurveyFillterReqDto } from '../dto/surveyFillter.req';
import { SurveyEntity } from '../entities/survey.entity';
import { SurveyRepository } from '../repositories/survey.repository';

@Injectable()
export class SurveyService extends BaseService<
  SurveyEntity,
  SurveyResDto,
  SurveyReqDto
> {
  private readonly logger = new Logger(SurveyService.name);

  constructor(
    private readonly surveyRepository: SurveyRepository,
    private readonly questionRepository: QuestionRepository,
    private readonly answerRepository: AnswerRepository,
  ) {
    super(surveyRepository);
  }

  async findAll(): Promise<SurveyResDto[]> {
    return plainToInstance(
      SurveyResDto,
      await this.surveyRepository.find({
        relations: ['questions', 'questions.answers'],
      }),
    );
  }

  @Transactional()
  async createSurvey(dto: SurveyReqDto): Promise<SurveyResDto> {
    this.logger.debug(`Creating Survey: ${JSON.stringify(dto)}`);

    if (!dto.questions?.length) {
      throw new HttpException(
        'Survey must contain at least one question',
        HttpStatus.BAD_REQUEST,
      );
    }

    // Validate and prepare question and answer entities
    const questionEntities = await Promise.all(
      dto.questions.map(async (question) => {
        if (!question.answers?.length) {
          throw new HttpException(
            'Question must contain at least one answer',
            HttpStatus.BAD_REQUEST,
          );
        }

        // Prepare answer entities
        const answerEntities = question.answers.map((answer) =>
          this.answerRepository.create(answer),
        );

        // Save answers in bulk
        const savedAnswers = await this.answerRepository.save(answerEntities);

        return this.questionRepository.create({
          type: question.type,
          questionText: question.questionText,
          answers: savedAnswers,
        });
      }),
    );

    // Save questions in bulk
    const savedQuestions = await this.questionRepository.save(questionEntities);

    // Prepare and save survey entity
    const survey = this.surveyRepository.create({
      ...dto,
      questions: savedQuestions,
    });
    const savedSurvey = await this.surveyRepository.save(survey);

    return plainToInstance(SurveyResDto, savedSurvey);
  }

  @Transactional()
  async updateSurvey(
    surveyId: string,
    dto: SurveyReqDto,
  ): Promise<SurveyResDto> {
    this.logger.debug(
      `Updating Survey ID: ${surveyId} with data: ${JSON.stringify(dto)}`,
    );

    const existingSurvey: SurveyEntity = await this.surveyRepository.findOne({
      where: { id: surveyId },
      relations: ['questions', 'questions.answers'],
    });

    if (!existingSurvey) {
      throw new HttpException('Survey not found', HttpStatus.NOT_FOUND);
    }

    // Remove the found questions from the database
    const questionIds: string[] = existingSurvey.questions.map(
      (question) => question.id,
    );

    if (questionIds.length > 0) {
      // First, delete the answers associated with the questions
      await this.answerRepository.delete({
        questions: { id: In(questionIds) },
      });

      // Then, delete the questions
      await this.questionRepository.delete({
        id: In(questionIds),
      });
    }

    if (!dto.questions?.length) {
      throw new HttpException(
        'Survey must contain at least one question',
        HttpStatus.BAD_REQUEST,
      );
    }
    // Validate and prepare question and answer entities
    const question = dto.questions.map(async (qs) => {
      if (!qs.answers?.length) {
        throw new HttpException(
          'Question must contain at least one answer',
          HttpStatus.BAD_REQUEST,
        );
      }

      //Update answer

      const answerSet: AnswerEntity[] = await this.answerRepository.save(
        qs.answers,
      );

      // Update question: if question is exsiting update else new
      return await this.questionRepository.save({
        type: qs.type,
        questionText: qs.questionText,
        answers: answerSet,
      });
    });

    const questinSetUpdate = await Promise.all(question);

    const result = await this.surveyRepository.save({
      ...existingSurvey,
      ...dto,
      questions: questinSetUpdate,
    });

    return plainToInstance(SurveyResDto, result);
  }

  async removeSurvey(id: string): Promise<UpdateResult> {
    return await this.surveyRepository.softDelete(id);
  }

  async search(query: { term: string }): Promise<SurveyResDto[]> {
    const result = await this.surveyRepository.find({
      where: {
        title: Like(`%${query.term}%`),
      },
    });
    return plainToInstance(SurveyResDto, result);
  }

  async surveyFilter(filterDto: SurveyFillterReqDto): Promise<SurveyResDto[]> {
    const { time, txtSearch } = filterDto;

    const queryBuilder = this.surveyRepository.createQueryBuilder('survey');

    if (time) {
      switch (time) {
        case TimePeriod.Today:
          this.surveyFilterToday(queryBuilder);
          break;

        case TimePeriod.Yesterday:
          this.surveyFilterYesterday(queryBuilder);
          break;

        case TimePeriod.LastWeek:
          this.surveyFilterLastWeek(queryBuilder);
          break;

        case TimePeriod.LastMonth:
          this.surveyFilterLastMonth(queryBuilder);
          break;

        case TimePeriod.LastYear:
          this.surveyFilterLastYear(queryBuilder);
          break;

        case TimePeriod.AllTime:
          break;
        default:
          break;
      }
    }

    if (txtSearch) {
      queryBuilder.andWhere('survey.title LIKE :txtSearch', {
        txtSearch: `%${txtSearch}%`,
      });
    }

    const surveys = await queryBuilder
      .leftJoinAndSelect('survey.questions', 'question')
      .leftJoinAndSelect('question.answers', 'answer')
      .getMany();
    return plainToInstance(SurveyResDto, surveys);
  }

  surveyFilterToday(queryBuilder: any) {
    const today = new Date();
    const startOfDay = new Date(today.setHours(0, 0, 0, 0));
    const endOfDay = new Date(today.setHours(23, 59, 59, 999));
    queryBuilder.andWhere(
      'survey.createdAt BETWEEN :startOfDay AND :endOfDay',
      {
        startOfDay,
        endOfDay,
      },
    );
  }

  surveyFilterYesterday(queryBuilder: any) {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const startOfYesterday = new Date(yesterday.setHours(0, 0, 0, 0));
    const endOfYesterday = new Date(yesterday.setHours(23, 59, 59, 999));
    queryBuilder.andWhere(
      'survey.createdAt BETWEEN :startOfYesterday AND :endOfYesterday',
      {
        startOfYesterday,
        endOfYesterday,
      },
    );
  }

  surveyFilterLastWeek(queryBuilder: any) {
    const lastWeek = new Date();
    lastWeek.setDate(lastWeek.getDate() - 7);
    const startOfLastWeek = new Date(lastWeek.setHours(0, 0, 0, 0));
    const endOfLastWeek = new Date(lastWeek.setHours(23, 59, 59, 999));
    queryBuilder.andWhere(
      'survey.createdAt BETWEEN :startOfLastWeek AND :endOfLastWeek',
      {
        startOfLastWeek,
        endOfLastWeek,
      },
    );
  }
  surveyFilterLastMonth(queryBuilder: any) {
    const lastMonth = new Date();
    lastMonth.setMonth(lastMonth.getMonth() - 1);
    const startOfLastMonth = new Date(lastMonth.setDate(1));
    const endOfLastMonth = new Date(
      lastMonth.setMonth(lastMonth.getMonth() + 1, 0),
    );
    queryBuilder.andWhere(
      'survey.createdAt BETWEEN :startOfLastMonth AND :endOfLastMonth',
      {
        startOfLastMonth,
        endOfLastMonth,
      },
    );
  }
  surveyFilterLastYear(queryBuilder: any) {
    const lastYear = new Date();
    lastYear.setFullYear(lastYear.getFullYear() - 1);
    const startOfLastYear = new Date(lastYear.setMonth(0, 1));
    const endOfLastYear = new Date(lastYear.setMonth(11, 31));
    queryBuilder.andWhere(
      'survey.createdAt BETWEEN :startOfLastYear AND :endOfLastYear',
      {
        startOfLastYear,
        endOfLastYear,
      },
    );
  }
}
