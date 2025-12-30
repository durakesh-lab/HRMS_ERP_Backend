import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { UserType } from '../dto/signup.dto';

export type UserDocument = User & Document;

@Schema({ timestamps: true })
export class User {
    @Prop({ required: true })
    fullName: string;

    @Prop({ required: true })
    username: string;

    @Prop({ required: true, unique: true })
    email: string;

    @Prop({ required: true })
    phone: string;

    @Prop({ required: true })
    password: string;

    @Prop({ required: true, enum: UserType })
    userType: UserType;

    // Added industry field to match frontend requirements
    @Prop()
    industry: string;

    // --- Candidate Fields ---
    @Prop()
    dob: string;

    @Prop()
    experience: string;

    @Prop()
    skills: string;

    // --- HR Fields ---
    @Prop()
    companyName: string;

    @Prop()
    jobTitle: string;

    @Prop()
    department: string;

    @Prop()
    refreshToken: string;
}

export const UserSchema = SchemaFactory.createForClass(User);
