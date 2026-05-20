import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import bcrypt from 'bcrypt';
import { RefreshTokenRow } from './refresh-token-row.entity';
import { Repository } from 'typeorm';

@Injectable()
export class RefreshTokensService {
  constructor(
    @InjectRepository(RefreshTokenRow)
    private refreshTokenRowsRepository: Repository<RefreshTokenRow>,
  ) {}

  async upsert(userId: number, refreshToken: string): Promise<void> {
    const refreshTokenHash = await bcrypt.hash(refreshToken, 10); // 10?
    await this.refreshTokenRowsRepository.upsert({ userId, refreshTokenHash }, [
      'userId',
    ]);
  }

  async findOneByUserId(
    userId: number,
    refreshToken: string,
  ): Promise<RefreshTokenRow | null> {
    const refreshTokenRow = await this.refreshTokenRowsRepository.findOne({
      where: { userId },
    });
    if (!refreshTokenRow) {
      return null;
    }
    if (await bcrypt.compare(refreshToken, refreshTokenRow.refreshTokenHash)) {
      return refreshTokenRow;
    }
    return null;
  }

  async remove(userId: number): Promise<void> {
    await this.refreshTokenRowsRepository.delete({ userId });
  }
}
