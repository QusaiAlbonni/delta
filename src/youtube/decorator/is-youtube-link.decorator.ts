import { registerDecorator, ValidationOptions } from "class-validator";
import { IsYouTubeUrlConstraint } from "../validator/is-youtube-link.validator";

export function IsYouTubeUrl(validationOptions?: ValidationOptions) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName,
      options: validationOptions,
      constraints: [],
      validator: IsYouTubeUrlConstraint,
    });
  };
}
