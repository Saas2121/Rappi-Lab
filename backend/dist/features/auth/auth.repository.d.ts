import { RegisterDTO } from './auth.dto';
export declare function findUserByEmail(email: string): Promise<any>;
export declare function createUser(data: RegisterDTO & {
    hashedPassword: string;
}): Promise<any>;
export declare function createStore(userId: number, storeName: string): Promise<any>;
