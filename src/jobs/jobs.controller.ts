import { Controller, Get, Post, Body, Param, Delete, Put } from '@nestjs/common';
import { JobsService } from './jobs.service';

@Controller('jobs')
export class JobsController {
    constructor(private readonly jobsService: JobsService) { }

    @Get()
    findAll() {
        return this.jobsService.findAll();
    }

    @Post()
    create(@Body() job: any) {
        return this.jobsService.create(job);
    }

    @Put(':id')
    update(@Param('id') id: string, @Body() job: any) {
        return this.jobsService.update(id, job);
    }

    @Delete(':id')
    remove(@Param('id') id: string) {
        return this.jobsService.remove(id);
    }
}
