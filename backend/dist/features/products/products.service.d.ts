export declare function getProductsByStore(storeId: number): Promise<any[]>;
export declare function createProduct(userId: number, data: {
    name: string;
    description?: string;
    price: number;
    imageUrl?: string;
}): Promise<any>;
