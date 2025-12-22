import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { SpeciesService } from './species.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('species')
@Controller('species')
export class SpeciesController {
  constructor(private readonly speciesService: SpeciesService) {}

  @Get()
  @ApiOperation({ summary: 'Get all mammal species' })
  findAll() {
    return this.speciesService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get species by ID' })
  findOne(@Param('id') id: string) {
    return this.speciesService.findOne(id);
  }
}
