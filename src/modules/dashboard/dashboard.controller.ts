import { Controller, Get, UseGuards } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Controller('dashboard')
@UseGuards(JwtAuthGuard)
export class DashboardController {
  constructor(private dashboardService: DashboardService) {}

  @Get()
  async getDashboard(@CurrentUser() user: any) {
    return this.dashboardService.getDashboard(user.id);
  }

  @Get('trend/weekly')
  async getWeeklyTrend(@CurrentUser() user: any) {
    return this.dashboardService.getWeeklyTrend(user.id);
  }

  @Get('trend/monthly')
  async getMonthlyTrend(@CurrentUser() user: any) {
    return this.dashboardService.getMonthlyTrend(user.id);
  }
}
