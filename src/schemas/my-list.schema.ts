import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { ContentType } from '../types/content-type.type';

export type MyListDocument = MyList & Document;

@Schema({ timestamps: true })
export class MyList {
  @Prop({ required: true, index: true })
  userId: string;

  @Prop({ required: true })
  contentId: string;

  @Prop({ required: true, enum: ['movie', 'tvshow'] })
  contentType: ContentType;

  @Prop({ default: Date.now })
  addedAt: Date;
}

export const MyListSchema = SchemaFactory.createForClass(MyList);
MyListSchema.index({ userId: 1, contentId: 1 }, { unique: true });
MyListSchema.index({ userId: 1, addedAt: -1 });

