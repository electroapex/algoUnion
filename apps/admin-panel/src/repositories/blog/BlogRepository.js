import { GetBlogPostsRepository } from "./get_posts/GetBlogPostsRepository.js";
import { GetBlogPostByIdRepository } from "./get_post_by_id/GetBlogPostByIdRepository.js";
import { CreateBlogPostRepository } from "./create_post/CreateBlogPostRepository.js";
import { UpdateBlogPostRepository } from "./update_post/UpdateBlogPostRepository.js";
import { DeleteBlogPostRepository } from "./delete_post/DeleteBlogPostRepository.js";
import { GetBlogStatsRepository } from "./get_blog_stats/GetBlogStatsRepository.js";

/**
 * BlogRepository handles querying and updating blog articles by executing REST API requests.
 * Wraps individual BaseRepository executions in Promise interfaces.
 */
export class BlogRepository {
  /**
   * Fetches all blog posts from the backend.
   * @param {object} params Query parameters like page, limit, sortBy, order, q, etc.
   * @returns {Promise<any>}
   */
  async getPosts(params = {}) {
    return new Promise((resolve, reject) => {
      new GetBlogPostsRepository(params)
        .addOnSuccessListener(resolve)
        .addOnFailureListener(reject)
        .addOnServerExceptionListener(reject)
        .execute();
    });
  }

  /**
   * Fetches a single blog post by ID from the backend.
   * @param {string} id Unique identifier of the blog post.
   * @returns {Promise<import("../types").BlogPost | null>}
   */
  async getPostById(id) {
    return new Promise((resolve, reject) => {
      new GetBlogPostByIdRepository(id)
        .addOnSuccessListener(resolve)
        .addOnFailureListener((err) => {
          if (err && err.response?.status === 404) {
            resolve(null);
          } else {
            reject(err);
          }
        })
        .addOnServerExceptionListener((err) => {
          if (err && err.response?.status === 404) {
            resolve(null);
          } else {
            reject(err);
          }
        })
        .execute();
    });
  }

  /**
   * Sends a payload to create a new blog article.
   * @param {object} post The blog post details.
   * @returns {Promise<import("../types").BlogPost>}
   */
  async createPost(post) {
    return new Promise((resolve, reject) => {
      new CreateBlogPostRepository(post)
        .addOnSuccessListener(resolve)
        .addOnFailureListener(reject)
        .addOnServerExceptionListener(reject)
        .execute();
    });
  }

  /**
   * Updates fields of a specific blog article.
   * @param {string} id Target blog post identifier.
   * @param {object} post Map of updated attributes.
   * @returns {Promise<import("../types").BlogPost>}
   */
  async updatePost(id, post) {
    return new Promise((resolve, reject) => {
      new UpdateBlogPostRepository(id, post)
        .addOnSuccessListener(resolve)
        .addOnFailureListener(reject)
        .addOnServerExceptionListener(reject)
        .execute();
    });
  }

  /**
   * Deletes a specific blog article from the database.
   * @param {string} id Target blog post identifier.
   * @returns {Promise<void>}
   */
  async deletePost(id) {
    return new Promise((resolve, reject) => {
      new DeleteBlogPostRepository(id)
        .addOnSuccessListener(() => resolve())
        .addOnFailureListener(reject)
        .addOnServerExceptionListener(reject)
        .execute();
    });
  }

  /**
   * Fetches accumulative view counts and drafting totals.
   * @returns {Promise<object>}
   */
  async getBlogStats() {
    return new Promise((resolve, reject) => {
      new GetBlogStatsRepository()
        .addOnSuccessListener(resolve)
        .addOnFailureListener(reject)
        .addOnServerExceptionListener(reject)
        .execute();
    });
  }
}
