import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { IsEmail, IsOptional, IsString, Length, MaxLength } from 'class-validator';
import { SanitizeText } from '../../common/security/input-sanitization';
import { TrainingsService } from './trainings.service';
import { FeatureGuard, RequireFeature } from '../../common/features/feature-flags';

export class ReserveTrainingDto {
  @IsString() @Length(1, 191) orderId!: string;
  @SanitizeText() @IsString() @Length(2, 160) participantName!: string;
  @SanitizeText() @IsEmail() @MaxLength(191) participantEmail!: string;
  @IsOptional() @SanitizeText() @IsString() @MaxLength(30) participantPhone?: string;
}

@UseGuards(FeatureGuard)
@RequireFeature('TRAININGS')
@Controller('trainings')
export class TrainingsController {
  constructor(private readonly trainingsService: TrainingsService) {}

  @Get('sessions/:publicId')
  getSession(@Param('publicId') publicId: string) {
    return this.trainingsService.getSession(publicId);
  }

  @Post('sessions/:sessionId/reserve')
  reserve(@Param('sessionId') sessionId: string, @Body() body: ReserveTrainingDto) {
    return this.trainingsService.reserveSeats({ sessionId, ...body });
  }
}
