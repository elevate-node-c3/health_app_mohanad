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
import { PaymentService } from './payment.service.js';
import { CreatePaymentDto } from './dto/create-payment.dto.js';
import { UpdatePaymentDto } from './dto/update-payment.dto.js';
import { authenticationGuard } from '../../common/guards/authentication.js';
import { AuthorizationGuard } from '../../common/guards/authorization.js';
import { accessRolesMetaDate } from '../../common/metadata/accessRoles.metadata.js';
import { userRole } from '../../common/enum/user.Role.enum.js';
import User from '../../common/decorators/user.decorator.js';
import type { IUser } from '../../common/interfaces/user.interface.js';

@accessRolesMetaDate([userRole.user])
@UseGuards(authenticationGuard, AuthorizationGuard)
@Controller('payment')
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  @Post()
  create(@Body() createPaymentDto: CreatePaymentDto, @User() user: IUser) {
    return this.paymentService.create(createPaymentDto, user);
  }

  @Get()
  findAll(@User() user: IUser) {
    return this.paymentService.findAll(user);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.paymentService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updatePaymentDto: UpdatePaymentDto) {
    return this.paymentService.update(id, updatePaymentDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.paymentService.remove(id);
  }
}
