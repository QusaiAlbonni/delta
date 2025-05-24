import { Roles } from '@/auth/decorator';
import { OpaqueAuthGuard, RolesGuard } from '@/auth/guard';
import { Role } from '@/database/entities';
import { Controller, Get, UseGuards } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import { ReportService } from './report.service';

@Controller('reports')
export class ReportController {
  constructor(private readonly reportService: ReportService){}

  @UseGuards(ThrottlerGuard, OpaqueAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Get('summary')
  getSummary(){
    return this.reportService.getSummary();
  }
}
