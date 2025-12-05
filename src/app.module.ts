import { Module, MiddlewareConsumer, NestModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { MyListController } from './controllers/my-list.controller';
import { MyListService } from './services/my-list.service';
import { CacheService } from './services/cache.service';
import { UserIdMiddleware } from './middleware/user-id.middleware';
import { User, UserSchema } from './schemas/user.schema';
import { Movie, MovieSchema } from './schemas/movie.schema';
import { TVShow, TVShowSchema } from './schemas/tvshow.schema';
import { MyList, MyListSchema } from './schemas/my-list.schema';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    MongooseModule.forRoot(process.env.MONGODB_URI || 'mongodb://localhost:27017/ott-platform'),
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: Movie.name, schema: MovieSchema },
      { name: TVShow.name, schema: TVShowSchema },
      { name: MyList.name, schema: MyListSchema },
    ]),
  ],
  controllers: [MyListController],
  providers: [MyListService, CacheService],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(UserIdMiddleware).forRoutes('my-list');
  }
}

