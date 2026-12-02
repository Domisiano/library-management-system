import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';

export interface BookQuery {
  genreId?: string;
  search?: string;
  page?: string;
  limit?: string;
}

@Injectable()
export class BooksService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: BookQuery) {
    const page = this.parsePositiveInteger(query.page, 1, 'page');
    const limit = this.parsePositiveInteger(query.limit, 10, 'limit');

    if (limit > 100) {
      throw new BadRequestException('limit cannot exceed 100');
    }

    const genreId = query.genreId
      ? this.parsePositiveInteger(query.genreId, undefined, 'genreId')
      : undefined;

    const search = query.search?.trim();
    const where: Prisma.BookWhereInput = {
      ...(genreId ? { genreId } : {}),
      ...(search
        ? {
            OR: [
              { title: { contains: search, mode: 'insensitive' } },
              { author: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const [data, total] = await this.prisma.$transaction([
      this.prisma.book.findMany({
        where,
        include: { genre: true },
        orderBy: { id: 'asc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.book.count({ where }),
    ]);

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: number) {
    const book = await this.prisma.book.findUnique({
      where: { id },
      include: { genre: true },
    });
    if (!book) throw new NotFoundException(`Book ${id} not found`);
    return book;
  }

  async create(dto: CreateBookDto) {
    try {
      return await this.prisma.book.create({
        data: {
          ...dto,
          // A newly created book has no borrowed copies.
          availableCopies: dto.totalCopies,
        },
        include: { genre: true },
      });
    } catch (error) {
      this.handlePrismaError(error, 'A book with this ISBN already exists');
    }
  }

  async update(id: number, dto: UpdateBookDto) {
    const existing = await this.findOne(id);
    const data: Prisma.BookUncheckedUpdateInput = { ...dto };

    // Preserve the number of copies already borrowed when the total stock changes.
    if (dto.totalCopies !== undefined) {
      const borrowedCopies = existing.totalCopies - existing.availableCopies;
      if (dto.totalCopies < borrowedCopies) {
        throw new BadRequestException(
          `totalCopies cannot be less than the ${borrowedCopies} copies currently borrowed`,
        );
      }
      data.availableCopies = dto.totalCopies - borrowedCopies;
    }

    try {
      return await this.prisma.book.update({
        where: { id },
        data,
        include: { genre: true },
      });
    } catch (error) {
      this.handlePrismaError(error, 'A book with this ISBN already exists');
    }
  }

  async remove(id: number) {
    await this.findOne(id);
    try {
      return await this.prisma.book.delete({ where: { id } });
    } catch (error) {
      this.handlePrismaError(error, 'This book cannot be deleted because it has related records');
    }
  }

  private parsePositiveInteger(
    value: string | undefined,
    fallback: number | undefined,
    field: string,
  ): number {
    if (value === undefined && fallback !== undefined) return fallback;
    const parsed = Number(value);
    if (!Number.isInteger(parsed) || parsed < 1) {
      throw new BadRequestException(`${field} must be a positive integer`);
    }
    return parsed;
  }

  private handlePrismaError(error: unknown, conflictMessage: string): never {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      throw new ConflictException(conflictMessage);
    }
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2003'
    ) {
      throw new ConflictException('The operation conflicts with related records');
    }
    throw error;
  }
}
