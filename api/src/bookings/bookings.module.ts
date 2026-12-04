import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import {
  AdminBookingsController,
  BookingsController,
  SpacesController,
} from './bookings.controller';
import { BookingsService } from './bookings.service';

@Module({
  imports: [AuthModule],
  controllers: [
    SpacesController,
    BookingsController,
    AdminBookingsController,
  ],
  providers: [BookingsService],
})
export class BookingsModule {}
