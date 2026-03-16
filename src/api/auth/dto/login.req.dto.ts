import { PasswordField, StringField } from '@/decorators/field.decorators';

export class LoginReqDto {
  @StringField()
  identifier!: string;

  @PasswordField()
  password!: string;
}
