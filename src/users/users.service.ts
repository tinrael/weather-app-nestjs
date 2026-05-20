import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import bcrypt from 'bcrypt';
import { User } from './user.entity';
import { Repository } from 'typeorm';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  async create(
    firstName: string,
    lastName: string,
    email: string,
    password: string,
  ): Promise<User> {
    const passwordHash = await bcrypt.hash(password, 10); // 10?
    const user = this.usersRepository.create({
      firstName,
      lastName,
      email,
      passwordHash,
    });
    return this.usersRepository.save(user);
  }

  async update(id: number, updateUserDto: UpdateUserDto): Promise<User> {
    const user = await this.usersRepository.findOne({ where: { id } });
    if (!user) {
      throw new BadRequestException('User not found.');
    }
    if (updateUserDto.email && updateUserDto.email !== user.email) {
      const isEmailInUse = await this.usersRepository.findOne({
        where: { email: updateUserDto.email },
      });
      if (isEmailInUse) {
        throw new BadRequestException('This email is already in use.');
      }
    }
    Object.assign(user, updateUserDto);
    return this.usersRepository.save(user);
  }

  async updateAvatar(userId: number, avatarBase64: string): Promise<User> {
    const user = await this.usersRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new BadRequestException('User not found.');
    }
    user.avatarBase64 = avatarBase64;
    return this.usersRepository.save(user);
  }

  async findOneByEmail(email: string): Promise<User | null> {
    return this.usersRepository.findOne({ where: { email } });
  }

  async findOneById(id: number): Promise<User | null> {
    return this.usersRepository.findOne({ where: { id } });
  }

  async addFavouriteCity(userId: number, city: string): Promise<User> {
    const user = await this.findOneById(userId);
    if (!user) {
      throw new BadRequestException('User not found.');
    }
    city = city.trim();
    if (!city) {
      throw new BadRequestException('City is empty.');
    }
    const favourites = user.favouriteCities ?? [];
    if (favourites.includes(city)) {
      return user;
    }
    user.favouriteCities = [...favourites, city];
    return this.usersRepository.save(user);
  }

  async removeFavouriteCity(userId: number, city: string) {
    const user = await this.findOneById(userId);
    if (!user) {
      throw new BadRequestException('User not found.');
    }
    city = city.trim();
    const favourites = user.favouriteCities ?? [];
    user.favouriteCities = favourites.filter((c) => c !== city);
    return this.usersRepository.save(user);
  }
}
