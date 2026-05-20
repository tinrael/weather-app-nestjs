import { Module } from '@nestjs/common';
import { RefreshTokensService } from './refresh-tokens.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RefreshTokenRow } from './refresh-token-row.entity';

@Module({
  imports: [TypeOrmModule.forFeature([RefreshTokenRow])],
  providers: [RefreshTokensService],
  exports: [RefreshTokensService],
})
export class RefreshTokensModule {}
