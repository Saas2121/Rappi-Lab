import { RegisterDTO, LoginDTO } from './auth.dto';
export declare function register(data: RegisterDTO): Promise<any>;
export declare function login(data: LoginDTO): Promise<{
    token: string;
    user: {
        id: any;
        name: any;
        email: any;
        role: any;
    };
}>;
