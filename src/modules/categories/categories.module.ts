import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Category, CategorySchema } from './schemas/category.schema.js';
import {
  AppCategoriesController,
  AdminCategoriesController,
} from './categories.controller.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Category.name, schema: CategorySchema },
    ]),
  ],
  controllers: [AppCategoriesController, AdminCategoriesController],
})
export class CategoriesModule {}
