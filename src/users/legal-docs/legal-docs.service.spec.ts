import { Test, TestingModule } from '@nestjs/testing';
import { LegalDocsService } from './legal-docs.service';

describe('LegalDocsService', () => {
  let service: LegalDocsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [LegalDocsService],
    }).compile();

    service = module.get<LegalDocsService>(LegalDocsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
