import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { CreateUserDto } from './dto/user-create.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { User } from './interfaces/User.interface';

@Injectable()
export class UsersService {
  constructor(private readonly databaseService: DatabaseService) {}

  async findAll(role?: string): Promise<User[]> {
    let query = 'SELECT * FROM users';
    const params: string[] = [];

    if (role) {
      query += ' WHERE role = $1';
      params.push(role);
    }

    const users = await this.databaseService.executeQuery<User>(query, params);

    if (users.length === 0) {
      throw new NotFoundException(
        role
          ? 'Users with this provided role do not exist.'
          : 'No users found.',
      );
    }

    return users;
  }

  async findOne(id: number): Promise<User> {
    const users = await this.databaseService.executeQuery<User>(
      'SELECT * FROM users WHERE id = $1',
      [id],
    );

    if (!users[0]) {
      throw new NotFoundException('User not found...');
    }

    return users[0];
  }

  async create(user: CreateUserDto): Promise<User> {
    const result = await this.databaseService.executeQuery<{ max: number }>(
      'SELECT MAX(id) as max FROM users',
      [],
    );

    const nextId = result[0].max ? result[0].max + 1 : 1;

    try {
      const newUser = await this.databaseService.executeQuery<User>(
        'INSERT INTO users(id, name, email, role) VALUES($1, $2, $3, $4) RETURNING *',
        [nextId, user.name, user.email, user.role],
      );

      return newUser[0];
    } catch (error) {
      // 23505 = unique_violation in PostgreSQL
      if (error.code === '23505') {
        if (error.detail.includes('email')) {
          throw new ConflictException(
            'Email already exists. Please use a different one.',
          );
        }
      }
      throw error;
    }
  }
  async update(id: number, updatedUser: UpdateUserDto): Promise<User> {
    const existingUser = await this.findOne(id); // throws if not found

    const user = await this.databaseService.executeQuery<User>(
      `UPDATE users
       SET name = $1, email = $2, role = $3
       WHERE id = $4
       RETURNING *`,
      [
        updatedUser.name ?? existingUser.name,
        updatedUser.email ?? existingUser.email,
        updatedUser.role ?? existingUser.role,
        id,
      ],
    );

    return user[0];
  }

  async delete(id: number): Promise<User> {
    const existingUser = await this.findOne(id); // throws if not found

    await this.databaseService.executeQuery('DELETE FROM users WHERE id = $1', [
      id,
    ]);

    return existingUser;
  }
}
