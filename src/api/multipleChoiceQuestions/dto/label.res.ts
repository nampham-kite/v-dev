import { StringField } from '@/decorators/field.decorators';

export class LabelResDto {
  id: number;
  @StringField()
  name: string;
  createdAt: Date;
  updatedAt: Date;
}
