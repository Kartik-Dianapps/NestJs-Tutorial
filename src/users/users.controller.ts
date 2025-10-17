import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  ParseIntPipe,
  ValidationPipe,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/user-create.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { User } from './interfaces/User.interface';

@Controller('users')
export class UsersController {
  constructor(private readonly userService: UsersService) {}

  @Get() // GET /users
  findAll(@Query('role') role?: string): Promise<User[]> {
    return this.userService.findAll(role);
  }

  @Get(':id') // GET /users/:id
  findOne(@Param('id', ParseIntPipe) myId: number): Promise<User> {
    return this.userService.findOne(myId);
  }

  @Post() // POST /users
  createUser(@Body(ValidationPipe) user: CreateUserDto): Promise<User> {
    return this.userService.create(user);
  }

  @Patch(':id') // PATCH /users/:id
  updateUser(
    @Param('id', ParseIntPipe) myId: number,
    @Body(ValidationPipe) updatedUser: UpdateUserDto,
  ): Promise<User> {
    return this.userService.update(myId, updatedUser);
  }

  @Delete(':id') // DELETE /users/:id
  deleteUser(@Param('id', ParseIntPipe) myId: number): Promise<User> {
    return this.userService.delete(myId);
  }
}
