import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type InterviewDocument = Interview & Document;

@Schema({ timestamps: true })
export class Interview {
    @Prop({ required: true })
    applicantName: string;

    @Prop({ required: true })
    jobTitle: string;

    @Prop({ required: true })
    type: string;

    @Prop({ required: true })
    date: Date;

    @Prop()
    notes: string;

    @Prop({ default: 'Scheduled' })
    status: string;
}

export const InterviewSchema = SchemaFactory.createForClass(Interview);
