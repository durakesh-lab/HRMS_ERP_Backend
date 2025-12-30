import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Application, ApplicationDocument } from './schemas/application.schema';
import { CreateApplicationDto } from './dto/create-application.dto';

@Injectable()
export class ApplicationsService {
    constructor(
        @InjectModel(Application.name) private applicationModel: Model<ApplicationDocument>,
    ) { }

    async create(createApplicationDto: CreateApplicationDto): Promise<Application> {
        const createdApplication = new this.applicationModel(createApplicationDto);
        return createdApplication.save();
    }

    async findAll(): Promise<Application[]> {
        return this.applicationModel.find().exec();
    }

    async findByJobId(jobId: string): Promise<Application[]> {
        return this.applicationModel.find({ jobId }).exec();
    }
}
