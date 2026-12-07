import { IsEmail, IsString, IsStrongPassword, Length, Matches, MaxLength } from 'class-validator';
export class UserSaveDto{
    @IsString()
    @Length(2,30)
    @Matches(/^[A-Za-z \-']+$/,
        {message: "Name should contain only capital case and lower case letters, whitespaces,dashes and apostrophes"}
    )
    name: string;
    @IsEmail()
    email: string;
    @MaxLength(20)
    @IsStrongPassword({
        minLength:12,
        minLowercase:2,
        minUppercase:2,
        minNumbers:2,
        minSymbols:1,
    })
    password: string;
    @Matches(/^\+\d+$/,{message: "The phone number is not valid"})
    phone: string;
}