import {
    IsEmail,
    IsEnum,
    IsNotEmpty,
    IsOptional,
    IsString,
    MinLength,
    ValidateIf,
    Matches,
} from 'class-validator';

export enum UserType {
    Employee = 'Employee',
    HR = 'HR',
}

export class SignupDto {
    @IsString()
    @IsNotEmpty()
    fullName: string;

    @IsString()
    @IsNotEmpty()
    username: string;

    @IsEmail()
    @IsNotEmpty()
    email: string;

    @IsNotEmpty()
    @Matches(/^[0-9+\-\s]+$/, { message: 'Phone must contain only numbers, +, -, and spaces' })
    phone: string;

    @IsString()
    @MinLength(6)
    password: string;

    @IsEnum(UserType)
    @IsNotEmpty()
    userType: UserType;

    // --- Employee Specific Fields ---
    @ValidateIf((o) => o.userType === UserType.Employee)
    @IsString()
    @IsNotEmpty()
    dob: string;

    @IsOptional()
    @IsString()
    industry: string; // Added industry field

    @ValidateIf((o) => o.userType === UserType.Employee)
    @IsString()
    @IsNotEmpty()
    experience: string;

    @ValidateIf((o) => o.userType === UserType.Employee)
    @IsString()
    @IsNotEmpty()
    skills: string;

    @IsOptional()
    resume: any; // Handled as file upload usually, simplified for DTO

    // --- HR Specific Fields ---
    @ValidateIf((o) => o.userType === UserType.HR)
    @IsString()
    @IsNotEmpty()
    companyName: string;

    @ValidateIf((o) => o.userType === UserType.HR)
    @IsString()
    @IsNotEmpty()
    jobTitle: string;

    @ValidateIf((o) => o.userType === UserType.HR)
    @IsString()
    @IsNotEmpty()
    department: string;
}
