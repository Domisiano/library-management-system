import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BorrowStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto';
import { calculateFine } from './fine-calculator';

@Injectable()
export class BorrowRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, dto: CreateBorrowRequestDto) {
    const book = await this.prisma.book.findUnique({
      where: { id: dto.bookId },
    });

    if (!book) {
      throw new NotFoundException(`Book ${dto.bookId} not found`);
    }

    return this.prisma.borrowRequest.create({
      data: {
        userId,
        bookId: book.id,
        bookTitle: book.title,
        bookAuthor: book.author,
      },
      include: {
        book: { select: { id: true, title: true, author: true } },
      },
    });
  }

  findMine(userId: number) {
    return this.prisma.borrowRequest.findMany({
      where: { userId },
      orderBy: { requestDate: 'desc' },
    });
  }

  findAll() {
    return this.prisma.borrowRequest.findMany({
      include: {
        user: { select: { id: true, name: true, email: true } },
        book: { select: { id: true, title: true, author: true } },
      },
      orderBy: { requestDate: 'desc' },
    });
  }

  async updateStatus(id: number, dto: UpdateBorrowRequestDto) {
    const request = await this.prisma.borrowRequest.findUnique({
      where: { id },
    });

    if (!request) {
      throw new NotFoundException(`Borrow request ${id} not found`);
    }

    const allowedTransitions: Record<BorrowStatus, BorrowStatus[]> = {
      REQUESTED: ['APPROVED', 'CANCELLED'],
      APPROVED: ['BORROWED', 'CANCELLED'],
      BORROWED: ['RETURNED', 'OVERDUE'],
      OVERDUE: ['RETURNED'],
      RETURNED: [],
      CANCELLED: [],
    };

    if (!allowedTransitions[request.status].includes(dto.status)) {
      throw new ConflictException(
        `Cannot change a borrow request from ${request.status} to ${dto.status}`,
      );
    }

    if (dto.status === 'APPROVED' && !dto.dueDate) {
      throw new BadRequestException(
        'A dueDate is required when approving a borrow request',
      );
    }

    if (dto.status === 'BORROWED' && !request.dueDate) {
      throw new BadRequestException(
        'The request must have a due date before it can be borrowed',
      );
    }

    if (dto.status === 'OVERDUE') {
      if (!request.dueDate) {
        throw new BadRequestException('The request has no due date');
      }
      if (new Date(request.dueDate).getTime() >= Date.now()) {
        throw new BadRequestException('This request is not overdue yet');
      }
    }

    if (dto.status === 'BORROWED') {
      return this.prisma.$transaction(async (tx) => {
        const book = await tx.book.findUnique({
          where: { id: request.bookId },
        });

        if (!book) {
          throw new NotFoundException(`Book ${request.bookId} not found`);
        }
        if (book.availableCopies < 1) {
          throw new ConflictException('No available copies of this book');
        }

        await tx.book.update({
          where: { id: book.id },
          data: { availableCopies: { decrement: 1 } },
        });

        return tx.borrowRequest.update({
          where: { id },
          data: { status: dto.status },
          include: { book: true },
        });
      });
    }

    if (dto.status === 'RETURNED') {
      if (!request.dueDate) {
        throw new BadRequestException(
          'Cannot calculate a fine because this request has no due date',
        );
      }

      const returnDate = new Date();
      const fineAmount = calculateFine(request.dueDate, returnDate);

      return this.prisma.$transaction(async (tx) => {
        await tx.book.update({
          where: { id: request.bookId },
          data: { availableCopies: { increment: 1 } },
        });

        return tx.borrowRequest.update({
          where: { id },
          data: {
            status: 'RETURNED',
            returnDate,
            fineAmount,
          },
          include: { book: true },
        });
      });
    }

    return this.prisma.borrowRequest.update({
      where: { id },
      data: {
        status: dto.status,
        ...(dto.status === 'APPROVED' && dto.dueDate
          ? { dueDate: new Date(dto.dueDate) }
          : {}),
      },
      include: { book: true },
    });
  }
}
