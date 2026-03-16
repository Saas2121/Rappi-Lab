export declare function getAllStores(): Promise<any[]>;
export declare function getStoreById(id: number): Promise<any>;
export declare function getMyStore(userId: number): Promise<any>;
export declare function toggleStoreStatus(storeId: number, userId: number, isOpen: boolean): Promise<any>;
