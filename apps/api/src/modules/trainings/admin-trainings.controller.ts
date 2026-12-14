import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { IsDateString, IsInt, IsString, Length, Max, MaxLength, Min } from 'class-validator';
import { SanitizeText } from '../../common/security/input-sanitization';
import { PermissionGuard, Permissions, RequirePermissions } from '../auth/guards/permission.guard';
import { SessionGuard } from '../auth/guards/session.guard';
import { FeatureGuard, RequireFeature } from '../../common/features/feature-flags';
import { TrainingsService } from './trainings.service';

export class TrainingDto {
  @SanitizeText() @IsString() @Length(1, 220) name!: string;
  @SanitizeText() @IsString() @Length(1, 191) slug!: string;
  @SanitizeText({ multiline: true }) @IsString() @MaxLength(100000) description!: string;
}

export class SessionDto {
  @IsString() @Length(1, 191) trainingId!: string;
  @IsDateString() startsAt!: string;
  @IsDateString() endsAt!: string;
  @SanitizeText() @IsString() @Length(1, 255) location!: string;
  @IsInt() @Min(1) @Max(2_147_483_647) capacity!: number;
}

@UseGuards(FeatureGuard, SessionGuard, PermissionGuard)
@RequirePermissions(Permissions.PRODUCTS_WRITE)
@RequireFeature('TRAININGS')
@Controller('admin/trainings')
export class AdminTrainingsController {
  constructor(private readonly trainingsService: TrainingsService) {}

  @Post()
  createTraining(@Body() body: TrainingDto) {
    return this.trainingsService.createTraining(body);
  }

  @Post('sessions')
  createSession(@Body() body: SessionDto) {
    return this.trainingsService.createSession({ ...body, startsAt: new Date(body.startsAt), endsAt: new Date(body.endsAt) });
  }
}
