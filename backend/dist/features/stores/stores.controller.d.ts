import { Request, ResponseToolkit } from '@hapi/hapi';
export declare function getAllStoresHandler(req: Request, h: ResponseToolkit): Promise<import("@hapi/hapi").ResponseObject>;
export declare function getStoreByIdHandler(req: Request, h: ResponseToolkit): Promise<import("@hapi/hapi").ResponseObject>;
export declare function getMyStoreHandler(req: Request, h: ResponseToolkit): Promise<import("@hapi/hapi").ResponseObject>;
export declare function toggleStoreStatusHandler(req: Request, h: ResponseToolkit): Promise<import("@hapi/hapi").ResponseObject>;
