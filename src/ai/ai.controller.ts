import { Controller, Get, HttpCode, HttpStatus, Query } from '@nestjs/common';
import { AiService } from './ai.service';

class GenerateQueryDto {
  prompt?: string;
}

@Controller('ai')
export class AiController {
  constructor(private readonly ai: AiService) {}

  @Get('message')
  @HttpCode(HttpStatus.OK)
  async generate(@Query() query: GenerateQueryDto) {
    const message = await this.ai.randomMessage(query?.prompt);
    return { message };
  }
}
