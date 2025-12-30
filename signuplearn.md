# 📘 Learning Guide: Role-Based Signup API in NestJS

This guide explains **how to build** a smart signup system that enforces different rules for different users (Candidates vs. HR) and **why** we build it this way.

---

## 🧐 Purpose: Why do we need this?
In our HR Application, we have two distinct types of users:
1.  **Candidates**: People looking for jobs. They *must* provide skills, experience, and a date of birth.
2.  **HR**: People hiring. They *must* provide a company name and job title.

**The Problem:** If we just accept any data, a Candidate might forget their skills, or an HR might submit a fake job without a company name.
**The Solution:** We create a **Validate-First API**. The server checks "Who are you?" (Role) and then applies the specific rules for that role *before* doing any work.

---

## ⚙️ How It Works (The Flow)
Think of your API like a secure office building:

1.  **The Request (Visitor)**: A user sends their data (JSON) to the door.
2.  **Global Validation Pipe (Security Guard)**: The guard checks the visitor's ID (DTO) against the rulebook.
3.  **DTO (The Rulebook)**: This is where we write the rules.
    *   *If User is Candidate -> Must have Skills.*
    *   *If User is HR -> Must have Company Name.*
4.  **Controller (Receptionist)**: If the Guard says "OK", the Receptionist accepts the request.
5.  **Service (Worker)**: The worker actually saves the user to the database.

---

## 🚀 Step-by-Step Implementation

### Step 1: Install the Tools
We need two libraries that act as our rule checkers.
*   **class-validator**: Contains decorators like `@IsEmail`, `@IsString`.
*   **class-transformer**: Helps turn plain JSON into actual class objects so that validation works.
*   **mongoose, @nestjs/mongoose**: For MongoDB interaction.
*   **@nestjs/config**: To safely manage environment variables (like DB connections).
*   **bcryptjs**: To hash passwords for security.

```bash
npm install class-validator class-transformer @nestjs/mongoose mongoose @nestjs/config bcryptjs @types/bcryptjs
```

### Step 2: Create the "Rulebook" (DTO)
**File:** `src/auth/dto/signup.dto.ts`

This is the most critical part. We use a **Data Transfer Object (DTO)** to define what a valid request looks like.

**Key Concept: `@ValidateIf`**
This is our conditional logic. It reads: *"Only run the validation checks on this field IF the condition is true."*

```typescript
import {
    IsEmail,
    IsEnum,
    IsNotEmpty,
    IsOptional,
    IsString,
    MinLength,
    ValidateIf,
} from 'class-validator';

// 1. Define strict values for UserType so users can't send "Admin" or "SuperUser"
export enum UserType {
    CANDIDATE = 'Candidate',
    HR = 'HR',
}

export class SignupDto {
    // --- COMMON FIELDS (Everyone needs these) ---
    @IsString()
    @IsNotEmpty()
    fullName: string;

    @IsEmail()
    email: string;

    @IsString()
    @MinLength(6, { message: 'Password must be at least 6 characters long' })
    password: string;

    @IsEnum(UserType)
    userType: UserType;

    // --- CONDITIONAL FIELDS (The Smart Part) ---

    // 2. Read this as: "If the userType is CANDIDATE, then 'skills' must be a defined string."
    @ValidateIf((o) => o.userType === UserType.CANDIDATE)
    @IsString()
    @IsNotEmpty()
    skills: string;

    @ValidateIf((o) => o.userType === UserType.CANDIDATE)
    @IsString()
    @IsNotEmpty()
    experience: string;

    // 3. If User is HR, we demand company details. If User is Candidate, we ignore these.
    @ValidateIf((o) => o.userType === UserType.HR)
    @IsString()
    @IsNotEmpty()
    companyName: string;

    @ValidateIf((o) => o.userType === UserType.HR)
    @IsString()
    @IsNotEmpty()
    jobTitle: string;
}
```

### Step 3: Enable the "Security Guard" (Global Pipe)
**File:** `src/main.ts`

By default, NestJS doesn't use the DTO rules. We must tell it to "Guard" every endpoint globally.

```typescript
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // 4. This activates the validation globally
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true, // Strips away any extra fields not in the DTO (Security best practice)
    forbidNonWhitelisted: true, // Throw an error if someone sends extra fields
  }));
  
  await app.listen(3001);
}
bootstrap();
```

### Step 4: The Controller & Service
**File:** `src/auth/auth.controller.ts`

The Controller receives the **already validated** data. If validation failed in Step 3, the code inside `@Post` is ALL NEVER EXECUTED.

```typescript
@Post('signup')
signup(@Body() signupDto: SignupDto) {
  // If we reach here, we are 100% sure the data is valid!
  return this.authService.signup(signupDto);
}
```

### Step 5: Connecting to MongoDB (The Database)
**File:** `src/app.module.ts`

We need to connect our application to the MongoDB server strictly using environment variables.

1.  Create a `.env` file in the root: `MONGO_URI=mongodb://localhost:27017/hrms-erp-assistant`
2.  Import `MongooseModule` in `AppModule`.

```typescript
MongooseModule.forRootAsync({
  imports: [ConfigModule],
  useFactory: async (configService: ConfigService) => ({
    uri: configService.get<string>('MONGO_URI'),
  }),
  inject: [ConfigService],
}),
```

### Step 6: Creating the User Schema
**File:** `src/auth/schemas/user.schema.ts`

The DTO checks data *coming in*. The Schema checks data *being saved*. They should match.

```typescript
@Schema()
export class User {
  @Prop({ required: true })
  fullName: string;
  
  @Prop({ required: true })
  username: string;

  @Prop({ required: true, unique: true })
  email: string;
  
  @Prop()
  industry: string; // Don't forget fields like this!
}
export const UserSchema = SchemaFactory.createForClass(User);
```

### Step 7: Saving Data
**File:** `src/auth/auth.service.ts`

Finally, we inject the Model and save the data.

```typescript
constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) {}

import * as bcrypt from 'bcryptjs';

// ... class ...

async signup(signupDto: SignupDto) {
  // 1. Check duplicates (Only Email triggers conflict)
  const exists = await this.userModel.findOne({ email: signupDto.email });
  if (exists) throw new ConflictException('Email taken');

  // 2. Hash Password
  const hashedPassword = await bcrypt.hash(signupDto.password, 10);

  // 3. Save
  const newUser = new this.userModel({
    ...signupDto,
    password: hashedPassword,
  });
  return newUser.save();
}
```

---

## 🧪 How to Test It (Proof it Works)

1.  **Start your server**: `npm run start:dev`
2.  **Open Postman**.
3.  **Try to Cheat (The Failure Test)**:
    *   **Method**: `POST`
    *   **URL**: `http://localhost:3001/auth/signup`
    *   **Body**:
        ```json
        {
          "fullName": "Test User",
          "email": "test@test.com",
          "userType": "Candidate"
          // DO NOT include skills or experience
        }
        ```
    *   **Result**: You will get a `400 Bad Request` saying "skills should not be empty". 🛑

4.  **Follow the Rules (The Success Test)**:
    *   **Body**: Use the same JSON but add `"skills": "Java"` and `"experience": "2 years"`.
    *   **Result**: `201 Created` ✅

This ensures your database never gets incomplete or "dirty" data!
