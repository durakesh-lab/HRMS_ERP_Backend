import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type ApplicationDocument = Application & Document;

@Schema({ timestamps: true })
export class Application {
    @Prop({ required: true })
    jobId: string;

    @Prop({ required: true })
    candidateName: string;

    @Prop({ required: true })
    candidateEmail: string;

    @Prop()
    resumeUrl: string;

    @Prop({ default: 'Applied' })
    status: string;
}

export const ApplicationSchema = SchemaFactory.createForClass(Application);
