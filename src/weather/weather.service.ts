import { Injectable } from '@nestjs/common';
import axios from 'axios';

@Injectable()
export class WeatherService {
  async getForecast(query: string) {
    const response = await axios.get(
      `https://api.openweathermap.org/data/2.5/forecast?q=${query}&appid=${process.env.API_KEY}&units=metric`,
    );
    return response.data;
  }

  async getFind(query: string) {
    const response = await axios.get(
      `https://api.openweathermap.org/data/2.5/find?q=${query}&appid=${process.env.API_KEY}&units=metric`,
    );
    return response.data;
  }
}
