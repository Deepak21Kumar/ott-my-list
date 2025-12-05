import { IsEnum, IsNotEmpty, IsString } from 'class-validator';
import { ContentType } from '../types/content-type.type';

export class AddToListDto {
  @IsNotEmpty()
  @IsString()
  contentId: string;

  @IsNotEmpty()
  @IsEnum(['movie', 'tvshow'])
  contentType: ContentType;
}

