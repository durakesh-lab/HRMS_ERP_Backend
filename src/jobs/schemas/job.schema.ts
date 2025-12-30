import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type JobDocument = Job & Document;

@Schema({
    toJSON: {
        virtuals: true,
        transform: function (doc, ret: any) {
            ret.id = ret._id;
            delete ret._id;
            delete ret.__v;
        },
    },
})
export class Job {
    @Prop({ required: true })
    title: string;

    @Prop({ default: 'Tech Corp' })
    company: string;

    @Prop({ required: true })
    department: string;

    @Prop({ required: true })
    location: string;

    @Prop({ required: true })
    type: string;

    @Prop({ required: true })
    salary: string;

    @Prop({ required: true })
    description: string;

    @Prop()
    skills: string;

    @Prop()
    requirements: string;

    @Prop({ default: Date.now })
    posted: Date;

    @Prop({ default: 0 })
    applicants: number;

    @Prop({ default: 'Active' })
    status: string;
}

export const JobSchema = SchemaFactory.createForClass(Job);
