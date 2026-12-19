// Cards only need the public fields, whether from Prisma or the preview snapshot.
export type PortfolioEntry<T> = Omit<T, 'createdAt' | 'updatedAt' | 'order'>;
