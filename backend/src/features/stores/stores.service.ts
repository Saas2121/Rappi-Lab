import * as storesRepository from './stores.repository';

export async function getAllStores() {
  return storesRepository.getAllStores();
}

export async function getStoreById(id: number) {
  const store = await storesRepository.getStoreById(id);
  if (!store) throw new Error('Tienda no encontrada');
  return store;
}

export async function getMyStore(userId: number) {
  const store = await storesRepository.getStoreByUserId(userId);
  if (!store) throw new Error('No tienes tienda asociada');
  return store;
}

export async function toggleStoreStatus(storeId: number, userId: number, isOpen: boolean) {
  // Verificar que la tienda pertenece al usuario
  const store = await storesRepository.getStoreByUserId(userId);
  if (!store || store.id !== storeId) {
    throw new Error('No tienes permiso para modificar esta tienda');
  }
  return storesRepository.updateStoreStatus(storeId, isOpen);
}