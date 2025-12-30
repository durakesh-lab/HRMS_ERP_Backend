import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { ApplicationsService } from './applications.service';
import { CreateApplicationDto } from './dto/create-application.dto';

@Controller('applications')
export class ApplicationsController {
    constructor(private readonly applicationsService: ApplicationsService) { }

    @Post()
    create(@Body() createApplicationDto: CreateApplicationDto) {
        return this.applicationsService.create(createApplicationDto);
    }

    @Get()
    findAll() {
        return this.applicationsService.findAll();
    }

    @Get('job/:jobId')
    findByJobId(@Param('jobId') jobId: string) {
        return this.applicationsService.findByJobId(jobId);
    }
}
