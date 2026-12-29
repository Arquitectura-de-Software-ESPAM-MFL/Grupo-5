import { Controller, Get } from '@nestjs/common';
import { UserId } from '../common/user-id.decorator.js';
import { ReportsService } from './reports.service.js';

@Controller('reports')
export class ReportsController {
    constructor(private readonly reportsService: ReportsService) {}

    @Get('summary')
    summary(@UserId() userId: number) {
        return this.reportsService.summary(userId);
    }

    @Get('monthly-metas')
    monthlyMetas(@UserId() userId: number) {
        return this.reportsService.monthlyMetas(userId);
    }

    @Get('top-contributors')
    topContributors(@UserId() userId: number) {
        return this.reportsService.topContributors(userId);
    }
}
