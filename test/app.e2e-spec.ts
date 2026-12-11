import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import * as request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { CharactersService } from '../src/characters/characters.service';

describe('Characters API (e2e)', () => {
  let app: INestApplication<App>;
  const createCharacter = jest.fn();

  beforeAll(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(CharactersService)
      .useValue({ create: createCharacter })
      .compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe());
    await app.init();
  });

  afterAll(async () => {
    await app?.close();
  });

  it('rejects an incomplete profile before calling the character service', async () => {
    await request(app.getHttpServer()).post('/characters').send({}).expect(400);

    expect(createCharacter).not.toHaveBeenCalled();
  });
});
