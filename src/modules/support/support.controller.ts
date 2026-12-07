import {
  Body,
  Controller,
  Get,
  BadRequestException,
  NotFoundException,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import {
  AppAudienceGuard,
  AdminAudienceGuard,
} from '../../common/guards/audience.guard.js';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import type { AuthPrincipal } from '../../common/decorators/current-user.decorator.js';
import { Permissions } from '../../common/decorators/permissions.decorator.js';
import { RbacGuard } from '../../common/guards/rbac.guard.js';
import {
  SupportTicket,
  SupportTicketDocument,
} from './schemas/support.schema.js';
import {
  ReplyToSupportTicketDto,
  UpdateSupportTicketDto,
} from './dto/admin-support.dto.js';
import { CreateSupportTicketDto } from './dto/create-support-ticket.dto.js';
import { Staff, StaffDocument } from '../staff/schemas/staff.schema.js';

@ApiTags('App')
@Controller('app/support/tickets')
@UseGuards(JwtAuthGuard, AppAudienceGuard)
@ApiBearerAuth()
export class AppSupportController {
  constructor(
    @InjectModel(SupportTicket.name)
    private readonly tickets: Model<SupportTicketDocument>,
  ) {}
  @Post() create(
    @CurrentUser() user: AuthPrincipal,
    @Body() dto: CreateSupportTicketDto,
  ) {
    return this.tickets.create({
      userId: new Types.ObjectId(user.sub),
      subject: dto.subject.trim(),
      category: dto.category.trim(),
      messages: [
        {
          senderType: 'APP',
          senderId: new Types.ObjectId(user.sub),
          message: dto.message.trim(),
        },
      ],
    });
  }
  @Get() list(@CurrentUser() user: AuthPrincipal) {
    return this.tickets
      .find({ userId: new Types.ObjectId(user.sub) })
      .sort({ createdAt: -1 })
      .lean();
  }
  @Get(':id') async get(
    @Param('id') id: string,
    @CurrentUser() user: AuthPrincipal,
  ) {
    const ticket = await this.tickets
      .findOne({ _id: id, userId: new Types.ObjectId(user.sub) })
      .lean();
    if (!ticket) throw new NotFoundException('Support ticket not found');
    return ticket;
  }
  @Post(':id/messages') async reply(
    @Param('id') id: string,
    @CurrentUser() user: AuthPrincipal,
    @Body() dto: ReplyToSupportTicketDto,
  ) {
    const ticket = await this.tickets.findOneAndUpdate(
      { _id: id, userId: new Types.ObjectId(user.sub) },
      {
        $push: {
          messages: {
            senderType: 'APP',
            senderId: new Types.ObjectId(user.sub),
            message: dto.message.trim(),
          },
        },
      },
      { new: true },
    );
    if (!ticket) throw new NotFoundException('Support ticket not found');
    return ticket;
  }
}

@ApiTags('Admin')
@Controller('admin/support/tickets')
@UseGuards(JwtAuthGuard, AdminAudienceGuard, RbacGuard)
@ApiBearerAuth()
export class AdminSupportController {
  constructor(
    @InjectModel(SupportTicket.name)
    private readonly tickets: Model<SupportTicketDocument>,
    @InjectModel(Staff.name)
    private readonly staff: Model<StaffDocument>,
  ) {}

  @Get('assignees')
  @Permissions('orders.manage')
  listAssignees() {
    return this.staff
      .find({ status: 'ACTIVE' })
      .select('name')
      .sort({ name: 1 })
      .lean();
  }

  @Get()
  @Permissions('orders.manage')
  list() {
    return this.tickets
      .find()
      .populate('userId', 'name businessName phone')
      .populate('assignedTo', 'name email')
      .sort({ createdAt: -1 })
      .lean();
  }

  @Patch(':id')
  @Permissions('orders.manage')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateSupportTicketDto,
  ) {
    if (dto.status === undefined && dto.assignedTo === undefined) {
      throw new BadRequestException('At least one ticket field is required');
    }

    const updated = await this.tickets
      .findByIdAndUpdate(
        id,
        {
          ...(dto.status !== undefined ? { status: dto.status } : {}),
          ...(dto.assignedTo !== undefined
            ? {
                assignedTo: dto.assignedTo
                  ? new Types.ObjectId(dto.assignedTo)
                  : null,
              }
            : {}),
        },
        { new: true, runValidators: true },
      )
      .populate('userId', 'name businessName phone')
      .populate('assignedTo', 'name email');
    if (!updated) throw new NotFoundException('Support ticket not found');
    return updated;
  }

  @Post(':id/messages')
  @Permissions('orders.manage')
  async reply(
    @Param('id') id: string,
    @CurrentUser() user: AuthPrincipal,
    @Body() dto: ReplyToSupportTicketDto,
  ) {
    const ticket = await this.tickets.findByIdAndUpdate(
      id,
      {
        $push: {
          messages: {
            senderType: 'ADMIN',
            senderId: new Types.ObjectId(user.sub),
            message: dto.message.trim(),
          },
        },
        status: 'IN_PROGRESS',
      },
      { new: true },
    );
    if (!ticket) throw new NotFoundException('Support ticket not found');
    return ticket;
  }
}
