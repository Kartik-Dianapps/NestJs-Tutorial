import { Inject, Injectable, Logger } from '@nestjs/common';
import { Pool, QueryResultRow } from 'pg';

@Injectable()
export class DatabaseService {
  private readonly logger = new Logger(DatabaseService.name);

  constructor(@Inject('DATABASE_POOL') private pool: Pool) {}

  async executeQuery<T extends QueryResultRow = any>(
    queryText: string,
    values: any[] = [],
  ): Promise<T[]> {
    this.logger.debug(
      `Executing query: ${queryText} (${JSON.stringify(values)})`,
    );
    try {
      const result = await this.pool.query<T>(queryText, values);
      this.logger.debug(`Executed query, result size ${result.rows.length}`);
      return result.rows;
    } catch (error) {
      this.logger.error(`Database query failed: ${error.message}`);
      throw error;
    }
  }
}
