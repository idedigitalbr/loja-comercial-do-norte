import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiCreatedResponse, ApiOkResponse, ApiOperation, ApiParam, ApiProperty, ApiPropertyOptional, ApiTags } from '@nestjs/swagger';
import { IsEmail, IsOptional, IsString, Length, MaxLength } from 'class-validator';
import { SanitizeText } from '../../common/security/input-sanitization';
import { ApiFeatureGated, ApiValidationError } from '../docs/openapi.dto';
import { TrainingsService } from './trainings.service';
import { FeatureGuard, RequireFeature } from '../../common/features/feature-flags';

export class ReserveTrainingDto {
  @ApiProperty({ type: String, minLength: 1, maxLength: 191 }) @IsString() @Length(1, 191) orderId!: string;
  @ApiProperty({ type: String, minLength: 2, maxLength: 160 }) @SanitizeText() @IsString() @Length(2, 160) participantName!: string;
  @ApiProperty({ type: String, format: 'email', maxLength: 191 }) @SanitizeText() @IsEmail() @MaxLength(191) participantEmail!: string;
  @ApiPropertyOptional({ type: String, maxLength: 30 }) @IsOptional() @SanitizeText() @IsString() @MaxLength(30) participantPhone?: string;
}

@ApiTags('Feature-Gated — Treinamentos (Desabilitado na Fase 1)')
@ApiFeatureGated('FEATURE_TRAININGS')
@UseGuards(FeatureGuard)
@RequireFeature('TRAININGS')
@Controller('trainings')
export class TrainingsController {
  constructor(private readonly trainingsService: TrainingsService) {}

  @Get('sessions/:publicId')
  @ApiParam({ name: 'publicId', type: String })
  @ApiOperation({ summary: 'Consultar turma de treinamento (requer FEATURE_TRAININGS=true)' })
  @ApiOkResponse({ description: 'Dados da turma.' })
  getSession(@Param('publicId') publicId: string) {
    return this.trainingsService.getSession(publicId);
  }

  @Post('sessions/:sessionId/reserve')
  @ApiParam({ name: 'sessionId', type: String })
  @ApiOperation({ summary: 'Reservar vaga em treinamento (requer FEATURE_TRAININGS=true)' })
  @ApiCreatedResponse({ description: 'Vaga reservada.' })
  @ApiValidationError()
  reserve(@Param('sessionId') sessionId: string, @Body() body: ReserveTrainingDto) {
    return this.trainingsService.reserveSeats({ sessionId, ...body });
  }
}
