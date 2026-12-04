export interface Category {
  title: string;
  slug: string; // ✅ normalized string
}

export interface Author {
  name?: string;
  image?: any; // Sanity image object
}

export interface Post {
  _id: string;
  title: string;
  slug: string; // ✅ normalized string
  excerpt?: string;
  mainImage?: any; // Sanity image object
  author?: Author;
  publishedAt?: string;
  categories?: Category[];
}
