import { Request, Response } from 'express';
import * as storesRepository from './stores.repository';

export async function getAllStores(req: Request, res: Response) {
  try {
    const stores = await storesRepository.getAllStores();
    res.json(stores);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
}

export async function getStoreById(req: Request, res: Response) {
  try {
    const store = await storesRepository.getStoreById(parseInt(req.params.id));
    if (!store) return res.status(404).json({ message: 'Tienda no encontrada' });
    res.json(store);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
}

export async function getMyStore(req: Request, res: Response) {
  try {
    const store = await storesRepository.getStoreByUserId(req.user!.userId);
    if (!store) return res.status(404).json({ message: 'No tienes tienda asociada' });
    res.json(store);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
}

export async function toggleStoreStatus(req: Request, res: Response) {
  try {
    const myStore = await storesRepository.getStoreByUserId(req.user!.userId);
    if (!myStore || myStore.id !== parseInt(req.params.id)) {
      return res.status(403).json({ message: 'No tienes permiso para modificar esta tienda' });
    }
    const updated = await storesRepository.updateStoreStatus(myStore.id, req.body.isOpen);
    res.json(updated);
  } catch (err: any) {
    res.status(400).json({ message: err.message });
  }
}