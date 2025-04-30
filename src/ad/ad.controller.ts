import { Controller, Get, Post, Body, Param, Delete, ParseIntPipe, UseGuards, UseInterceptors, UploadedFile } from '@nestjs/common';
import { AdService } from './ad.service';
import { ApiOperation, ApiResponse, ApiCreatedResponse } from '@nestjs/swagger';
import { AdResponseDto, CreateAdDto } from './dto';
import { StoredFile } from '../storage/types/file';
import { plainToInstance } from 'class-transformer';
import { DynamicFileInterceptor } from '../storage/interceptor/file.interceptor';
import { imageFileFilter } from '../storage/utils';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import { Roles } from '../auth/decorator';
import { Role } from '../database/entities';
import { OpaqueAuthGuard, RolesGuard } from '../auth/guard';
import { ApiMultipart } from 'src/swagger';
@Controller('ad')
export class AdController {

  constructor(private adsService: AdService) { }

  @Post()
  @ApiOperation({ summary: 'Create a new ad' })
  @ApiCreatedResponse({ description: 'The ad has been successfully created.' })
  @ApiResponse({
    status: 415,
    description: 'Unsupported media type',
  })
  @ApiMultipart(CreateAdDto,'adImage')
  @Throttle({
    default: { ttl: 1000, limit: 1 },
  })

  @UseInterceptors(
    DynamicFileInterceptor('adImage', 'uploads/ads', {
      fileFilter: imageFileFilter(),
      limits: {
        fileSize: 1024 * 1024 * 2,
      },
    }),
  )
  @Roles(Role.ADMIN)
  @UseGuards(OpaqueAuthGuard, RolesGuard)
  async create(@Body() createAdDto: CreateAdDto, @UploadedFile() image: StoredFile) {
    return await this.adsService.createAd(createAdDto, image);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get an ad by id' })
  @ApiResponse({ status: 200, description: 'Return the ad', type: AdResponseDto })
  async findOne(@Param('id', ParseIntPipe) id: number): Promise<AdResponseDto> {
    const ad = await this.adsService.findAdById(id);
    return plainToInstance(AdResponseDto, ad);
  }

  @Get()
  @ApiOperation({ summary: 'List all ads' })
  @ApiResponse({ status: 200, description: 'Return all ads', type: AdResponseDto })
  async findAll(): Promise<AdResponseDto[]> {
    return await this.adsService.listAds();

  }
  @Delete(':id')
  @ApiOperation({ summary: 'Delete an ad' })
  @Roles(Role.ADMIN)
  @UseGuards(OpaqueAuthGuard, RolesGuard, ThrottlerGuard)
  @ApiResponse({ status: 200, description: 'Ad deleted successfully' })
  async remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.adsService.deleteAd(id);
  }
}
