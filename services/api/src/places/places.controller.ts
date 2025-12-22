import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { PlacesService } from './places.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('places')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('places')
export class PlacesController {
  constructor(private readonly placesService: PlacesService) {}

  @Get('protected-areas')
  @ApiOperation({ summary: 'Get all protected areas' })
  findAllPAs() {
    return this.placesService.findAllProtectedAreas();
  }

  @Get('protected-areas/:id/gates')
  @ApiOperation({ summary: 'Get gates for a protected area' })
  findGates(@Param('id') id: string) {
    return this.placesService.findGatesByProtectedArea(id);
  }
}
