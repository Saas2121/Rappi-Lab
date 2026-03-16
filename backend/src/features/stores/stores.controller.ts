import { Request, ResponseToolkit } from '@hapi/hapi';
import * as storesService from './stores.service';

export async function getAllStoresHandler(req: Request, h: ResponseToolkit) {
  try {
    const stores = await storesService.getAllStores();
    return h.response(stores).code(200);
  } catch (err: any) {
    return h.response({ message: err.message }).code(500);
  }
}

export async function getStoreByIdHandler(req: Request, h: ResponseToolkit) {
  try {
    const id = parseInt(req.params.id);
    const store = await storesService.getStoreById(id);
    return h.response(store).code(200);
  } catch (err: any) {
    return h.response({ message: err.message }).code(404);
  }
}

export async function getMyStoreHandler(req: Request, h: ResponseToolkit) {
  try {
    const user = (req.auth.credentials as any).user;
    const store = await storesService.getMyStore(user.userId);
    return h.response(store).code(200);
  } catch (err: any) {
    return h.response({ message: err.message }).code(404);
  }
}

export async function toggleStoreStatusHandler(req: Request, h: ResponseToolkit) {
  try {
    const user = (req.auth.credentials as any).user;
    const storeId = parseInt(req.params.id);
    const { isOpen } = req.payload as { isOpen: boolean };
    const store = await storesService.toggleStoreStatus(storeId, user.userId, isOpen);
    return h.response(store).code(200);
  } catch (err: any) {
    return h.response({ message: err.message }).code(400);
  }
}