import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Job, JobDocument } from './schemas/job.schema';

@Injectable()
export class JobsService {
    constructor(@InjectModel(Job.name) private jobModel: Model<JobDocument>) { }

    async findAll(): Promise<Job[]> {
        return this.jobModel.find().exec();
    }

    async create(createJobDto: any): Promise<Job> {
        const newJob = new this.jobModel(createJobDto);
        return newJob.save();
    }

    async update(id: string, updateJobDto: any): Promise<Job | null> {
        return this.jobModel.findByIdAndUpdate(id, updateJobDto, { new: true }).exec();
    }

    async remove(id: string): Promise<any> {
        return this.jobModel.findByIdAndDelete(id).exec();
    }
}
