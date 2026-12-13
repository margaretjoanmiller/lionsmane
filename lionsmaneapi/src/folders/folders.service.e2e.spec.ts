import { db } from '../../test/setup.js';
import { FoldersService } from './folders.service.js';

describe('FolderService', () => {
  let folderService: FoldersService;

  beforeEach(async () => {
    folderService = new FoldersService(db);
  });

  it('is defined', () => {
    expect(folderService).toBeDefined();
  });
});
