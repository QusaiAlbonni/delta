import {
  Injectable,
  InternalServerErrorException,
  BadRequestException,
} from '@nestjs/common';
import { LegalDoc, User } from '../../database/entities';
import { StoredFile } from '../../storage/types/file';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
@Injectable()
export class LegalDocsService {
  constructor(
    @InjectRepository(LegalDoc) private docRepository: Repository<LegalDoc>,
  ) {}
  async addUserLegalRecord(user: User, files?: StoredFile[]) {
    if (!files || !files.length) throw new BadRequestException();
    try {
      await this.docRepository.delete({ userId: user.id });

      const docs: Partial<LegalDoc>[] = [];

      for (const file of files) {
        const doc: Partial<LegalDoc> = { user, image: file.storageKey };
        docs.push(doc);
      }

      await this.docRepository.insert(docs);
    } catch {
      throw new InternalServerErrorException('Error adding user record');
    }
  }
}
