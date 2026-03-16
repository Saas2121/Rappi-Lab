export interface CreateOrderDTO {
    storeId: number;
    deliveryAddress: string;
    paymentMethod: 'cash' | 'card';
    items: {
        productId: number;
        quantity: number;
    }[];
}
