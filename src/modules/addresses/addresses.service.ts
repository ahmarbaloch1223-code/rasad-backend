import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

import {
  CustomerAddress,
  AddressDocument,
} from './schemas/address.schema.js';

@Injectable()
export class AddressesService {
  constructor(
    @InjectModel(CustomerAddress.name)
    private readonly addresses: Model<AddressDocument>,
  ) {}

  list(userId: string) {
    return this.addresses
      .find({ userId: new Types.ObjectId(userId) })
      .sort({ isDefault: -1, createdAt: -1 })
      .lean();
  }

  async create(userId: string, input: Omit<AddressDtoInput, 'isDefault'> & { isDefault?: boolean }) {
    const owner = new Types.ObjectId(userId);
    if (input.isDefault) {
      await this.addresses.updateMany({ userId: owner }, { isDefault: false });
    } else if (!(await this.addresses.exists({ userId: owner }))) {
      input.isDefault = true;
    }
    return this.addresses.create({ ...input, userId: owner });
  }

  async update(userId: string, id: string, input: AddressDtoInput) {
    const owner = new Types.ObjectId(userId);
    const existing = await this.addresses.findOne({ _id: id, userId: owner });
    if (!existing) throw new NotFoundException('Address not found');
    if (input.isDefault) {
      await this.addresses.updateMany(
        { userId: owner, _id: { $ne: id } },
        { isDefault: false },
      );
    }
    const address = await this.addresses.findOneAndUpdate(
      { _id: id, userId: owner },
      { $set: input },
      { new: true, runValidators: true },
    );
    if (!address) throw new NotFoundException('Address not found');
    if (existing.isDefault && !input.isDefault) {
      const nextAddress = await this.addresses
        .findOne({ userId: owner, _id: { $ne: id } })
        .sort({ createdAt: -1 });
      if (nextAddress) {
        nextAddress.isDefault = true;
        await nextAddress.save();
      }
    }
    return address;
  }

  async remove(userId: string, id: string) {
    const owner = new Types.ObjectId(userId);
    const address = await this.addresses.findOneAndDelete({
      _id: id,
      userId: owner,
    });
    if (!address) throw new NotFoundException('Address not found');
    if (address.isDefault) {
      const nextAddress = await this.addresses
        .findOne({ userId: owner })
        .sort({ createdAt: -1 });
      if (nextAddress) {
        nextAddress.isDefault = true;
        await nextAddress.save();
      }
    }
    return { deleted: true };
  }
}

type AddressDtoInput = {
  label: string;
  name: string;
  phone: string;
  line1: string;
  city: string;
  isDefault: boolean;
};
