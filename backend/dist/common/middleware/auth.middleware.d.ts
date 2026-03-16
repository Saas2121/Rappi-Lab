import { Request, ResponseToolkit } from '@hapi/hapi';
import { UserRole } from '../types';
export declare function authenticate(req: Request, h: ResponseToolkit): symbol | import("@hapi/hapi").ResponseObject;
export declare function requireRole(...roles: UserRole[]): (req: Request, h: ResponseToolkit) => symbol | import("@hapi/hapi").ResponseObject;
