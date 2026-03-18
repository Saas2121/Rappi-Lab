// ---- auth.dto.ts ----
import { UserRole } from '../../common/types';

export interface RegisterDTO {
  name:       string;
  email:      string;
  password:   string;
  role:       UserRole;
  storeName?: string;
}

export interface LoginDTO {
  email:    string;
  password: string;
}