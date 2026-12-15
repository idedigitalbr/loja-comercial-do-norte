import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { ApiCreatedResponse, ApiOperation, ApiProperty, ApiTags } from '@nestjs/swagger';
import { IsDateString, IsInt, IsString, Length, Max, MaxLength, Min } from 'class-validator';
import { SanitizeText } from '../../common/security/input-sanitization';
import { PermissionGuard, Permissions, RequirePermissions } from '../auth/guards/permission.guard';
import { SessionGuard } from '../auth/guards/session.guard';
import { FeatureGuard, RequireFeature } from '../../common/features/feature-flags';
import { ApiAdminProtected, ApiFeatureGated, ApiValidationError } from '../docs/openapi.dto';
import { TrainingsService } from './trainings.service';

export class TrainingDto {
  @ApiProperty({ type: String, minLength: 1, maxLength: 220 }) @SanitizeText() @IsString() @Length(1, 220) name!: string;
  @ApiProperty({ type: String, minLength: 1, maxLength: 191 }) @SanitizeText() @IsString() @Length(1, 191) slug!: string;
  @ApiProperty({ type: String, maxLength: 100000 }) @SanitizeText({ multiline: true }) @IsString() @MaxLength(100000) description!: string;
}

export class SessionDto {
  @ApiProperty({ type: String, minLength: 1, maxLength: 191 }) @IsString() @Length(1, 191) trainingId!: string;
  @ApiProperty({ type: String, format: 'date-time' }) @IsDateString() startsAt!: string;
  @ApiProperty({ type: String, format: 'date-time' }) @IsDateString() endsAt!: string;
  @ApiProperty({ type: String, minLength: 1, maxLength: 255 }) @SanitizeText() @IsString() @Length(1, 255) location!: string;
  @ApiProperty({ type: Number, minimum: 1, maximum: 2147483647 }) @IsInt() @Min(1) @Max(2_147_483_647) capacity!: number;
}

@ApiTags('Admin — Treinamentos (Feature-Gated)')
@ApiAdminProtected(Permissions.PRODUCTS_WRITE)
@ApiFeatureGated('FEATURE_TRAININGS')
@UseGuards(FeatureGuard, SessionGuard, PermissionGuard)
@RequirePermissions(Permissions.PRODUCTS_WRITE)
@RequireFeature('TRAININGS')
@Controller('admin/trainings')
export class AdminTrainingsController {
  constructor(private readonly trainingsService: TrainingsService) {}

  @Post()
  @ApiOperation({ summary: 'Criar treinamento (admin, requer FEATURE_TRAININGS=true)' })
  @ApiCreatedResponse({ description: 'Treinamento criado.' })
  @ApiValidationError()
  createTraining(@Body() body: TrainingDto) {
    return this.trainingsService.createTraining(body);
  }

  @Post('sessions')
  @ApiOperation({ summary: 'Criar turma de treinamento (admin, requer FEATURE_TRAININGS=true)' })
  @ApiCreatedResponse({ description: 'Turma criada.' })
  @ApiValidationError()
  createSession(@Body() body: SessionDto) {
    return this.trainingsService.createSession({ ...body, startsAt: new Date(body.startsAt), endsAt: new Date(body.endsAt) });
  }
}
