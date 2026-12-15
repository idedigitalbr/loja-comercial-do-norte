import {
  Controller,
  Get,
  Inject,
  Req,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiServiceUnavailableResponse, ApiTags } from '@nestjs/swagger';
import { PrismaService } from '../database/prisma.service';
import { ApiErrorResponseDto } from '../docs/openapi.dto';

type RequestWithId = {
  requestId?: string;
};

@ApiTags('Saúde')
@Controller('health')
export class HealthController {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  @Get()
  @ApiOperation({
    summary: 'Healthcheck da API e banco de dados',
    description: 'Verifica conectividade com o PostgreSQL (`SELECT 1`). Retorna 503 caso o banco esteja indisponível.',
  })
  @ApiOkResponse({
    description: 'API operacional e banco de dados acessível.',
    schema: {
      type: 'object',
      properties: {
        status: { type: 'string', example: 'ok' },
        database: { type: 'string', example: 'up' },
        requestId: { type: 'string', example: 'req_123' },
      },
    },
  })
  @ApiServiceUnavailableResponse({
    type: ApiErrorResponseDto,
    description: 'Banco de dados indisponível.',
  })
  async getHealth(@Req() request: RequestWithId) {
    try {
      await this.prisma.$queryRawUnsafe('SELECT 1');
      return {
        status: 'ok',
        database: 'up',
        requestId: request.requestId,
      };
    } catch {
      throw new ServiceUnavailableException('Banco de dados indisponível.');
    }
  }
}
