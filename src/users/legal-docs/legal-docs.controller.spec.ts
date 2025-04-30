import { Test, TestingModule } from '@nestjs/testing';
import { LegalDocsController } from './legal-docs.controller';

describe('LegalDocsController', () => {
  let controller: LegalDocsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [LegalDocsController],
    }).compile();

    controller = module.get<LegalDocsController>(LegalDocsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
