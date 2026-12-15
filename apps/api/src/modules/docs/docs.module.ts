import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { AdminDocsController } from './admin-docs.controller';
import { OpenApiRegistryService } from './openapi-registry.service';

@Module({
  imports: [AuthModule],
  controllers: [AdminDocsController],
  providers: [OpenApiRegistryService],
  exports: [OpenApiRegistryService],
})
export class DocsModule {}
