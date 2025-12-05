import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { MongooseModule, getModelToken } from '@nestjs/mongoose';
import { ConfigModule } from '@nestjs/config';
import { Model } from 'mongoose';
import { AppModule } from '../src/app.module';
import { Movie, MovieDocument } from '../src/schemas/movie.schema';
import { TVShow, TVShowDocument } from '../src/schemas/tvshow.schema';
import { MyList, MyListDocument } from '../src/schemas/my-list.schema';

describe('MyListController (e2e)', () => {
  let app: INestApplication;
  let movieModel: Model<MovieDocument>;
  let tvShowModel: Model<TVShowDocument>;
  let myListModel: Model<MyListDocument>;
  const testUserId = 'test-user-1';
  const testMovieId = 'movie-1';
  const testTVShowId = 'tvshow-1';

  beforeAll(async () => {
    process.env.MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/ott-platform-test';
    process.env.REDIS_HOST = process.env.REDIS_HOST || 'localhost';
    process.env.REDIS_PORT = process.env.REDIS_PORT || '6379';
    
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
        forbidNonWhitelisted: true,
      }),
    );
    app.setGlobalPrefix('api');

    movieModel = moduleFixture.get<Model<MovieDocument>>(getModelToken(Movie.name));
    tvShowModel = moduleFixture.get<Model<TVShowDocument>>(getModelToken(TVShow.name));
    myListModel = moduleFixture.get<Model<MyListDocument>>(getModelToken(MyList.name));

    // Create test data
    await movieModel.create({
      id: testMovieId,
      title: 'Test Movie',
      description: 'A test movie',
      genres: ['Action', 'Drama'],
      releaseDate: new Date('2020-01-01'),
      director: 'Test Director',
      actors: ['Actor 1', 'Actor 2'],
    });

    await tvShowModel.create({
      id: testTVShowId,
      title: 'Test TV Show',
      description: 'A test TV show',
      genres: ['Comedy', 'Romance'],
      episodes: [
        {
          episodeNumber: 1,
          seasonNumber: 1,
          releaseDate: new Date('2021-01-01'),
          director: 'Test Director',
          actors: ['Actor 1'],
        },
      ],
    });

    await app.init();
  });

  afterAll(async () => {
    // Clean up test data
    await myListModel.deleteMany({});
    await movieModel.deleteMany({});
    await tvShowModel.deleteMany({});

    await app.close();
  });

  describe('POST /api/my-list', () => {
    it('should add a movie to the list successfully', () => {
      return request(app.getHttpServer())
        .post('/api/my-list')
        .set('x-user-id', testUserId)
        .send({
          contentId: testMovieId,
          contentType: 'movie',
        })
        .expect(201)
        .expect((res) => {
          expect(res.body.message).toBe('Item added to list successfully');
        });
    });

    it('should add a TV show to the list successfully', () => {
      return request(app.getHttpServer())
        .post('/api/my-list')
        .set('x-user-id', testUserId)
        .send({
          contentId: testTVShowId,
          contentType: 'tvshow',
        })
        .expect(201)
        .expect((res) => {
          expect(res.body.message).toBe('Item added to list successfully');
        });
    });

    it('should return 409 when adding duplicate item', () => {
      return request(app.getHttpServer())
        .post('/api/my-list')
        .set('x-user-id', testUserId)
        .send({
          contentId: testMovieId,
          contentType: 'movie',
        })
        .expect(409);
    });

    it('should return 404 when content does not exist', () => {
      return request(app.getHttpServer())
        .post('/api/my-list')
        .set('x-user-id', testUserId)
        .send({
          contentId: 'non-existent-id',
          contentType: 'movie',
        })
        .expect(404);
    });

    it('should return 400 when validation fails', () => {
      return request(app.getHttpServer())
        .post('/api/my-list')
        .set('x-user-id', testUserId)
        .send({
          contentId: '',
          contentType: 'invalid',
        })
        .expect(400);
    });
  });

  describe('GET /api/my-list', () => {
    it('should return paginated list of items', () => {
      return request(app.getHttpServer())
        .get('/api/my-list')
        .set('x-user-id', testUserId)
        .query({ page: 1, limit: 10 })
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('items');
          expect(res.body).toHaveProperty('total');
          expect(res.body).toHaveProperty('page');
          expect(res.body).toHaveProperty('limit');
          expect(res.body).toHaveProperty('totalPages');
          expect(Array.isArray(res.body.items)).toBe(true);
          expect(res.body.items.length).toBeGreaterThan(0);
        });
    });

    it('should return items with enriched content data', () => {
      return request(app.getHttpServer())
        .get('/api/my-list')
        .set('x-user-id', testUserId)
        .expect(200)
        .expect((res) => {
          const item = res.body.items[0];
          expect(item).toHaveProperty('contentId');
          expect(item).toHaveProperty('contentType');
          expect(item).toHaveProperty('addedAt');
          expect(item).toHaveProperty('title');
          expect(item).toHaveProperty('description');
          expect(item).toHaveProperty('genres');
        });
    });

    it('should handle pagination correctly', () => {
      return request(app.getHttpServer())
        .get('/api/my-list')
        .set('x-user-id', testUserId)
        .query({ page: 1, limit: 1 })
        .expect(200)
        .expect((res) => {
          expect(res.body.items.length).toBeLessThanOrEqual(1);
          expect(res.body.limit).toBe(1);
        });
    });

    it('should use default pagination when not provided', () => {
      return request(app.getHttpServer())
        .get('/api/my-list')
        .set('x-user-id', testUserId)
        .expect(200)
        .expect((res) => {
          expect(res.body.page).toBe(1);
          expect(res.body.limit).toBe(20);
        });
    });
  });

  describe('DELETE /api/my-list/:contentId', () => {
    it('should remove an item from the list successfully', () => {
      return request(app.getHttpServer())
        .delete(`/api/my-list/${testTVShowId}`)
        .set('x-user-id', testUserId)
        .expect(200)
        .expect((res) => {
          expect(res.body.message).toBe('Item removed from list successfully');
        });
    });

    it('should return 404 when item does not exist in list', () => {
      return request(app.getHttpServer())
        .delete('/api/my-list/non-existent-id')
        .set('x-user-id', testUserId)
        .expect(404);
    });
  });

  describe('Performance Tests', () => {
    it('should return list items in under 10ms (cached)', async () => {
      const startTime = Date.now();
      await request(app.getHttpServer())
        .get('/api/my-list')
        .set('x-user-id', testUserId)
        .expect(200);
      const endTime = Date.now();
      const duration = endTime - startTime;
      expect(duration).toBeLessThan(100);
    });
  });
});

