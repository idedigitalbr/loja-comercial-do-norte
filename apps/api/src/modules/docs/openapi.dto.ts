import { applyDecorators } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiCookieAuth,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiProperty,
  ApiPropertyOptional,
  ApiTooManyRequestsResponse,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';

export class ApiErrorResponseDto {
  @ApiProperty({
    type: String,
    example: 'VALIDATION_ERROR',
    description: 'Código estável do erro (ex.: VALIDATION_ERROR, AUTHENTICATION_REQUIRED, INSUFFICIENT_PERMISSIONS, FEATURE_NOT_AVAILABLE, RATE_LIMIT_EXCEEDED, SMTP_NOT_CONFIGURED, HTTP_ERROR, INTERNAL_ERROR).',
  })
  code!: string;

  @ApiProperty({
    type: String,
    example: 'Verifique os campos informados.',
    description: 'Mensagem legível descrevendo o erro ocorrido.',
  })
  message!: string;

  @ApiProperty({
    type: String,
    example: 'req_550e8400-e29b-41d4-a716-446655440000',
    description: 'Identificador de rastreamento da requisição (também retornado no header x-request-id).',
  })
  requestId!: string;

  @ApiPropertyOptional({
    type: 'object',
    additionalProperties: {
      type: 'array',
      items: { type: 'string' },
    },
    example: { email: ['email must be an email'] },
    description: 'Mapa de erros por campo quando code = VALIDATION_ERROR.',
  })
  fieldErrors?: Record<string, string[]>;

  @ApiPropertyOptional({
    type: [String],
    description: 'Lista opcional de campos relacionados ao erro.',
  })
  fields?: string[];
}

export function ApiAuthRequired() {
  return applyDecorators(
    ApiCookieAuth('cookieAuth'),
    ApiBearerAuth('bearerAuth'),
    ApiUnauthorizedResponse({
      type: ApiErrorResponseDto,
      description: 'Sessão ausente, expirada ou inválida (AUTHENTICATION_REQUIRED).',
    }),
  );
}

export function ApiAdminProtected(permission?: string) {
  const permDesc = permission
    ? `Permissão insuficiente. Requer permissão: \`${permission}\` (INSUFFICIENT_PERMISSIONS).`
    : 'Permissão insuficiente (INSUFFICIENT_PERMISSIONS).';
  return applyDecorators(
    ApiAuthRequired(),
    ApiForbiddenResponse({
      type: ApiErrorResponseDto,
      description: permDesc,
    }),
  );
}

export function ApiValidationError() {
  return applyDecorators(
    ApiBadRequestResponse({
      type: ApiErrorResponseDto,
      description: 'Falha de validação de entrada (VALIDATION_ERROR) ou payload inválido.',
    }),
  );
}

export function ApiRateLimited() {
  return applyDecorators(
    ApiTooManyRequestsResponse({
      type: ApiErrorResponseDto,
      description: 'Limite de requisições por IP excedido (RATE_LIMIT_EXCEEDED).',
    }),
  );
}

export function ApiFeatureGated(flagName: string) {
  return applyDecorators(
    ApiNotFoundResponse({
      type: ApiErrorResponseDto,
      description: `Recurso controlado pela feature flag \`${flagName}\`. Quando desabilitada (padrão na Fase 1), retorna 404 FEATURE_NOT_AVAILABLE.`,
    }),
  );
}
