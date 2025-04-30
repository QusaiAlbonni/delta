import {
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import { ActiveGuard, OpaqueAuthGuard, RolesGuard } from '../../auth/guard';
import { Role, User } from '../../database/entities';
import { Roles } from '../../auth/decorator';
import { GetUser } from '../../common/decorator';
import { StoredFile } from '../../storage/types/file';
import { DynamicFileInterceptor } from '../../storage/interceptor/file.interceptor';
import { imageFileFilter } from '../../storage/utils';
import { LegalDocsService } from './legal-docs.service';
import { ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ApiMultipart } from '../../swagger';

@Controller('users/me/docs')
export class LegalDocsController {
  constructor(private docService: LegalDocsService) {}

  @ApiOperation({ summary: 'Add Legal Files for Seller', description: 'Requires Seller Auth' })
  @ApiResponse({
    status: 204,
    description: 'Added succesfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Files must be at least 1 element long',
  })
  @Throttle({ default: { ttl: 100, limit: 1 } })
  @UseGuards(OpaqueAuthGuard, ActiveGuard, ThrottlerGuard, RolesGuard)
  @Roles(Role.TEACHER)
  @UseInterceptors(
    DynamicFileInterceptor(
      'docs',
      'uploads/docs',
      {
        fileFilter: imageFileFilter(),
        limits: {
          fileSize: 1024 * 1024 * 2,
          files: 4,
        },
      },
      true,
      4,
    ),
  )
  @ApiMultipart(undefined, 'docs', true)
  @HttpCode(HttpStatus.NO_CONTENT)
  @Post('/bulk')
  async addBulk(@UploadedFiles() files: StoredFile[], @GetUser() user: User) {
    await this.docService.addUserLegalRecord(user, files);
  }
}
