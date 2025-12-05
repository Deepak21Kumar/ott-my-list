import {
  Controller,
  Post,
  Delete,
  Get,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
  Req,
} from '@nestjs/common';
import { Request } from 'express';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery } from '@nestjs/swagger';
import { MyListService } from '../services/my-list.service';
import { AddToListDto } from '../dto/add-to-list.dto';
import { RemoveFromListDto } from '../dto/remove-from-list.dto';
import { ListItemsDto } from '../dto/list-items.dto';
import { ListItemsResponseDto } from '../dto/list-items-response.dto';

@ApiTags('My List')
@Controller('my-list')
export class MyListController {
  constructor(private readonly myListService: MyListService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Add an item to My List' })
  @ApiResponse({ status: 201, description: 'Item added successfully' })
  @ApiResponse({ status: 409, description: 'Item already exists in the list' })
  @ApiResponse({ status: 404, description: 'Content not found' })
  async addToList(
    @Req() req: Request,
    @Body() addToListDto: AddToListDto,
  ): Promise<{ message: string }> {
    const userId = req['userId'] as string;
    await this.myListService.addToList(userId, addToListDto.contentId, addToListDto.contentType);
    return { message: 'Item added to list successfully' };
  }

  @Delete(':contentId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Remove an item from My List' })
  @ApiParam({ name: 'contentId', description: 'Content ID to remove' })
  @ApiResponse({ status: 200, description: 'Item removed successfully' })
  @ApiResponse({ status: 404, description: 'Item not found in the list' })
  async removeFromList(
    @Req() req: Request,
    @Param('contentId') contentId: string,
  ): Promise<{ message: string }> {
    const userId = req['userId'] as string;
    await this.myListService.removeFromList(userId, contentId);
    return { message: 'Item removed from list successfully' };
  }

  @Get()
  @ApiOperation({ summary: 'Get all items in My List with pagination' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page' })
  @ApiResponse({ status: 200, description: 'List retrieved successfully', type: ListItemsResponseDto })
  async listItems(
    @Req() req: Request,
    @Query() listItemsDto: ListItemsDto,
  ): Promise<ListItemsResponseDto> {
    const userId = req['userId'] as string;
    const page = listItemsDto.page || 1;
    const limit = listItemsDto.limit || 20;
    return this.myListService.listItems(userId, page, limit);
  }
}

