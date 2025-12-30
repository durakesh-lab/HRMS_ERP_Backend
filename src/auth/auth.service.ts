import { Injectable, Logger, ConflictException, UnauthorizedException, ForbiddenException } from '@nestjs/common';
import { SignupDto } from './dto/signup.dto';
import { LoginDto } from './dto/login.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from './schemas/user.schema';
import * as bcrypt from 'bcryptjs';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) { }

  async signup(signupDto: SignupDto) {
    this.logger.log(`New Signup Request: ${signupDto.userType}`);

    const existingUser = await this.userModel.findOne({ email: signupDto.email });
    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    const hashedPassword = await bcrypt.hash(signupDto.password, 10);
    const newUser = new this.userModel({
      ...signupDto,
      password: hashedPassword,
    });
    await newUser.save();

    // const tokens = await this.getTokens(newUser._id.toString(), newUser.username, newUser.userType);
    // await this.updateRefreshToken(newUser._id.toString(), tokens.refreshToken);

    return {
      message: 'User registered successfully',
      // ...tokens,
      user: {
        id: newUser._id,
        username: newUser.username,
        email: newUser.email,
        role: newUser.userType
      }
    };
  }

  async login(loginDto: LoginDto) {
    this.logger.log(`Attempting login for: ${loginDto.email} as ${loginDto.userType}`);

    const user = await this.userModel.findOne({ email: loginDto.email });
    if (!user) {
      this.logger.warn(`User not found: ${loginDto.email}`);
      throw new UnauthorizedException('Invalid credentials (User not found)');
    }

    const passwordMatches = await bcrypt.compare(loginDto.password, user.password);
    if (!passwordMatches) {
      this.logger.warn(`Password mismatch for: ${loginDto.email}`);
      throw new UnauthorizedException('Invalid credentials (Password mismatch)');
    }

    if (user.userType !== loginDto.userType) {
      this.logger.warn(`User type mismatch. Expected: ${user.userType}, Got: ${loginDto.userType}`);
      throw new UnauthorizedException(`Incorrect User Type. Registered as ${user.userType}, tried to login as ${loginDto.userType}`);
    }

    const tokens = await this.getTokens(user._id.toString(), user.username, user.userType);
    await this.updateRefreshToken(user._id.toString(), tokens.refreshToken);

    return {
      message: 'Login successful',
      ...tokens,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.userType
      }
    };
  }

  async logout(userId: string) {
    return this.userModel.findByIdAndUpdate(userId, { refreshToken: null });
  }

  async refreshTokens(userId: string, refreshToken: string) {
    const user = await this.userModel.findById(userId);
    if (!user || !user.refreshToken) throw new ForbiddenException('Access Denied');

    const refreshTokenMatches = await bcrypt.compare(refreshToken, user.refreshToken);
    if (!refreshTokenMatches) throw new ForbiddenException('Access Denied');

    const tokens = await this.getTokens(user._id.toString(), user.username, user.userType);
    await this.updateRefreshToken(user._id.toString(), tokens.refreshToken);
    return tokens;
  }

  async updateRefreshToken(userId: string, refreshToken: string) {
    const hashedRefreshToken = await bcrypt.hash(refreshToken, 10);
    await this.userModel.findByIdAndUpdate(userId, { refreshToken: hashedRefreshToken });
  }

  async getTokens(userId: string, username: string, userType: string) {
    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(
        { sub: userId, username, userType },
        {
          secret: this.configService.get<string>('JWT_ACCESS_SECRET') || 'access-secret',
          expiresIn: '15m',
        },
      ),
      this.jwtService.signAsync(
        { sub: userId, username, userType },
        {
          secret: this.configService.get<string>('JWT_REFRESH_SECRET') || 'refresh-secret',
          expiresIn: '7d',
        },
      ),
    ]);

    return {
      accessToken,
      refreshToken,
    };
  }
}
