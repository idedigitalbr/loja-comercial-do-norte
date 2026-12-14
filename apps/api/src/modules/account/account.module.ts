import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { CustomersModule } from '../customers/customers.module';
import { DatabaseModule } from '../database/database.module';
import { AccountController } from './account.controller';
import { AccountService } from './account.service';

@Module({ imports: [DatabaseModule, AuthModule, CustomersModule], controllers: [AccountController], providers: [AccountService] })
export class AccountModule {}
