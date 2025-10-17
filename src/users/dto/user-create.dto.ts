import { IsString, IsEmail, IsNotEmpty, IsIn } from 'class-validator';

export class CreateUserDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsEmail()
  email: string;

  @IsIn(['INTERN', 'ADMIN', 'EMPLOYEE', 'ENGINEER'], {
    message: 'Valid Role is required',
  })
  role: string;
}
