import { Test, TestingModule } from '@nestjs/testing';
import { FcmMessagingService } from './fcm-messaging.service';

describe('FcmMessagingService', () => {
  let service: FcmMessagingService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [FcmMessagingService],
    }).compile();

    service = module.get<FcmMessagingService>(FcmMessagingService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
