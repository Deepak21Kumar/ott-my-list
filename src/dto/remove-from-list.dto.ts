import { IsNotEmpty, IsString } from 'class-validator';

export class RemoveFromListDto {
  @IsNotEmpty()
  @IsString()
  contentId: string;
}

