import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Interview, InterviewDocument } from './schemas/interview.schema';
import { CreateInterviewDto } from './dto/create-interview.dto';

@Injectable()
export class InterviewsService {
    constructor(
        @InjectModel(Interview.name) private interviewModel: Model<InterviewDocument>,
    ) { }

    async create(createInterviewDto: CreateInterviewDto): Promise<Interview> {
        const createdInterview = new this.interviewModel(createInterviewDto);
        return createdInterview.save();
    }

    async findAll(): Promise<Interview[]> {
        return this.interviewModel.find().exec();
    }
}
