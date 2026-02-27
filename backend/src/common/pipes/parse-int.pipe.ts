import {
  PipeTransform,
  Injectable,
  BadRequestException,
} from '@nestjs/common';

@Injectable()
export class ParsePositiveIntPipe implements PipeTransform<string, number> {
  transform(value: string): number {
    const parsed = parseInt(value, 10);

    if (isNaN(parsed) || parsed < 1) {
      throw new BadRequestException(
        'Validation failed: expected a positive integer',
      );
    }

    return parsed;
  }
}
