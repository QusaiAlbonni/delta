import { Express } from 'express';
export interface StoredFile extends Express.Multer.File {
  storageKey?: string;
}
