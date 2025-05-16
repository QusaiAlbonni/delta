import {
  ValidatorConstraint,
  ValidatorConstraintInterface,
  ValidationArguments
} from 'class-validator';
import { ytUrlRegex } from '../utils';

@ValidatorConstraint({ async: false })
export class IsYouTubeUrlConstraint implements ValidatorConstraintInterface {
  validate(value: string, _args: ValidationArguments): boolean {
    if (typeof value !== 'string') return false;

    const regex = ytUrlRegex;
    return regex.test(value);
  }

  defaultMessage(_args: ValidationArguments): string {
    return 'Invalid YouTube video URL';
  }
}
