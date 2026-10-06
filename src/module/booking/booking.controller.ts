import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { BookingService } from './booking.service.js';
import { authenticationGuard } from '../../common/guards/authentication.js';
import { AuthorizationGuard } from '../../common/guards/authorization.js';
import { accessRolesMetaDate } from '../../common/metadata/accessRoles.metadata.js';
import { userRole } from '../../common/enum/user.Role.enum.js';

@accessRolesMetaDate([userRole.user])
@UseGuards(authenticationGuard,AuthorizationGuard)
@Controller('booking')
export class BookingController {
  constructor(private readonly bookingService: BookingService) {}
}
