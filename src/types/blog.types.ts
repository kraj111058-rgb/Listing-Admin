import type { BlogAuthorStatus, BlogCategoryStatus, BlogStatus } from "@/enums";
import type { BlogCategoryFormValues } from "@/schemas";
import type { PaginatedResponse, PaginationParams } from "./common.types";

// Blogs-Category

export type CreateBlogCategoryPayload = BlogCategoryFormValues;
export type UpdateBlogCategoryPayload = Partial<CreateBlogCategoryPayload>;

export interface BlogCategoryQueryParams {
  page?: number
  pageLimit?: number
  search?: string
  status?: string
}

export interface BlogCategoryData {
  id: string
  name: string
  slug: string
  status: BlogCategoryStatus
  created_at: string
  updated_at: string
  blogs?: { count: number }[]
}

export type BlogCategoryResponse= PaginatedResponse<BlogCategoryData>;

// Blog Authors

export interface BlogAuthorData {
  id: string
  name: string
  role: string
  about: string | null
  avatar: string
  instagram: string | null
  facebook: string | null
  twitter: string | null
  linkedin: string | null
  status: BlogAuthorStatus
  created_at: string
  updated_at: string
  blogs?: { count: number }[]
}

export type CreateBlogAuthorPayload = Omit<
  BlogAuthorData,
  "id" | "created_at" | "updated_at" | "blogs"
>;

export type UpdateBlogAuthorPayload = Partial<CreateBlogAuthorPayload>;

export interface BlogAuthorQueryParams extends PaginationParams {
  search?: string
  status?: string
}

export type BlogAuthorResponse = PaginatedResponse<BlogAuthorData>;

// Blogs

export interface BlogPostQueryParams {
  page?: number
  pageLimit?: number
  search?: string
  status?: string
}

export interface BlogStatsData {
  total: number
  published: number
  draft: number
}

export interface BlogPostData {
  id: string
  title: string
  slug: string
  category_id: string
  author_id: string
  tags: string[]
  image: string
  excerpt: string
  content: string
  meta_title: string | null
  meta_description: string | null
  meta_keywords: string | null
  views: number
  status: BlogStatus
  published_at: string | null
  created_at: string
  updated_at: string
}

export type CreateBlogPostPayload = Omit<
  BlogPostData,
  "id" | "views" | "created_at" | "updated_at"
>;
export type UpdateBlogPostPayload = Partial<CreateBlogPostPayload>;

export interface BlogPostDataWithCategory extends BlogPostData {
  category?: BlogCategoryData | null
  author_profile?: BlogAuthorData | null
}

export type BlogPostResponse = PaginatedResponse<BlogPostDataWithCategory>;
