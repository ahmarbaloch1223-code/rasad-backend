import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
  NotFoundException,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Types } from 'mongoose';

import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import type { AuthPrincipal } from '../../common/decorators/current-user.decorator.js';
import { AppAudienceGuard } from '../../common/guards/audience.guard.js';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { AddressDto } from './dto/address.dto.js';
import { AddressesService } from './addresses.service.js';

@ApiTags('App')
@Controller('app/addresses')
@UseGuards(JwtAuthGuard, AppAudienceGuard)
@ApiBearerAuth()
export class AddressesController {
  constructor(private readonly addresses: AddressesService) {}

  @Get()
  list(@CurrentUser() user: AuthPrincipal) {
    return this.addresses.list(user.sub);
  }

  @Post()
  create(@CurrentUser() user: AuthPrincipal, @Body() dto: AddressDto) {
    return this.addresses.create(user.sub, {
      label: dto.label.trim(),
      name: dto.name.trim(),
      phone: dto.phone.trim(),
      line1: dto.line1.trim(),
      city: dto.city.trim(),
      isDefault: dto.isDefault,
    });
  }

  @Patch(':id')
  update(
    @CurrentUser() user: AuthPrincipal,
    @Param('id') id: string,
    @Body() dto: AddressDto,
  ) {
    if (!Types.ObjectId.isValid(id)) throw new NotFoundException('Address not found');
    return this.addresses.update(user.sub, id, {
      label: dto.label.trim(),
      name: dto.name.trim(),
      phone: dto.phone.trim(),
      line1: dto.line1.trim(),
      city: dto.city.trim(),
      isDefault: dto.isDefault ?? false,
    });
  }

  @Delete(':id')
  remove(@CurrentUser() user: AuthPrincipal, @Param('id') id: string) {
    if (!Types.ObjectId.isValid(id)) throw new NotFoundException('Address not found');
    return this.addresses.remove(user.sub, id);
  }
}
