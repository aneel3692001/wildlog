import { Controller, Get, Param } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { PlacesService } from './places.service';

@ApiTags('places')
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
