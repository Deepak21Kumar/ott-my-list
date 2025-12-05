import { ContentType } from '../types/content-type.type';

export interface ListItem {
  contentId: string;
  contentType: ContentType;
  addedAt: Date;
  title?: string;
  description?: string;
  genres?: string[];
}

export class ListItemsResponseDto {
  items: ListItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

