import { Test, TestingModule } from '@nestjs/testing';
import { CharactersService } from './characters.service';
import { CreateCharacterDto } from './dto/create-character.dto';

const compactQuery = { get: jest.fn() };
const document = { get: jest.fn() };
const collection = {
  add: jest.fn(),
  doc: jest.fn(() => document),
  get: jest.fn(),
  select: jest.fn(() => compactQuery),
};

jest.mock('firebase-admin', () => ({
  firestore: () => ({ collection: () => collection }),
}));

describe('CharactersService', () => {
  let service: CharactersService;

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [CharactersService],
    }).compile();

    service = module.get<CharactersService>(CharactersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('returns the generated ID and omits the submitted ID from the stored profile', async () => {
    const profile = Object.assign(new CreateCharacterDto(), {
      id: 'submitted-id',
      name: 'Rowan',
      maxHealth: 5,
      maxWillpower: 4,
      maxIntegrity: 7,
    });
    collection.add.mockResolvedValue({ id: 'generated-id' });

    const created = await service.create(profile);

    expect(created.id).toBe('generated-id');
    expect(collection.add).toHaveBeenCalledWith({
      name: 'Rowan',
      maxHealth: 5,
      maxWillpower: 4,
      maxIntegrity: 7,
      health: ['healthy', 'healthy', 'healthy', 'healthy', 'healthy'],
      willpower: 4,
      integrity: 7,
      beats: 0,
      experience: 0,
      armor: { melee: 0, ranged: 0 },
    });
  });

  it('returns matching document IDs in lookup and both roster views when legacy data contains an ID', async () => {
    const compactFields = { name: 'Rowan', playerName: 'Morgan' };
    const fullFields = { ...compactFields, age: 28 };
    const snapshot = {
      id: 'generated-id',
      exists: true,
      data: () => ({ ...fullFields, id: 'legacy-id' }),
    };
    collection.get.mockResolvedValue({ empty: false, docs: [snapshot] });
    compactQuery.get.mockResolvedValue({
      empty: false,
      docs: [{ ...snapshot, data: () => compactFields }],
    });
    document.get.mockResolvedValue(snapshot);

    const compactRoster = await service.findAll({ compact: true });

    expect(collection.select).toHaveBeenCalledWith(
      'name',
      'playerName',
      'imageUrl',
    );
    expect(compactRoster).toEqual([{ ...compactFields, id: 'generated-id' }]);
    expect(await service.findAll()).toEqual([
      { ...fullFields, id: 'generated-id' },
    ]);
    expect(await service.findOne(compactRoster[0].id)).toEqual({
      ...fullFields,
      id: 'generated-id',
    });
    expect(collection.doc).toHaveBeenCalledWith('generated-id');
  });
});
