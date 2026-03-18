import { Request, Response } from 'express';
import * as productsRepository from './products.repository';
import * as storesRepository from '../stores/stores.repository';

export async function getProductsByStore(req: Request, res: Response) {
  try {
    const products = await productsRepository.getProductsByStore(parseInt(req.params.id));
    res.json(products);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
}

export async function createProduct(req: Request, res: Response) {
  try {
    // El producto se crea en la tienda del usuario autenticado
    const store = await storesRepository.getStoreByUserId(req.user!.userId);
    if (!store) return res.status(404).json({ message: 'No tienes tienda asociada' });

    const product = await productsRepository.createProduct({
      storeId: store.id,
      ...req.body,
    });
    res.status(201).json(product);
  } catch (err: any) {
    res.status(400).json({ message: err.message });
  }
}