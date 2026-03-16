import { Request, ResponseToolkit } from '@hapi/hapi';
import * as productsService from './products.service';

export async function getProductsByStoreHandler(req: Request, h: ResponseToolkit) {
  try {
    const storeId = parseInt(req.params.id);
    const products = await productsService.getProductsByStore(storeId);
    return h.response(products).code(200);
  } catch (err: any) {
    return h.response({ message: err.message }).code(500);
  }
}

export async function createProductHandler(req: Request, h: ResponseToolkit) {
  try {
    const user = (req.auth.credentials as any).user;
    const product = await productsService.createProduct(user.userId, req.payload as any);
    return h.response(product).code(201);
  } catch (err: any) {
    return h.response({ message: err.message }).code(400);
  }
}