import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { Genre } from '../types/genre.type';

export type UserDocument = User & Document;

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true, unique: true })
  id: string;

  @Prop({ required: true })
  username: string;

  @Prop({
    type: {
      favoriteGenres: { type: [String], enum: ['Action', 'Comedy', 'Drama', 'Fantasy', 'Horror', 'Romance', 'SciFi'] },
      dislikedGenres: { type: [String], enum: ['Action', 'Comedy', 'Drama', 'Fantasy', 'Horror', 'Romance', 'SciFi'] },
    },
    required: true,
  })
  preferences: {
    favoriteGenres: Genre[];
    dislikedGenres: Genre[];
  };

  @Prop({
    type: [
      {
        contentId: String,
        watchedOn: Date,
        rating: { type: Number, required: false },
      },
    ],
    default: [],
  })
  watchHistory: Array<{
    contentId: string;
    watchedOn: Date;
    rating?: number;
  }>;
}

export const UserSchema = SchemaFactory.createForClass(User);
UserSchema.index({ id: 1 }, { unique: true });

