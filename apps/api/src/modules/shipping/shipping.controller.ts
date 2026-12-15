import { Body, Controller, Inject, Post } from '@nestjs/common';
import { ApiCreatedResponse, ApiOperation, ApiProperty, ApiTags } from '@nestjs/swagger';
import { IsInt, IsPostalCode, Min } from 'class-validator';
import { ApiValidationError } from '../docs/openapi.dto';
import { ShippingService } from './shipping.service';

class ShippingQuoteDto {
  @ApiProperty({ type: String, example: '66080-650' })
  @IsPostalCode('BR')
  postalCode!: string;

  @ApiProperty({ type: Number, minimum: 0 })
  @IsInt()
  @Min(0)
  totalCents!: number;
}

@ApiTags('Legado — Frete')
@Controller('shipping')
export class ShippingController {
  constructor(@Inject(ShippingService) private readonly shippingService: ShippingService) {}

  @Post('quote')
  @ApiOperation({ summary: 'Cotar frete (módulo legado)' })
  @ApiCreatedResponse({ description: 'Opções de frete calculadas.' })
  @ApiValidationError()
  quote(@Body() body: ShippingQuoteDto) {
    return this.shippingService.quote(body);
  }
}
