import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { MyListService } from './my-list.service';
import { CacheService } from './cache.service';
import { MyList, MyListDocument } from '../schemas/my-list.schema';
import { Movie, MovieDocument } from '../schemas/movie.schema';
import { TVShow, TVShowDocument } from '../schemas/tvshow.schema';
import { ConflictException, NotFoundException } from '@nestjs/common';

describe('MyListService', () => {
  let service: MyListService;
  let myListModel: Model<MyListDocument>;
  let movieModel: Model<MovieDocument>;
  let tvShowModel: Model<TVShowDocument>;
  let cacheService: CacheService;

  const mockMyListModel = {
    findOne: jest.fn(),
    create: jest.fn(),
    deleteOne: jest.fn(),
    find: jest.fn(),
    countDocuments: jest.fn(),
  };

  const mockMovieModel = {
    findOne: jest.fn(),
    find: jest.fn(),
  };

  const mockTVShowModel = {
    findOne: jest.fn(),
    find: jest.fn(),
  };

  const mockCacheService = {
    get: jest.fn(),
    set: jest.fn(),
    del: jest.fn(),
    invalidateUserList: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MyListService,
        {
          provide: getModelToken(MyList.name),
          useValue: mockMyListModel,
        },
        {
          provide: getModelToken(Movie.name),
          useValue: mockMovieModel,
        },
        {
          provide: getModelToken(TVShow.name),
          useValue: mockTVShowModel,
        },
        {
          provide: CacheService,
          useValue: mockCacheService,
        },
      ],
    }).compile();

    service = module.get<MyListService>(MyListService);
    myListModel = module.get<Model<MyListDocument>>(getModelToken(MyList.name));
    movieModel = module.get<Model<MovieDocument>>(getModelToken(Movie.name));
    tvShowModel = module.get<Model<TVShowDocument>>(getModelToken(TVShow.name));
    cacheService = module.get<CacheService>(CacheService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('addToList', () => {
    it('should add a movie to the list successfully', async () => {
      const userId = 'user-1';
      const contentId = 'movie-1';
      const contentType = 'movie';

      mockMyListModel.findOne.mockResolvedValue(null);
      mockMovieModel.findOne.mockResolvedValue({ id: contentId });
      mockMyListModel.create.mockResolvedValue({});

      await service.addToList(userId, contentId, contentType);

      expect(mockMyListModel.findOne).toHaveBeenCalledWith({ userId, contentId });
      expect(mockMovieModel.findOne).toHaveBeenCalledWith({ id: contentId });
      expect(mockMyListModel.create).toHaveBeenCalled();
      expect(mockCacheService.invalidateUserList).toHaveBeenCalledWith(userId);
    });

    it('should throw ConflictException when item already exists', async () => {
      const userId = 'user-1';
      const contentId = 'movie-1';
      const contentType = 'movie';

      mockMyListModel.findOne.mockResolvedValue({ userId, contentId });

      await expect(service.addToList(userId, contentId, contentType)).rejects.toThrow(
        ConflictException,
      );
    });

    it('should throw NotFoundException when content does not exist', async () => {
      const userId = 'user-1';
      const contentId = 'non-existent';
      const contentType = 'movie';

      mockMyListModel.findOne.mockResolvedValue(null);
      mockMovieModel.findOne.mockResolvedValue(null);

      await expect(service.addToList(userId, contentId, contentType)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('removeFromList', () => {
    it('should remove an item from the list successfully', async () => {
      const userId = 'user-1';
      const contentId = 'movie-1';

      mockMyListModel.deleteOne.mockResolvedValue({ deletedCount: 1 });

      await service.removeFromList(userId, contentId);

      expect(mockMyListModel.deleteOne).toHaveBeenCalledWith({ userId, contentId });
      expect(mockCacheService.invalidateUserList).toHaveBeenCalledWith(userId);
    });

    it('should throw NotFoundException when item does not exist', async () => {
      const userId = 'user-1';
      const contentId = 'non-existent';

      mockMyListModel.deleteOne.mockResolvedValue({ deletedCount: 0 });

      await expect(service.removeFromList(userId, contentId)).rejects.toThrow(NotFoundException);
    });
  });

  describe('listItems', () => {
    it('should return cached items when available', async () => {
      const userId = 'user-1';
      const cachedData = {
        items: [],
        total: 0,
        page: 1,
        limit: 20,
        totalPages: 0,
      };

      mockCacheService.get.mockResolvedValue(cachedData);

      const result = await service.listItems(userId, 1, 20);

      expect(result).toEqual(cachedData);
      expect(mockCacheService.get).toHaveBeenCalled();
      expect(mockMyListModel.find).not.toHaveBeenCalled();
    });

    it('should fetch from database when cache is empty', async () => {
      const userId = 'user-1';
      const items = [
        { userId, contentId: 'movie-1', contentType: 'movie', addedAt: new Date() },
      ];
      const movies = [{ id: 'movie-1', title: 'Test Movie', description: 'Test', genres: [] }];

      mockCacheService.get.mockResolvedValue(null);
      mockMyListModel.find.mockReturnValue({
        sort: jest.fn().mockReturnValue({
          skip: jest.fn().mockReturnValue({
            limit: jest.fn().mockReturnValue({
              lean: jest.fn().mockResolvedValue(items),
            }),
          }),
        }),
      });
      mockMyListModel.countDocuments.mockResolvedValue(1);
      mockMovieModel.find.mockReturnValue({
        lean: jest.fn().mockResolvedValue(movies),
      });
      mockTVShowModel.find.mockReturnValue({
        lean: jest.fn().mockResolvedValue([]),
      });

      const result = await service.listItems(userId, 1, 20);

      expect(result.items).toHaveLength(1);
      expect(result.total).toBe(1);
      expect(mockCacheService.set).toHaveBeenCalled();
    });
  });
});

