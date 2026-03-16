export declare function getProductsByStore(storeId: number): Promise<any[]>;
export declare function getProductById(id: number): Promise<any>;
export declare function createProduct(data: {
    storeId: number;
    name: string;
    description?: string;
    price: number;
    imageUrl?: string;
}): Promise<any>;
