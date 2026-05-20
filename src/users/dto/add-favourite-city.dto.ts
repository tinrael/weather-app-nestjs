import { IsString } from 'class-validator';

export class AddFavouriteCityDto {
  @IsString()
  city: string;
}
