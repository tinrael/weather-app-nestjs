import { Request } from 'express';
import { Payload } from '../auth.service';

export interface AuthRequest extends Request {
  user: Payload;
}
