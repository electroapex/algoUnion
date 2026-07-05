import { GetHeroSectionRepository } from "./get_hero_section/GetHeroSectionRepository.js";
import { UpdateHeroSectionRepository } from "./update_hero_section/UpdateHeroSectionRepository.js";
import { GetSectionsRepository } from "./get_sections/GetSectionsRepository.js";
import { UpdateSectionStatusRepository } from "./update_section_status/UpdateSectionStatusRepository.js";
import { GetMediaItemsRepository } from "./get_media_items/GetMediaItemsRepository.js";
import { GetSeoMetaRepository } from "./get_seo_meta/GetSeoMetaRepository.js";
import { UpdateSeoMetaRepository } from "./update_seo_meta/UpdateSeoMetaRepository.js";

/**
 * WebsiteContentRepository manages marketing site copywriting, SEO tags, and page layout by calling API endpoints.
 * Wraps individual BaseRepository executions in Promise interfaces.
 */
export class WebsiteContentRepository {
  /**
   * Retrieves page hero details (headline, subhead, CTA label/link, stats toggle).
   * @returns {Promise<import("../types").HeroSectionConfig>}
   */
  async getHeroSection() {
    return new Promise((resolve, reject) => {
      new GetHeroSectionRepository()
        .addOnSuccessListener(resolve)
        .addOnFailureListener(reject)
        .addOnServerExceptionListener(reject)
        .execute();
    });
  }

  /**
   * Updates page hero configuration.
   * @param {import("../types").HeroSectionConfig} config The new hero configuration.
   * @returns {Promise<import("../types").HeroSectionConfig>}
   */
  async updateHeroSection(config) {
    return new Promise((resolve, reject) => {
      new UpdateHeroSectionRepository(config)
        .addOnSuccessListener(resolve)
        .addOnFailureListener(reject)
        .addOnServerExceptionListener(reject)
        .execute();
    });
  }

  /**
   * Retrieves visibility flags for marketing page sections.
   * @returns {Promise<import("../types").WebsiteSectionStatus[]>}
   */
  async getSections() {
    return new Promise((resolve, reject) => {
      new GetSectionsRepository()
        .addOnSuccessListener(resolve)
        .addOnFailureListener(reject)
        .addOnServerExceptionListener(reject)
        .execute();
    });
  }

  /**
   * Toggles visibility flags for a section.
   * @param {string} name The section track name.
   * @param {boolean} enabled Set true to render, false to hide.
   * @returns {Promise<import("../types").WebsiteSectionStatus>}
   */
  async updateSectionStatus(name, enabled) {
    return new Promise((resolve, reject) => {
      new UpdateSectionStatusRepository(name, enabled)
        .addOnSuccessListener(resolve)
        .addOnFailureListener(reject)
        .addOnServerExceptionListener(reject)
        .execute();
    });
  }

  /**
   * Retrieves uploaded media catalog logs.
   * @returns {Promise<import("../types").MediaItem[]>}
   */
  async getMediaItems() {
    return new Promise((resolve, reject) => {
      new GetMediaItemsRepository()
        .addOnSuccessListener(resolve)
        .addOnFailureListener(reject)
        .addOnServerExceptionListener(reject)
        .execute();
    });
  }

  /**
   * Retrieves search engine configuration details (meta title, description, OG image).
   * @returns {Promise<import("../types").SeoMetaConfig>}
   */
  async getSeoMeta() {
    return new Promise((resolve, reject) => {
      new GetSeoMetaRepository()
        .addOnSuccessListener(resolve)
        .addOnFailureListener(reject)
        .addOnServerExceptionListener(reject)
        .execute();
    });
  }

  /**
   * Updates search engine configuration.
   * @param {import("../types").SeoMetaConfig} config The updated meta configuration.
   * @returns {Promise<import("../types").SeoMetaConfig>}
   */
  async updateSeoMeta(config) {
    return new Promise((resolve, reject) => {
      new UpdateSeoMetaRepository(config)
        .addOnSuccessListener(resolve)
        .addOnFailureListener(reject)
        .addOnServerExceptionListener(reject)
        .execute();
    });
  }
}
