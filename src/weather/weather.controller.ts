import { Controller, Get, Query } from '@nestjs/common';
import { WeatherService } from './weather.service';

@Controller('weather')
export class WeatherController {
  constructor(private weatherService: WeatherService) {}

  @Get('forecast')
  getForecast(@Query('q') query: string) {
    return this.weatherService.getForecast(query);
  }

  @Get('find')
  getFind(@Query('q') query: string) {
    return this.weatherService.getFind(query);
  }
}
