import * as productsRepository from './products.repository';
import * as storesRepository from '../stores/stores.repository';

export async function getProductsByStore(storeId: number) {
  return productsRepository.getProductsByStore(storeId);
}

export async function createProduct(
  userId: number,
  data: { name: string; description?: string; price: number; imageUrl?: string }
) {
  // El store solo puede crear productos en su propia tienda
  const store = await storesRepository.getStoreByUserId(userId);
  if (!store) throw new Error('No tienes tienda asociada');

  return productsRepository.createProduct({ storeId: store.id, ...data });
}