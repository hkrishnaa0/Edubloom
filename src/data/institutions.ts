import type { Institution } from '@/lib/types';

export const institutions: Institution[] = [
  { id: 'grd', name: 'GRD Institute', address: '123 Main St', admins: ['admin-1'], teachers: ['teacher-1'], status: 'active' },
  { id: 'sample', name: 'Sample School', address: '456 Side Ave', admins: [], teachers: [], status: 'active' }
];
