import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { AdminAudienceGuard } from '../../common/guards/audience.guard.js';
import { Permissions } from '../../common/decorators/permissions.decorator.js';
import { RbacGuard } from '../../common/guards/rbac.guard.js';
import { Invoice, InvoiceDocument } from './schemas/invoice.schema.js';

@ApiTags('Admin')
@Controller('admin/invoices')
@UseGuards(JwtAuthGuard, AdminAudienceGuard, RbacGuard)
@ApiBearerAuth()
export class InvoicesController {
  constructor(
    @InjectModel(Invoice.name)
    private readonly invoices: Model<InvoiceDocument>,
  ) {}
  @Get() @Permissions('payments.manage') list() {
    return this.invoices.find().lean();
  }
  @Get(':id') @Permissions('payments.manage') get(@Param('id') id: string) {
    return this.invoices.findById(id).lean();
  }
}
