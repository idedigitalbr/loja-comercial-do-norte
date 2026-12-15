import { Body, Controller, Headers, Inject, Post, UseGuards } from '@nestjs/common';
import { ApiCreatedResponse, ApiHeader, ApiOperation, ApiProperty, ApiPropertyOptional, ApiTags } from '@nestjs/swagger';
import { IsInt, IsOptional, IsString, Min } from 'class-validator';
import { PermissionGuard, Permissions, RequirePermissions } from '../auth/guards/permission.guard';
import { SessionGuard } from '../auth/guards/session.guard';
import { ApiAdminProtected, ApiFeatureGated, ApiValidationError } from '../docs/openapi.dto';
import { PaymentsService } from './payments.service';
import { FeatureGuard, RequireFeature } from '../../common/features/feature-flags';

class CardPaymentDto {
  @ApiProperty({ type: String }) @IsString() orderId!: string;
  @ApiProperty({ type: Number, minimum: 1 }) @IsInt() @Min(1) amountCents!: number;
  @ApiProperty({ type: String }) @IsString() cardToken!: string;
  @ApiProperty({ type: Number, minimum: 1 }) @IsInt() @Min(1) installments!: number;
  @ApiPropertyOptional({ type: String }) @IsOptional() @IsString() paymentMethodId?: string;
}

class PixPaymentDto {
  @ApiProperty({ type: String }) @IsString() orderId!: string;
  @ApiProperty({ type: Number, minimum: 1 }) @IsInt() @Min(1) amountCents!: number;
}

class RefundDto {
  @ApiProperty({ type: String }) @IsString() paymentId!: string;
  @ApiProperty({ type: Number, minimum: 1 }) @IsInt() @Min(1) amountCents!: number;
  @ApiProperty({ type: String }) @IsString() reason!: string;
}

@ApiTags('Feature-Gated — Pagamentos (Desabilitado na Fase 1)')
@ApiFeatureGated('FEATURE_PAYMENTS')
@UseGuards(FeatureGuard)
@RequireFeature('PAYMENTS')
@Controller('payments')
export class PaymentsController {
  constructor(@Inject(PaymentsService) private readonly paymentsService: PaymentsService) {}

  @Post('card')
  @ApiHeader({ name: 'idempotency-key', required: false })
  @ApiOperation({ summary: 'Processar pagamento com cartão (requer FEATURE_PAYMENTS=true)' })
  @ApiCreatedResponse({ description: 'Pagamento processado.' })
  @ApiValidationError()
  card(@Body() body: CardPaymentDto, @Headers('idempotency-key') idempotencyKey: string) {
    return this.paymentsService.payCard(body, idempotencyKey);
  }

  @Post('pix')
  @ApiHeader({ name: 'idempotency-key', required: false })
  @ApiOperation({ summary: 'Gerar pagamento Pix (requer FEATURE_PAYMENTS=true)' })
  @ApiCreatedResponse({ description: 'Cobrança Pix gerada.' })
  @ApiValidationError()
  pix(@Body() body: PixPaymentDto, @Headers('idempotency-key') idempotencyKey: string) {
    return this.paymentsService.payPix(body, idempotencyKey);
  }

  @UseGuards(FeatureGuard, SessionGuard, PermissionGuard)
  @RequirePermissions(Permissions.PAYMENTS_REFUND)
  @Post('refund')
  @ApiAdminProtected(Permissions.PAYMENTS_REFUND)
  @ApiHeader({ name: 'idempotency-key', required: false })
  @ApiOperation({ summary: 'Estornar pagamento (admin, requer FEATURE_PAYMENTS=true)' })
  @ApiCreatedResponse({ description: 'Estorno processado.' })
  @ApiValidationError()
  refund(@Body() body: RefundDto, @Headers('idempotency-key') idempotencyKey: string) {
    return this.paymentsService.refund(body, idempotencyKey);
  }
}
