import { CursorError, NotFoundError, UniqueConstraintViolationException } from '@mikro-orm/core';
import {
  type ArgumentsHost,
  BadRequestException,
  Catch,
  ConflictException,
  type HttpException,
  NotFoundException,
} from '@nestjs/common';
import { HttpExceptionFilter } from 'nest-problem-details-filter';

type OrmError = NotFoundError | UniqueConstraintViolationException | CursorError;

@Catch(NotFoundError, UniqueConstraintViolationException, CursorError)
export class OrmExceptionFilter extends HttpExceptionFilter {
  override catch(error: OrmError | HttpException, host: ArgumentsHost) {
    return super.catch(toHttpException(error as OrmError), host);
  }
}

function toHttpException(error: OrmError): HttpException {
  if (error instanceof NotFoundError) {
    return new NotFoundException('Resource not found', { cause: error });
  }
  if (error instanceof UniqueConstraintViolationException) {
    return new ConflictException('Resource already exists', { cause: error });
  }
  return new BadRequestException('Invalid cursor', { cause: error });
}
