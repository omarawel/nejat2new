import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  const spec = {
    openapi: '3.1.0',
    info: {
      title: 'Nejat Pro Content & Daily Publishing REST API',
      version: '1.3.0',
      description:
        'Scoped REST API for Nejat Pro editorial, daily publishing, and design workflows (designed for autonomous agents such as Muse and Nejat Design). Grants full publishing & media attachment access to: (1) SEO Blog posts, News, FAQs, and Khutbah articles (`/content`, automatically indexed in `sitemap.xml`), (2) Daily content (`/content/daily`: Hadith of the Day, Verse of the Day, Post about the Prophet, Daily Quotes, Ramadan daily verse/hadith — all supporting `image_url` / `cover_image_url` / `image_alt`), (3) Weekly Khutbah highlight (`/content/khutbah-weekly`, including `PATCH` for attaching images), and (4) Media uploads (`/media`). Requires HTTPS (outside localhost) and an API key sent via `X-API-Key` or `Authorization: Bearer <key>`. Keys are strictly restricted to content, daily publishing, and media endpoints — never users, accounts, billing, push schedules, or admin settings.',
    },
    servers: [
      {
        url: 'https://www.nejatpro.com/api',
        description: 'Production (nejatpro.com)',
      },
      {
        url: 'https://ais-pre-qzbjjrfwn5zztbsknsvprj-198630366679.europe-west2.run.app/api',
        description: 'Staging / Preview',
      },
    ],
    security: [{ ApiKeyHeader: [] }, { BearerAuth: [] }],
    tags: [
      {
        name: 'Content',
        description:
          'Create, read, update, publish, unpublish, and delete SEO editorial posts (blog, news, faq, khutbah). Published posts are automatically included in sitemap.xml.',
      },
      {
        name: 'Daily',
        description:
          'Publish and manage bilingual (DE + EN) daily posts: Hadith of the Day (`hadith`), Verse of the Day (`verse`), Post about the Prophet (`prophet-post`), Daily Quotes (`quote`), and Ramadan daily posts (`ramadan-verse`, `ramadan-hadith`).',
      },
      {
        name: 'Khutbah',
        description:
          'Read and update the featured Weekly Jumu’ah Khutbah shown on `/khutbah-of-the-week`.',
      },
      {
        name: 'Media',
        description: 'Upload cover/inline images (JPG, PNG, WebP, max 10 MB).',
      },
    ],
    components: {
      securitySchemes: {
        ApiKeyHeader: {
          type: 'apiKey',
          in: 'header',
          name: 'X-API-Key',
          description:
            'API key generated in the Nejat Pro Admin Panel (`/admin/api-keys`). Prefix: `njp_`.',
        },
        BearerAuth: {
          type: 'http',
          scheme: 'bearer',
          description: 'Alternative auth header: `Authorization: Bearer njp_...`.',
        },
      },
      schemas: {
        ContentType: {
          type: 'string',
          enum: ['blog', 'news', 'faq', 'khutbah'],
        },
        DailyContentType: {
          type: 'string',
          enum: ['hadith', 'verse', 'prophet-post', 'quote', 'ramadan-verse', 'ramadan-hadith'],
        },
        Language: {
          type: 'string',
          enum: ['de', 'en'],
        },
        Status: {
          type: 'string',
          enum: ['draft', 'published'],
          default: 'draft',
        },
        BodyFormat: {
          type: 'string',
          enum: ['markdown', 'html'],
        },
        ContentItem: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            type: { $ref: '#/components/schemas/ContentType' },
            title: { type: 'string' },
            slug: { type: 'string' },
            excerpt: { type: 'string' },
            body: {
              type: 'string',
              description:
                'Sanitized Markdown or HTML. Arabic/RTL text is supported natively (`dir="auto"`).',
            },
            body_format: { $ref: '#/components/schemas/BodyFormat' },
            author: { type: 'string' },
            speaker: { type: ['string', 'null'] },
            cover_image_url: { type: ['string', 'null'], format: 'uri' },
            image_url: {
              type: ['string', 'null'],
              format: 'uri',
              description: 'Alias of `cover_image_url` (always returned with identical value).',
            },
            image_alt: { type: ['string', 'null'], maxLength: 300 },
            category: { type: ['string', 'null'] },
            tags: { type: 'array', items: { type: 'string' } },
            language: { $ref: '#/components/schemas/Language' },
            translation_group_id: { type: ['string', 'null'] },
            status: { $ref: '#/components/schemas/Status' },
            seo_title: { type: ['string', 'null'] },
            meta_description: { type: ['string', 'null'] },
            sources: {
              type: 'array',
              items: { type: 'string' },
              description:
                'Structured religious or academic citations (e.g., "Sahih al-Bukhari 13", "Koran 2:255").',
            },
            published_at: { type: ['string', 'null'], format: 'date-time' },
            created_at: { type: 'string', format: 'date-time' },
            updated_at: { type: 'string', format: 'date-time' },
            public_url: { type: 'string', format: 'uri' },
          },
        },
        CreateContentRequest: {
          type: 'object',
          required: ['title', 'body'],
          properties: {
            type: { $ref: '#/components/schemas/ContentType', default: 'blog' },
            title: { type: 'string', minLength: 2, maxLength: 300 },
            slug: {
              type: 'string',
              maxLength: 200,
              description: 'Optional. Auto-generated and deduplicated from title if omitted.',
            },
            excerpt: { type: 'string', maxLength: 1000 },
            body: { type: 'string', minLength: 1, maxLength: 200000 },
            body_format: {
              $ref: '#/components/schemas/BodyFormat',
              description: 'Optional. Auto-detected if omitted.',
            },
            author: { type: 'string', maxLength: 150 },
            speaker: {
              type: ['string', 'null'],
              maxLength: 200,
              description: 'Optional preacher/speaker name for khutbah posts.',
            },
            cover_image_url: {
              type: ['string', 'null'],
              format: 'uri',
              description: 'HTTPS image URL (e.g. returned by `POST /api/media`). Alias: `image_url`.',
            },
            image_url: {
              type: ['string', 'null'],
              format: 'uri',
              description: 'Alias of `cover_image_url` (HTTPS URL, max 2000 chars).',
            },
            image_alt: { type: ['string', 'null'], maxLength: 300 },
            category: { type: ['string', 'null'], maxLength: 100 },
            tags: { type: 'array', maxItems: 20, items: { type: 'string' } },
            language: { $ref: '#/components/schemas/Language', default: 'de' },
            translation_group_id: {
              type: ['string', 'null'],
              maxLength: 128,
              description: 'Shared ID linking DE and EN translations.',
            },
            status: { $ref: '#/components/schemas/Status', default: 'draft' },
            seo_title: { type: ['string', 'null'], maxLength: 160 },
            meta_description: { type: ['string', 'null'], maxLength: 320 },
            sources: { type: 'array', maxItems: 30, items: { type: 'string' } },
            published_at: { type: ['string', 'null'], format: 'date-time' },
          },
        },
        UpdateContentRequest: {
          type: 'object',
          properties: {
            type: { $ref: '#/components/schemas/ContentType' },
            title: { type: 'string', minLength: 2, maxLength: 300 },
            slug: { type: 'string', maxLength: 200 },
            excerpt: { type: 'string', maxLength: 1000 },
            body: { type: 'string', minLength: 1, maxLength: 200000 },
            body_format: { $ref: '#/components/schemas/BodyFormat' },
            author: { type: 'string', maxLength: 150 },
            speaker: { type: ['string', 'null'], maxLength: 200 },
            cover_image_url: {
              type: ['string', 'null'],
              format: 'uri',
              description: 'HTTPS image URL (set `null` or `""` to remove). Alias: `image_url`.',
            },
            image_url: {
              type: ['string', 'null'],
              format: 'uri',
              description: 'Alias of `cover_image_url`.',
            },
            image_alt: { type: ['string', 'null'], maxLength: 300 },
            category: { type: ['string', 'null'], maxLength: 100 },
            tags: { type: 'array', maxItems: 20, items: { type: 'string' } },
            language: { $ref: '#/components/schemas/Language' },
            translation_group_id: { type: ['string', 'null'], maxLength: 128 },
            status: { $ref: '#/components/schemas/Status' },
            seo_title: { type: ['string', 'null'], maxLength: 160 },
            meta_description: { type: ['string', 'null'], maxLength: 320 },
            sources: { type: 'array', maxItems: 30, items: { type: 'string' } },
            published_at: { type: ['string', 'null'], format: 'date-time' },
          },
        },
        DailyContentItem: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            type: { $ref: '#/components/schemas/DailyContentType' },
            publish_date: { type: 'string', format: 'date', example: '2027-01-02' },
            publish_at: { type: 'string', format: 'date-time' },
            arabic: { type: ['string', 'null'] },
            text_de: { type: 'string' },
            text_en: { type: 'string' },
            surah_de: { type: ['string', 'null'] },
            surah_en: { type: ['string', 'null'] },
            reference: { type: ['string', 'null'] },
            author_de: { type: ['string', 'null'] },
            author_en: { type: ['string', 'null'] },
            title_de: { type: ['string', 'null'] },
            title_en: { type: ['string', 'null'] },
            content_de: { type: ['string', 'null'] },
            content_en: { type: ['string', 'null'] },
            source_de: { type: ['string', 'null'] },
            source_en: { type: ['string', 'null'] },
            image_url: {
              type: ['string', 'null'],
              format: 'uri',
              description: 'Attached HTTPS artwork/card image URL (identical to `cover_image_url`).',
            },
            cover_image_url: {
              type: ['string', 'null'],
              format: 'uri',
              description: 'Alias of `image_url`.',
            },
            image_alt: { type: ['string', 'null'], maxLength: 300 },
            created_at: { type: 'string', format: 'date-time' },
            updated_at: { type: 'string', format: 'date-time' },
            public_url: { type: 'string', format: 'uri' },
          },
        },
        CreateDailyContentRequest: {
          type: 'object',
          required: ['type'],
          description:
            'Publish a bilingual (DE + EN) daily entry. For hadith/verse/quote/ramadan-*, provide `text_de` and `text_en` (plus optional `arabic`, `reference`, `author_de`/`author_en` or `surah_de`/`surah_en`, `image_url`/`cover_image_url`, `image_alt`). For `prophet-post`, provide `title_de`, `title_en`, `content_de`, `content_en` (and optional `source_de`/`source_en`, `image_url`/`cover_image_url`, `image_alt`). Defaults to today and replaces an existing entry for the same date unless `replace_existing_for_date: false`.',
          properties: {
            type: { $ref: '#/components/schemas/DailyContentType' },
            publish_date: {
              type: 'string',
              format: 'date',
              description: 'Optional YYYY-MM-DD date. Defaults to today (UTC).',
            },
            replace_existing_for_date: {
              type: 'boolean',
              default: true,
              description: 'If true, updates an existing entry for the same type and calendar day.',
            },
            arabic: { type: ['string', 'null'], maxLength: 6000 },
            text_de: { type: ['string', 'null'], maxLength: 6000 },
            text_en: { type: ['string', 'null'], maxLength: 6000 },
            surah_de: { type: ['string', 'null'], maxLength: 200 },
            surah_en: { type: ['string', 'null'], maxLength: 200 },
            reference: { type: ['string', 'null'], maxLength: 300 },
            author_de: { type: ['string', 'null'], maxLength: 200 },
            author_en: { type: ['string', 'null'], maxLength: 200 },
            title_de: { type: ['string', 'null'], maxLength: 300 },
            title_en: { type: ['string', 'null'], maxLength: 300 },
            content_de: { type: ['string', 'null'], maxLength: 12000 },
            content_en: { type: ['string', 'null'], maxLength: 12000 },
            source_de: { type: ['string', 'null'], maxLength: 300 },
            source_en: { type: ['string', 'null'], maxLength: 300 },
            image_url: {
              type: ['string', 'null'],
              format: 'uri',
              description: 'Optional HTTPS artwork/cover image URL (e.g. from `POST /api/media`). Alias: `cover_image_url`.',
            },
            cover_image_url: {
              type: ['string', 'null'],
              format: 'uri',
              description: 'Alias of `image_url`.',
            },
            image_alt: { type: ['string', 'null'], maxLength: 300 },
          },
        },
        UpdateDailyContentRequest: {
          type: 'object',
          properties: {
            publish_date: { type: 'string', format: 'date' },
            arabic: { type: ['string', 'null'], maxLength: 6000 },
            text_de: { type: ['string', 'null'], maxLength: 6000 },
            text_en: { type: ['string', 'null'], maxLength: 6000 },
            surah_de: { type: ['string', 'null'], maxLength: 200 },
            surah_en: { type: ['string', 'null'], maxLength: 200 },
            reference: { type: ['string', 'null'], maxLength: 300 },
            author_de: { type: ['string', 'null'], maxLength: 200 },
            author_en: { type: ['string', 'null'], maxLength: 200 },
            title_de: { type: ['string', 'null'], maxLength: 300 },
            title_en: { type: ['string', 'null'], maxLength: 300 },
            content_de: { type: ['string', 'null'], maxLength: 12000 },
            content_en: { type: ['string', 'null'], maxLength: 12000 },
            source_de: { type: ['string', 'null'], maxLength: 300 },
            source_en: { type: ['string', 'null'], maxLength: 300 },
            image_url: {
              type: ['string', 'null'],
              format: 'uri',
              description: 'Optional HTTPS artwork/cover image URL (set `null` or `""` to clear). Alias: `cover_image_url`.',
            },
            cover_image_url: {
              type: ['string', 'null'],
              format: 'uri',
              description: 'Alias of `image_url`.',
            },
            image_alt: { type: ['string', 'null'], maxLength: 300 },
          },
        },
        WeeklyKhutbah: {
          type: 'object',
          properties: {
            title: { type: 'string' },
            speaker: { type: 'string' },
            date: { type: 'string', format: 'date' },
            summary: { type: 'string' },
            points: { type: 'array', items: { type: 'string' } },
            video_url: { type: ['string', 'null'], format: 'uri' },
            image_url: {
              type: ['string', 'null'],
              format: 'uri',
              description: 'Attached HTTPS cover image URL (identical to `cover_image_url`).',
            },
            cover_image_url: {
              type: ['string', 'null'],
              format: 'uri',
              description: 'Alias of `image_url`.',
            },
            image_alt: { type: ['string', 'null'], maxLength: 300 },
            source_post_id: { type: ['string', 'null'] },
            source_post_slug: { type: ['string', 'null'] },
            updated_at: { type: ['string', 'null'], format: 'date-time' },
            public_url: { type: 'string', format: 'uri' },
          },
        },
        UpdateWeeklyKhutbahRequest: {
          type: 'object',
          required: ['title', 'speaker', 'summary', 'points'],
          properties: {
            title: { type: 'string', minLength: 2, maxLength: 240 },
            speaker: { type: 'string', minLength: 2, maxLength: 160 },
            date: { type: 'string', format: 'date', description: 'Optional YYYY-MM-DD (defaults to today).' },
            summary: { type: 'string', minLength: 10, maxLength: 4000 },
            points: { type: 'array', minItems: 1, maxItems: 12, items: { type: 'string' } },
            video_url: { type: ['string', 'null'], format: 'uri' },
            image_url: {
              type: ['string', 'null'],
              format: 'uri',
              description: 'Optional HTTPS cover image URL. Alias: `cover_image_url`.',
            },
            cover_image_url: {
              type: ['string', 'null'],
              format: 'uri',
              description: 'Alias of `image_url`.',
            },
            image_alt: { type: ['string', 'null'], maxLength: 300 },
          },
        },
        PatchWeeklyKhutbahRequest: {
          type: 'object',
          description: 'Partially update fields of the featured Weekly Khutbah (e.g. attach `image_url` / `cover_image_url`).',
          properties: {
            title: { type: 'string', minLength: 2, maxLength: 240 },
            speaker: { type: 'string', minLength: 2, maxLength: 160 },
            date: { type: 'string', format: 'date' },
            summary: { type: 'string', minLength: 10, maxLength: 4000 },
            points: { type: 'array', minItems: 1, maxItems: 12, items: { type: 'string' } },
            video_url: { type: ['string', 'null'], format: 'uri' },
            image_url: {
              type: ['string', 'null'],
              format: 'uri',
              description: 'HTTPS cover image URL (set `null` or `""` to clear). Alias: `cover_image_url`.',
            },
            cover_image_url: {
              type: ['string', 'null'],
              format: 'uri',
              description: 'Alias of `image_url`.',
            },
            image_alt: { type: ['string', 'null'], maxLength: 300 },
          },
        },
        MediaUploadResponse: {
          type: 'object',
          properties: {
            data: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                url: { type: 'string', format: 'uri' },
                content_type: { type: 'string', enum: ['image/jpeg', 'image/png', 'image/webp'] },
                extension: { type: 'string', enum: ['jpg', 'png', 'webp'] },
                size_bytes: { type: 'integer' },
                storage_path: { type: 'string' },
                created_at: { type: 'string', format: 'date-time' },
              },
            },
          },
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            error: {
              type: 'object',
              required: ['code', 'message'],
              properties: {
                code: { type: 'string' },
                message: { type: 'string' },
                details: { type: 'object', additionalProperties: true },
              },
            },
          },
        },
      },
      responses: {
        Unauthorized: {
          description: 'Missing, invalid, expired, or revoked API key.',
          content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } },
        },
        Forbidden: {
          description: 'HTTPS required or API key lacks required content/daily scope.',
          content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } },
        },
        NotFound: {
          description: 'Requested item not found.',
          content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } },
        },
        RateLimited: {
          description: 'Rate limit exceeded (60 requests/minute per API key). Check `Retry-After` header.',
          content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } },
        },
      },
    },
    paths: {
      '/content': {
        get: {
          tags: ['Content'],
          summary: 'List blog, news, FAQ, and khutbah items with filters and pagination',
          parameters: [
            { name: 'type', in: 'query', schema: { $ref: '#/components/schemas/ContentType' } },
            { name: 'status', in: 'query', schema: { $ref: '#/components/schemas/Status' } },
            { name: 'category', in: 'query', schema: { type: 'string' } },
            { name: 'language', in: 'query', schema: { $ref: '#/components/schemas/Language' } },
            { name: 'translation_group_id', in: 'query', schema: { type: 'string' } },
            { name: 'slug', in: 'query', schema: { type: 'string' } },
            { name: 'search', in: 'query', schema: { type: 'string' } },
            { name: 'page', in: 'query', schema: { type: 'integer', minimum: 1, default: 1 } },
            { name: 'limit', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 100, default: 20 } },
          ],
          responses: {
            '200': {
              description: 'Paginated list of editorial content items',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      data: { type: 'array', items: { $ref: '#/components/schemas/ContentItem' } },
                      pagination: {
                        type: 'object',
                        properties: {
                          page: { type: 'integer' },
                          limit: { type: 'integer' },
                          total: { type: 'integer' },
                          total_pages: { type: 'integer' },
                          has_next: { type: 'boolean' },
                          has_prev: { type: 'boolean' },
                        },
                      },
                    },
                  },
                },
              },
            },
            '401': { $ref: '#/components/responses/Unauthorized' },
            '403': { $ref: '#/components/responses/Forbidden' },
            '429': { $ref: '#/components/responses/RateLimited' },
          },
        },
        post: {
          tags: ['Content'],
          summary: 'Create a blog, news, FAQ, or khutbah post (can publish immediately with status="published")',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/CreateContentRequest' },
              },
            },
          },
          responses: {
            '201': {
              description: 'Content item created',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: { data: { $ref: '#/components/schemas/ContentItem' } },
                  },
                },
              },
            },
            '400': { description: 'Invalid JSON' },
            '401': { $ref: '#/components/responses/Unauthorized' },
            '403': { $ref: '#/components/responses/Forbidden' },
            '422': { description: 'Validation failed' },
            '429': { $ref: '#/components/responses/RateLimited' },
          },
        },
      },
      '/content/{id}': {
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        get: {
          tags: ['Content'],
          summary: 'Get a single editorial content item by ID',
          responses: {
            '200': {
              description: 'Content item',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: { data: { $ref: '#/components/schemas/ContentItem' } },
                  },
                },
              },
            },
            '401': { $ref: '#/components/responses/Unauthorized' },
            '404': { $ref: '#/components/responses/NotFound' },
            '429': { $ref: '#/components/responses/RateLimited' },
          },
        },
        patch: {
          tags: ['Content'],
          summary: 'Update fields of an existing content item',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/UpdateContentRequest' },
              },
            },
          },
          responses: {
            '200': {
              description: 'Updated content item',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: { data: { $ref: '#/components/schemas/ContentItem' } },
                  },
                },
              },
            },
            '400': { description: 'Validation failed' },
            '401': { $ref: '#/components/responses/Unauthorized' },
            '404': { $ref: '#/components/responses/NotFound' },
            '429': { $ref: '#/components/responses/RateLimited' },
          },
        },
        delete: {
          tags: ['Content'],
          summary: 'Delete a content item permanently',
          responses: {
            '200': {
              description: 'Deleted',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      deleted: { type: 'boolean' },
                      id: { type: 'string' },
                    },
                  },
                },
              },
            },
            '401': { $ref: '#/components/responses/Unauthorized' },
            '404': { $ref: '#/components/responses/NotFound' },
            '429': { $ref: '#/components/responses/RateLimited' },
          },
        },
      },
      '/content/{id}/publish': {
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        post: {
          tags: ['Content'],
          summary: 'Publish a content item (syncs weekly Khutbah if type=khutbah and updates sitemap.xml)',
          responses: {
            '200': {
              description: 'Published content item',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: { data: { $ref: '#/components/schemas/ContentItem' } },
                  },
                },
              },
            },
            '401': { $ref: '#/components/responses/Unauthorized' },
            '404': { $ref: '#/components/responses/NotFound' },
            '429': { $ref: '#/components/responses/RateLimited' },
          },
        },
      },
      '/content/{id}/unpublish': {
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        post: {
          tags: ['Content'],
          summary: 'Revert a published content item back to draft',
          responses: {
            '200': {
              description: 'Content item reverted to draft',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: { data: { $ref: '#/components/schemas/ContentItem' } },
                  },
                },
              },
            },
            '401': { $ref: '#/components/responses/Unauthorized' },
            '404': { $ref: '#/components/responses/NotFound' },
            '429': { $ref: '#/components/responses/RateLimited' },
          },
        },
      },
      '/content/daily': {
        get: {
          tags: ['Daily'],
          summary: 'List daily posts (Hadith of the Day, Verse of the Day, Prophet Post, Quotes, Ramadan daily)',
          parameters: [
            { name: 'type', in: 'query', schema: { $ref: '#/components/schemas/DailyContentType' } },
            { name: 'date', in: 'query', schema: { type: 'string', format: 'date' } },
            { name: 'limit', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 100, default: 30 } },
          ],
          responses: {
            '200': {
              description: 'List of daily content items',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      data: { type: 'array', items: { $ref: '#/components/schemas/DailyContentItem' } },
                    },
                  },
                },
              },
            },
            '401': { $ref: '#/components/responses/Unauthorized' },
            '403': { $ref: '#/components/responses/Forbidden' },
            '429': { $ref: '#/components/responses/RateLimited' },
          },
        },
        post: {
          tags: ['Daily'],
          summary: 'Publish or schedule a daily post (Hadith of the Day, Verse of the Day, Prophet Post, Quote, Ramadan)',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/CreateDailyContentRequest' },
              },
            },
          },
          responses: {
            '200': {
              description: 'Existing daily post for that date was updated',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: { data: { $ref: '#/components/schemas/DailyContentItem' } },
                  },
                },
              },
            },
            '201': {
              description: 'New daily post created and published',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: { data: { $ref: '#/components/schemas/DailyContentItem' } },
                  },
                },
              },
            },
            '401': { $ref: '#/components/responses/Unauthorized' },
            '403': { $ref: '#/components/responses/Forbidden' },
            '422': { description: 'Validation failed' },
            '429': { $ref: '#/components/responses/RateLimited' },
          },
        },
      },
      '/content/daily/{type}': {
        parameters: [
          {
            name: 'type',
            in: 'path',
            required: true,
            description:
              'Daily content type (`hadith`, `verse` or alias `quran`, `prophet-post`, `quote`, `ramadan-verse`, `ramadan-hadith`).',
            schema: { $ref: '#/components/schemas/DailyContentType' },
          },
        ],
        get: {
          tags: ['Daily'],
          summary: 'List daily posts filtered by type',
          responses: {
            '200': {
              description: 'List of daily posts for the requested type',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      data: { type: 'array', items: { $ref: '#/components/schemas/DailyContentItem' } },
                    },
                  },
                },
              },
            },
            '401': { $ref: '#/components/responses/Unauthorized' },
            '403': { $ref: '#/components/responses/Forbidden' },
          },
        },
        post: {
          tags: ['Daily'],
          summary: 'Publish or schedule a daily post for the specified type',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/CreateDailyContentRequest' },
              },
            },
          },
          responses: {
            '200': { description: 'Existing daily post for that date updated' },
            '201': { description: 'New daily post created' },
            '401': { $ref: '#/components/responses/Unauthorized' },
            '403': { $ref: '#/components/responses/Forbidden' },
            '422': { description: 'Validation failed' },
          },
        },
      },
      '/content/daily/{type}/{id}': {
        parameters: [
          { name: 'type', in: 'path', required: true, schema: { $ref: '#/components/schemas/DailyContentType' } },
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
        ],
        get: {
          tags: ['Daily'],
          summary: 'Get a single daily post by type and ID',
          responses: {
            '200': {
              description: 'Daily post',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: { data: { $ref: '#/components/schemas/DailyContentItem' } },
                  },
                },
              },
            },
            '401': { $ref: '#/components/responses/Unauthorized' },
            '404': { $ref: '#/components/responses/NotFound' },
          },
        },
        patch: {
          tags: ['Daily'],
          summary: 'Update fields of an existing daily post',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/UpdateDailyContentRequest' },
              },
            },
          },
          responses: {
            '200': {
              description: 'Updated daily post',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: { data: { $ref: '#/components/schemas/DailyContentItem' } },
                  },
                },
              },
            },
            '401': { $ref: '#/components/responses/Unauthorized' },
            '404': { $ref: '#/components/responses/NotFound' },
          },
        },
        delete: {
          tags: ['Daily'],
          summary: 'Delete a daily post',
          responses: {
            '200': { description: 'Deleted' },
            '401': { $ref: '#/components/responses/Unauthorized' },
            '404': { $ref: '#/components/responses/NotFound' },
          },
        },
      },
      '/content/khutbah-weekly': {
        get: {
          tags: ['Khutbah'],
          summary: 'Read the currently featured Weekly Khutbah',
          responses: {
            '200': {
              description: 'Current Weekly Khutbah highlight',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: { data: { $ref: '#/components/schemas/WeeklyKhutbah' } },
                  },
                },
              },
            },
            '401': { $ref: '#/components/responses/Unauthorized' },
            '403': { $ref: '#/components/responses/Forbidden' },
          },
        },
        put: {
          tags: ['Khutbah'],
          summary: 'Publish or update the featured Weekly Khutbah on /khutbah-of-the-week',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/UpdateWeeklyKhutbahRequest' },
              },
            },
          },
          responses: {
            '200': {
              description: 'Updated Weekly Khutbah',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: { data: { $ref: '#/components/schemas/WeeklyKhutbah' } },
                  },
                },
              },
            },
            '401': { $ref: '#/components/responses/Unauthorized' },
            '403': { $ref: '#/components/responses/Forbidden' },
            '422': { description: 'Validation failed' },
          },
        },
        post: {
          tags: ['Khutbah'],
          summary: 'Publish or update the featured Weekly Khutbah on /khutbah-of-the-week (alias of PUT)',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/UpdateWeeklyKhutbahRequest' },
              },
            },
          },
          responses: {
            '200': {
              description: 'Updated Weekly Khutbah',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: { data: { $ref: '#/components/schemas/WeeklyKhutbah' } },
                  },
                },
              },
            },
            '401': { $ref: '#/components/responses/Unauthorized' },
            '403': { $ref: '#/components/responses/Forbidden' },
            '422': { description: 'Validation failed' },
          },
        },
        patch: {
          tags: ['Khutbah'],
          summary: 'Partially update fields of the featured Weekly Khutbah (e.g. attach image_url / cover_image_url)',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/PatchWeeklyKhutbahRequest' },
              },
            },
          },
          responses: {
            '200': {
              description: 'Patched Weekly Khutbah',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: { data: { $ref: '#/components/schemas/WeeklyKhutbah' } },
                  },
                },
              },
            },
            '400': { description: 'Empty body or invalid JSON' },
            '401': { $ref: '#/components/responses/Unauthorized' },
            '403': { $ref: '#/components/responses/Forbidden' },
            '422': { description: 'Validation failed' },
          },
        },
      },
      '/media': {
        post: {
          tags: ['Media'],
          summary: 'Upload an image (JPG, PNG, WebP, max 10 MB)',
          requestBody: {
            required: true,
            content: {
              'multipart/form-data': {
                schema: {
                  type: 'object',
                  required: ['file'],
                  properties: {
                    file: {
                      type: 'string',
                      format: 'binary',
                      description:
                        'Image file (JPG, PNG, WebP, verified via magic bytes, max 10 MB).',
                    },
                  },
                },
              },
            },
          },
          responses: {
            '201': {
              description: 'Uploaded image URL',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/MediaUploadResponse' },
                },
              },
            },
            '400': { description: 'Missing file or invalid image type' },
            '401': { $ref: '#/components/responses/Unauthorized' },
            '413': { description: 'File exceeds 10 MB limit' },
            '429': { $ref: '#/components/responses/RateLimited' },
          },
        },
      },
    },
  };

  return NextResponse.json(spec, {
    headers: {
      'Cache-Control': 'public, max-age=300',
    },
  });
}
