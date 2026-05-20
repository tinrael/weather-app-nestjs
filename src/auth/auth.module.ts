import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { UsersModule } from 'src/users/users.module';
import { JwtModule } from '@nestjs/jwt';
import { RefreshTokensModule } from 'src/refresh-tokens/refresh-tokens.module';

@Module({
  imports: [
    UsersModule,
    JwtModule.register({
      global: true,
    }),
    RefreshTokensModule,
  ],
  controllers: [AuthController],
  providers: [AuthService],
  exports: [AuthService],
})
export class AuthModule {}
