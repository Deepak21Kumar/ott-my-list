import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { MyList, MyListDocument } from '../schemas/my-list.schema';
import { Movie, MovieDocument } from '../schemas/movie.schema';
import { TVShow, TVShowDocument } from '../schemas/tvshow.schema';
import { ContentType } from '../types/content-type.type';
import { CacheService } from './cache.service';
import { ListItemsResponseDto, ListItem } from '../dto/list-items-response.dto';

@Injectable()
export class MyListService {
  constructor(
    @InjectModel(MyList.name) private myListModel: Model<MyListDocument>,
    @InjectModel(Movie.name) private movieModel: Model<MovieDocument>,
    @InjectModel(TVShow.name) private tvShowModel: Model<TVShowDocument>,
    private cacheService: CacheService,
  ) {}

  async addToList(userId: string, contentId: string, contentType: ContentType): Promise<void> {
    const existingItem = await this.myListModel.findOne({ userId, contentId });
    if (existingItem) {
      throw new ConflictException('Item already exists in the list');
    }

    // Verify content exists
    const contentExists = await this.verifyContentExists(contentId, contentType);
    if (!contentExists) {
      throw new NotFoundException(`${contentType} with id ${contentId} not found`);
    }

    await this.myListModel.create({
      userId,
      contentId,
      contentType,
      addedAt: new Date(),
    });

    // Invalidate cache for this user's list
    await this.cacheService.invalidateUserList(userId);
  }

  async removeFromList(userId: string, contentId: string): Promise<void> {
    const result = await this.myListModel.deleteOne({ userId, contentId });
    if (result.deletedCount === 0) {
      throw new NotFoundException('Item not found in the list');
    }

    // Invalidate cache for this user's list
    await this.cacheService.invalidateUserList(userId);
  }

  async listItems(
    userId: string,
    page: number = 1,
    limit: number = 20,
  ): Promise<ListItemsResponseDto> {
    const cacheKey = `user:${userId}:list:${page}:${limit}`;
    
    // Try to get from cache first
    const cached = await this.cacheService.get<ListItemsResponseDto>(cacheKey);
    if (cached) {
      return cached;
    }

    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      this.myListModel
        .find({ userId })
        .sort({ addedAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean()
        .exec(),
      this.myListModel.countDocuments({ userId }),
    ]);

    const contentIds = items.map((item) => item.contentId);
    const movies = await this.movieModel.find({ id: { $in: contentIds } }).lean().exec();
    const tvShows = await this.tvShowModel.find({ id: { $in: contentIds } }).lean().exec();

    const movieMap = new Map(movies.map((m) => [m.id, m]));
    const tvShowMap = new Map(tvShows.map((t) => [t.id, t]));

    const enrichedItems: ListItem[] = items.map((item) => {
      const content =
        item.contentType === 'movie'
          ? movieMap.get(item.contentId)
          : tvShowMap.get(item.contentId);

      return {
        contentId: item.contentId,
        contentType: item.contentType,
        addedAt: item.addedAt,
        title: content?.title,
        description: content?.description,
        genres: content?.genres,
      };
    });

    const totalPages = Math.ceil(total / limit);
    const response: ListItemsResponseDto = {
      items: enrichedItems,
      total,
      page,
      limit,
      totalPages,
    };

    // Cache the response for 5 minutes
    await this.cacheService.set(cacheKey, response, 300);

    return response;
  }

  private async verifyContentExists(contentId: string, contentType: ContentType): Promise<boolean> {
    if (contentType === 'movie') {
      const movie = await this.movieModel.findOne({ id: contentId });
      return !!movie;
    } else {
      const tvShow = await this.tvShowModel.findOne({ id: contentId });
      return !!tvShow;
    }
  }
}

