export type AuthTokenDto = {
  accessToken: string;
  expiresAt: string;
  userId: number;
  fullName: string;
  email: string;
  roles: string[];
};

export type UserDto = {
  id: number; employeeNo?: string; fullName: string; email: string; department?: string; createdAt: string;
};
export type CreateUserDto = { employeeNo?: string; fullName: string; email: string; department?: string; };
export type UpdateUserDto = CreateUserDto;

export type RoleDto = { id: number; name: string };
export type CreateRoleDto = { name: string };
export type UpdateRoleDto = CreateRoleDto;

// Receipt
export type ClaimReceiptDto = {
  id: number;
  fileName: string;
  filePath: string; 
  mimeType?: string;
  fileSizeBytes?: number;
  uploadedAt: string;
};

// Claim Item
export type ClaimItemDto = {
  id: number;
  itemDate: string;
  category: string;
  description?: string;
  amount: number;
};

export type ClaimDto = {
  id: number; employeeId: number; managerId?: number; title: string; description?: string;
  totalAmount: number; status: string; submittedAt?: string; decidedAt?: string;
  pdfPath?: string; createdAt: string; items: ClaimItemDto[];
};

export type PagedResult<T> = { data: T[]; page: number; limit: number; total: number };

export type LoginDto = { email: string; password: string };
export type RegisterDto = { fullName: string; email: string; password: string; employeeNo?: string; department?: string; roleIds?: number[] };
