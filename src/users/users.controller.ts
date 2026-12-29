import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { UserId } from '../common/user-id.decorator.js';
import { LoginDto } from './login.dto.js';
import { RegisterDto, SocialLoginDto } from './register.dto.js';
import { ResetPasswordDto } from './reset-password.dto.js';
import { UpdateProfileDto } from './update-profile.dto.js';
import { UsersService } from './users.service.js';

@Controller('users')
export class UsersController {
    constructor(private readonly usersService: UsersService) {}

    @Post('register')
    register(@Body() dto: RegisterDto) {
        return this.usersService.register(dto);
    }

    @Post('login')
    login(@Body() dto: LoginDto) {
        return this.usersService.login(dto);
    }

    @Post('social/google')
    google(@Body() dto: SocialLoginDto) {
        return this.usersService.socialLogin('google', dto);
    }

    @Post('social/apple')
    apple(@Body() dto: SocialLoginDto) {
        return this.usersService.socialLogin('apple', dto);
    }

    @Post('reset-password')
    resetPassword(@Body() dto: ResetPasswordDto) {
        return this.usersService.resetPassword(dto.email);
    }

    @Patch('profile')
    updateProfile(@UserId() userId: number, @Body() dto: UpdateProfileDto) {
        return this.usersService.updateProfile(userId, dto);
    }

    @Get()
    getAllUsers() {
        return this.usersService.getAllUsers();
    }

    @Get(':email')
    getUserByEmail(@Param('email') email: string) {
        return this.usersService.getUserByEmail(email);
    }
}
