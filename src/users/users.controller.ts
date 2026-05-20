import {
  Controller,
  Get,
  UseGuards,
  Req,
  NotFoundException,
  Put,
  Body,
  Post,
  Delete,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { AuthGuard } from '../auth/auth.guard';
import { UpdateUserDto } from './dto/update-user.dto';
import type { AuthRequest } from '../auth/interface/auth-request.interface';
import { UploadAvatarDto } from './dto/upload-avatar.dto';
import { AddFavouriteCityDto } from './dto/add-favourite-city.dto';

@Controller('users')
export class UsersController {
  constructor(private usersService: UsersService) {}

  @UseGuards(AuthGuard)
  @Get('me')
  async getMe(@Req() request: AuthRequest) {
    const user = await this.usersService.findOneById(request.user.sub);
    if (!user) {
      throw new NotFoundException('User not found.');
    }
    return {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      avatarBase64: user.avatarBase64,
      favouriteCities: user.favouriteCities,
    };
  }

  @UseGuards(AuthGuard)
  @Put('me')
  async updateMe(
    @Req() request: AuthRequest,
    @Body() updateUserDto: UpdateUserDto,
  ) {
    const user = await this.usersService.update(
      request.user.sub,
      updateUserDto,
    );
    return {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      avatarBase64: user.avatarBase64,
      favouriteCities: user.favouriteCities,
    };
  }

  @UseGuards(AuthGuard)
  @Put('me/avatar')
  async uploadAvatar(
    @Req() request: AuthRequest,
    @Body() uploadAvatarDto: UploadAvatarDto,
  ) {
    const user = await this.usersService.updateAvatar(
      request.user.sub,
      uploadAvatarDto.avatarBase64,
    );
    return { avatarBase64: user.avatarBase64 };
  }

  @UseGuards(AuthGuard)
  @Post('me/favourites')
  addFavorite(
    @Req() request: AuthRequest,
    @Body() addFavouriteCityDto: AddFavouriteCityDto,
  ) {
    return this.usersService.addFavouriteCity(
      request.user.sub,
      addFavouriteCityDto.city,
    );
  }

  @UseGuards(AuthGuard)
  @Delete('me/favourites')
  removeFavorite(
    @Req() request: AuthRequest,
    @Body() addFavouriteCityDto: AddFavouriteCityDto,
  ) {
    return this.usersService.removeFavouriteCity(
      request.user.sub,
      addFavouriteCityDto.city,
    );
  }
}
