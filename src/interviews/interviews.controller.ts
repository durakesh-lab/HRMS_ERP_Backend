import { Controller, Get, Post, Body } from '@nestjs/common';
import { InterviewsService } from './interviews.service';
import { CreateInterviewDto } from './dto/create-interview.dto';

@Controller('interviews')
export class InterviewsController {
    constructor(private readonly interviewsService: InterviewsService) { }

    @Post()
    create(@Body() createInterviewDto: CreateInterviewDto) {
        return this.interviewsService.create(createInterviewDto);
    }

    @Get()
    findAll() {
        return this.interviewsService.findAll();
    }
}
