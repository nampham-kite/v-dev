import { BaseService } from '@/api/base/base.service';
import { HttpException, HttpStatus, Injectable, Logger } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { In } from 'typeorm';
import { Transactional } from 'typeorm-transactional';
import * as XLSX from 'xlsx';
import { AnswerReqDto } from '../dto/answer.req';
import { QuestionReqDto } from '../dto/question.req';
import { QuestionResDto } from '../dto/question.res';
import { QuestionFillterReqDto } from '../dto/questionFillter.req';
import { TimePeriod } from '../dto/timePeriod.enum';
import { AnswerEntity } from '../entities/answer.entity';
import { LabelEntity } from '../entities/label.entity';
import { QuestionEntity } from '../entities/question.entity';
import { AnswerRepository } from '../repositories/answerRepository';
import { LabelRepository } from '../repositories/labelRepository';
import { QuestionRepository } from '../repositories/questionRepository';

@Injectable()
export class QuestionService extends BaseService<
  QuestionEntity,
  QuestionReqDto,
  QuestionResDto
> {
  private readonly logger = new Logger(QuestionService.name);

  constructor(
    private readonly questionRepository: QuestionRepository,
    private readonly lableRepository: LabelRepository,
    private readonly answerRepository: AnswerRepository,
  ) {
    super(questionRepository);
  }

  async findAll(): Promise<QuestionResDto[]> {
    try {
      this.logger.log('Fetching all questions');
      return plainToInstance(
        QuestionResDto,
        await this.questionRepository.find({
          relations: ['answers', 'labels'],
        }),
      );
    } catch (error) {
      throw new HttpException(error.messge, HttpStatus.BAD_REQUEST);
    }
  }
  async questionFilter(
    filterDto: QuestionFillterReqDto,
  ): Promise<QuestionResDto[]> {
    const { labels, type, time, txtSearch } = filterDto;

    const queryBuilder = this.questionRepository.createQueryBuilder('question');

    if (labels && labels.length > 0) {
      queryBuilder
        .leftJoinAndSelect('question.labels', 'label')
        .andWhere('label.id IN (:...labelIds)', { labelIds: labels });
    }

    if (type) {
      queryBuilder.andWhere('question.type = :type', { type });
    }

    if (time) {
      switch (time) {
        case TimePeriod.Today:
          this.questionFilterToday(queryBuilder);
          break;

        case TimePeriod.Yesterday:
          this.questionFilterYesterday(queryBuilder);
          break;

        case TimePeriod.LastWeek:
          this.questionFilterLastWeek(queryBuilder);
          break;

        case TimePeriod.LastMonth:
          this.questionFilterLastMonth(queryBuilder);
          break;

        case TimePeriod.LastYear:
          this.questionFilterLastYear(queryBuilder);
          break;

        case TimePeriod.AllTime:
          break;
        default:
          break;
      }
    }

    if (txtSearch) {
      queryBuilder.andWhere('question.questionText LIKE :txtSearch', {
        txtSearch: `%${txtSearch}%`,
      });
    }

    const questions = await queryBuilder.getMany();
    return plainToInstance(QuestionResDto, questions);
  }

  questionFilterToday(queryBuilder: any) {
    const today = new Date();
    const startOfDay = new Date(today.setHours(0, 0, 0, 0));
    const endOfDay = new Date(today.setHours(23, 59, 59, 999));
    queryBuilder.andWhere(
      'question.createdAt BETWEEN :startOfDay AND :endOfDay',
      {
        startOfDay,
        endOfDay,
      },
    );
  }

  questionFilterYesterday(queryBuilder: any) {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const startOfYesterday = new Date(yesterday.setHours(0, 0, 0, 0));
    const endOfYesterday = new Date(yesterday.setHours(23, 59, 59, 999));
    queryBuilder.andWhere(
      'question.createdAt BETWEEN :startOfYesterday AND :endOfYesterday',
      {
        startOfYesterday,
        endOfYesterday,
      },
    );
  }

  questionFilterLastWeek(queryBuilder: any) {
    const lastWeek = new Date();
    lastWeek.setDate(lastWeek.getDate() - 7);
    const startOfLastWeek = new Date(lastWeek.setHours(0, 0, 0, 0));
    const endOfLastWeek = new Date(lastWeek.setHours(23, 59, 59, 999));
    queryBuilder.andWhere(
      'question.createdAt BETWEEN :startOfLastWeek AND :endOfLastWeek',
      {
        startOfLastWeek,
        endOfLastWeek,
      },
    );
  }
  questionFilterLastMonth(queryBuilder: any) {
    const lastMonth = new Date();
    lastMonth.setMonth(lastMonth.getMonth() - 1);
    const startOfLastMonth = new Date(lastMonth.setDate(1));
    const endOfLastMonth = new Date(
      lastMonth.setMonth(lastMonth.getMonth() + 1, 0),
    );
    queryBuilder.andWhere(
      'question.createdAt BETWEEN :startOfLastMonth AND :endOfLastMonth',
      {
        startOfLastMonth,
        endOfLastMonth,
      },
    );
  }
  questionFilterLastYear(queryBuilder: any) {
    const lastYear = new Date();
    lastYear.setFullYear(lastYear.getFullYear() - 1);
    const startOfLastYear = new Date(lastYear.setMonth(0, 1));
    const endOfLastYear = new Date(lastYear.setMonth(11, 31));
    queryBuilder.andWhere(
      'question.createdAt BETWEEN :startOfLastYear AND :endOfLastYear',
      {
        startOfLastYear,
        endOfLastYear,
      },
    );
  }
  async remove(id: string) {
    return this.questionRepository.softDelete(id);
  }

  @Transactional()
  async updateQuestion(id: string, reqDto: QuestionReqDto) {
    const answers: AnswerReqDto[] = reqDto.answers;
    const answersEntity: AnswerEntity[] = plainToInstance(
      AnswerEntity,
      answers,
    );
    await this.answerRepository.save(answersEntity);
    const labelEntities = await this.lableRepository
      .createQueryBuilder('label')
      .andWhere('label.id IN (:...labelIds)', { labelIds: reqDto.labels })
      .getMany();

    delete reqDto.answers;
    delete reqDto.labels;
    const updatedQuestion = await this.questionRepository.findOneBy({
      id,
    });

    if (!updatedQuestion) {
      throw new HttpException(
        `Question with ID ${id} not found.`,
        HttpStatus.BAD_REQUEST,
      );
    }
    const questionValue = this.mapDataUpdate(
      updatedQuestion,
      reqDto,
      labelEntities,
      answersEntity,
    );
    const result = await this.questionRepository.save(questionValue);
    return result;
  }

  mapDataUpdate(
    updatedQuestion: QuestionEntity,
    reqDto: QuestionReqDto,
    labelEntities: LabelEntity[],
    answerEntity: AnswerEntity[],
  ) {
    updatedQuestion.labels = labelEntities;
    updatedQuestion.type = reqDto.type;
    updatedQuestion.questionText = reqDto.questionText;
    updatedQuestion.fileUrl = reqDto.fileUrl;
    updatedQuestion.isPositionReversal = reqDto.isPositionReversal;
    updatedQuestion.difficulty = reqDto.difficulty;
    updatedQuestion.isAnswerExplanation = reqDto.isAnswerExplanation;
    updatedQuestion.answerExplanation = reqDto.answerExplanation;
    updatedQuestion.answers = answerEntity;
    return updatedQuestion;
  }
  @Transactional()
  async importQuestions(file: Express.Multer.File) {
    const filePath = file.path;
    const workbook = XLSX.readFile(filePath);
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const data = XLSX.utils.sheet_to_json(sheet);

    // Iterate over data using for...of to handle async correctly
    for (const [index, qs] of data.entries()) {
      if (index >= 1) {
        // Create question
        const question = this.questionRepository.create({
          type: qs['Loại câu hỏi'],
          questionText: qs['Câu hỏi'],
          difficulty: qs['Độ khó'],
          answerExplanation: qs['Giải thích'],
          isReverseChoice: qs['Đảo lựa chọn'],
          createdBy: '',
          updatedBy: '',
        });

        // Create answers
        const prefix: string = 'Lựa chọn';
        const keysStartingWithPrefix = Object.keys(qs).filter((key) =>
          key.startsWith(prefix),
        );
        const values = keysStartingWithPrefix.map((key) => qs[key]);

        // Create answer entities and mark the correct answer
        const answers: AnswerEntity[] = await Promise.all(
          values.map((value, index) => {
            const correctAnswer = values[0].split(',');

            return (
              index >= 1 &&
              this.answerRepository.create({
                textAnswer: value,
                isCorrect: correctAnswer.includes(index.toString())
                  ? true
                  : false,
                createdBy: '',
                updatedBy: '',
              })
            );
          }),
        );

        // Save the question and associate answers
        question.answers = answers;
        await this.questionRepository.save(question);
      }
    }

    return true;
  }

  @Transactional()
  async createQuestions(reqDto: QuestionReqDto) {
    this.logger.log('Creating a new question');
    const {
      type,
      questionText,
      fileUrl,
      isPositionReversal,
      difficulty,
      isAnswerExplanation,
      answerExplanation,
      answers,
      labels,
    } = reqDto;

    const answersInput: AnswerEntity[] = [];
    for (const answer of answers) {
      const answerEntity = this.answerRepository.create({
        ...answer,
        createdBy: '',
        updatedBy: '',
      });
      const savedAnswer = await this.answerRepository.save(answerEntity);
      answersInput.push(savedAnswer);
    }
    const lableSet = await this.lableRepository.findBy({
      id: In(labels),
    });
    const questionEntity = this.questionRepository.create({
      type,
      questionText,
      fileUrl,
      isPositionReversal,
      difficulty,
      isAnswerExplanation,
      answerExplanation,
      createdBy: '',
      updatedBy: '',
      answers: answersInput,
      labels: lableSet,
    });
    const result = await this.questionRepository.save(questionEntity);
    return result;
  }
}
