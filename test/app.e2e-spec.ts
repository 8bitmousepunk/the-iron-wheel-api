import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { deleteApp, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import * as request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { CharactersService } from '../src/characters/characters.service';

describe('Characters API (e2e)', () => {
  let app: INestApplication<App>;
  const firebaseApp = initializeApp({ projectId: 'demo-iron-wheel' });
  const verifyIdToken = jest.spyOn(getAuth(firebaseApp), 'verifyIdToken');
  const createCharacter = jest.fn();
  const findAllCharacters = jest.fn().mockReturnValue([]);
  const authHeader = 'Bearer test-id-token';
  const routes = [
    ['post', '/characters'],
    ['get', '/characters'],
    ['get', '/characters/test-id'],
    ['patch', '/characters/test-id'],
    ['delete', '/characters/test-id'],
  ] as const;

  beforeAll(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(CharactersService)
      .useValue({ create: createCharacter, findAll: findAllCharacters })
      .compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe());
    await app.init();
  });

  afterEach(() => {
    verifyIdToken.mockReset();
    jest.clearAllMocks();
  });

  afterAll(async () => {
    await app?.close();
    verifyIdToken.mockRestore();
    await deleteApp(firebaseApp);
  });

  it.each(routes)('requires a bearer token for %s %s', async (method, path) => {
    await request(app.getHttpServer())[method](path).expect(401);

    expect(verifyIdToken).not.toHaveBeenCalled();
  });

  it.each(routes)('rejects an invalid token for %s %s', async (method, path) => {
    verifyIdToken.mockRejectedValueOnce(new Error('Invalid token'));

    await request(app.getHttpServer())[method](path)
      .set('Authorization', authHeader)
      .expect(401);

    expect(verifyIdToken).toHaveBeenCalledWith('test-id-token', true);
  });

  function acceptToken() {
    verifyIdToken.mockResolvedValueOnce({
      aud: 'demo-iron-wheel',
      auth_time: 1,
      exp: 3601,
      firebase: { identities: {}, sign_in_provider: 'password' },
      iat: 1,
      iss: 'https://securetoken.google.com/demo-iron-wheel',
      sub: 'test-user',
      uid: 'test-user',
    });
  }

  it('serves the character roster with a verified token', async () => {
    acceptToken();

    await request(app.getHttpServer())
      .get('/characters')
      .set('Authorization', authHeader)
      .expect(200, []);

    expect(findAllCharacters).toHaveBeenCalledTimes(1);
  });

  it('rejects an incomplete profile before calling the character service', async () => {
    acceptToken();

    await request(app.getHttpServer())
      .post('/characters')
      .set('Authorization', authHeader)
      .send({})
      .expect(400);

    expect(createCharacter).not.toHaveBeenCalled();
  });
});
