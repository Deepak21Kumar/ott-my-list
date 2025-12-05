import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { Genre } from '../types/genre.type';

export type TVShowDocument = TVShow & Document;

@Schema({ timestamps: true })
export class TVShow {
  @Prop({ required: true, unique: true })
  id: string;

  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  description: string;

  @Prop({
    type: [String],
    enum: ['Action', 'Comedy', 'Drama', 'Fantasy', 'Horror', 'Romance', 'SciFi'],
    required: true,
  })
  genres: Genre[];

  @Prop({
    type: [
      {
        episodeNumber: Number,
        seasonNumber: Number,
        releaseDate: Date,
        director: String,
        actors: [String],
      },
    ],
    required: true,
  })
  episodes: Array<{
    episodeNumber: number;
    seasonNumber: number;
    releaseDate: Date;
    director: string;
    actors: string[];
  }>;
}

export const TVShowSchema = SchemaFactory.createForClass(TVShow);
TVShowSchema.index({ id: 1 }, { unique: true });

