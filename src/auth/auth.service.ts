import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcrypt';
import { StringValue } from 'ms';
import { RefreshTokensService } from 'src/refresh-tokens/refresh-tokens.service';

export type Payload = { sub: number; email: string };

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private refreshTokensService: RefreshTokensService,
  ) {}

  async signIn(
    email: string,
    password: string,
  ): Promise<{ accessToken: string; refreshToken: string }> {
    const user = await this.usersService.findOneByEmail(email);
    if (!user) {
      throw new BadRequestException('There is no such user.');
    }
    const passwordsMatch = await bcrypt.compare(password, user.passwordHash);
    if (!passwordsMatch) {
      throw new UnauthorizedException('Wrong password.');
    }
    return this.issueTokens(user.id, user.email);
  }

  async signUp(
    firstName: string,
    lastName: string,
    email: string,
    password: string,
  ): Promise<{ accessToken: string; refreshToken: string }> {
    let user = await this.usersService.findOneByEmail(email);
    if (user) {
      throw new BadRequestException('This email is already in use.');
    }
    user = await this.usersService.create(firstName, lastName, email, password);
    return this.issueTokens(user.id, user.email);
  }

  async signOut(refreshToken: string) {
    const decodedPayload = await this.jwtService.decode(refreshToken);
    await this.refreshTokensService.remove(decodedPayload.sub);
  }

  async refresh(
    refreshToken: string,
  ): Promise<{ accessToken: string; refreshToken: string }> {
    const decodedPayload = await this.verifyRefreshTokenAsync(refreshToken);
    const refreshTokenRow = await this.refreshTokensService.findOneByUserId(
      decodedPayload.sub,
      refreshToken,
    );
    if (!refreshTokenRow) {
      throw new UnauthorizedException();
    }
    const user = await this.usersService.findOneById(decodedPayload.userId);
    if (!user) {
      throw new UnauthorizedException();
    }
    return this.issueTokens(user.id, user.email);
  }

  private async verifyRefreshTokenAsync(refreshToken: string): Promise<any> {
    try {
      const decodedPayload = await this.jwtService.verifyAsync(refreshToken, {
        secret: process.env.JWT_REFRESH_SECRET,
      });
      return decodedPayload;
    } catch {
      throw new UnauthorizedException();
    }
  }

  private async issueTokens(
    userId: number,
    email: string,
  ): Promise<{ accessToken: string; refreshToken: string }> {
    const payload: Payload = { sub: userId, email };
    const accessToken = await this.jwtService.signAsync(payload, {
      secret: process.env.JWT_ACCESS_SECRET,
      expiresIn: process.env.JWT_ACCESS_EXPIRES as StringValue,
    });
    const refreshToken = await this.jwtService.signAsync(payload, {
      secret: process.env.JWT_REFRESH_SECRET,
      expiresIn: process.env.JWT_REFRESH_EXPIRES as StringValue,
    });
    await this.refreshTokensService.upsert(userId, refreshToken);
    return { accessToken, refreshToken };
  }
}
