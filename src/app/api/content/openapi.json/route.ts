import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  const spec = {
    openapi: '3.1.0',
    info: {
      title: 'Nejat Pro Content REST API',
      version: '1.0.0',
      description:
        'Scoped REST API for the Nejat Pro editorial system (blog, news, faq, khutbah). Writes directly into the existing Nejat Pro editorial collection (`blogPosts`). Requires HTTPS (outside localhost) and an API key sent via `X-API-Key` or `Authorization: Bearer <key>`. Keys are strictly restricted to content and media endpoints and have no access to users, accounts, subscriptions, payments, push schedules, or admin settings.',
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
      { name: 'Content', description: 'Create, read, update, publish, unpublish, and delete editorial posts (blog, news, faq, khutbah).' },
      { name: 'Media', description: 'Upload cover/inline images (JPG, PNG, WebP, max 10 MB).' },
    ],
    components: {
      securitySchemes: {
        ApiKeyHeader: {
          type: 'apiKey',
          in: 'header',
          name: 'X-API-Key',
          description: 'API key generated in the Nejat Pro Admin Panel (`/admin/api-keys`). Prefix: `njp_`.',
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
            body: { type: 'string', description: 'Sanitized Markdown or HTML. Arabic/RTL text is supported natively (`dir="auto"`).' },
            body_format: { $ref: '#/components/schemas/BodyFormat' },
            author: { type: 'string' },
            speaker: { type: ['string', 'null'] },
            cover_image_url: { type: ['string', 'null'], format: 'uri' },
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
              description: 'Structured religious or academic citations (e.g., "Sahih al-Bukhari 13", "Koran 2:255").',
            },
            published_at: { type: ['string', 'null'], format: 'date-time' },
            created_at: { type: 'string', format: 'date-time' },
            updated_at: { type: 'string', format: 'date-time' },
            url: { type: 'string', format: 'uri' },
          },
        },
        CreateContentRequest: {
          type: 'object',
          required: ['title', 'body'],
          properties: {
            type: { $ref: '#/components/schemas/ContentType', default: 'blog' },
            title: { type: 'string', minLength: 2, maxLength: 240 },
            slug: { type: 'string', maxLength: 180, description: 'Optional. Auto-generated and deduplicated from title if omitted.' },
            excerpt: { type: 'string', maxLength: 600 },
            body: { type: 'string', minLength: 1, maxLength: 100000 },
            body_format: { $ref: '#/components/schemas/BodyFormat', description: 'Optional. Auto-detected if omitted.' },
            author: { type: 'string', maxLength: 120 },
            speaker: { type: 'string', maxLength: 120, description: 'Optional preacher/speaker name for khutbah posts.' },
            cover_image_url: { type: ['string', 'null'], format: 'uri' },
            category: { type: 'string', maxLength: 80 },
            tags: { type: 'array', maxItems: 20, items: { type: 'string' } },
            language: { $ref: '#/components/schemas/Language', default: 'de' },
            translation_group_id: { type: ['string', 'null'], maxLength: 120, description: 'Shared ID linking DE and EN translations.' },
            status: { $ref: '#/components/schemas/Status', default: 'draft' },
            seo_title: { type: ['string', 'null'], maxLength: 160 },
            meta_description: { type: ['string', 'null'], maxLength: 320 },
            sources: { type: 'array', maxItems: 50, items: { type: 'string' } },
            published_at: { type: ['string', 'null'], format: 'date-time' },
          },
        },
        UpdateContentRequest: {
          type: 'object',
          properties: {
            type: { $ref: '#/components/schemas/ContentType' },
            title: { type: 'string', minLength: 2, maxLength: 240 },
            slug: { type: 'string', maxLength: 180 },
            excerpt: { type: 'string', maxLength: 600 },
            body: { type: 'string', minLength: 1, maxLength: 100000 },
            body_format: { $ref: '#/components/schemas/BodyFormat' },
            author: { type: 'string', maxLength: 120 },
            speaker: { type: ['string', 'null'], maxLength: 120 },
            cover_image_url: { type: ['string', 'null'], format: 'uri' },
            category: { type: ['string', 'null'], maxLength: 80 },
            tags: { type: 'array', maxItems: 20, items: { type: 'string' } },
            language: { $ref: '#/components/schemas/Language' },
            translation_group_id: { type: ['string', 'null'], maxLength: 120 },
            status: { $ref: '#/components/schemas/Status' },
            seo_title: { type: ['string', 'null'], maxLength: 160 },
            meta_description: { type: ['string', 'null'], maxLength: 320 },
            sources: { type: 'array', maxItems: 50, items: { type: 'string' } },
            published_at: { type: ['string', 'null'], format: 'date-time' },
          },
        },
        MediaUploadResponse: {
          type: 'object',
          properties: {
            url: { type: 'string', format: 'uri' },
            path: { type: 'string' },
            content_type: { type: 'string', enum: ['image/jpeg', 'image/png', 'image/webp'] },
            size_bytes: { type: 'integer' },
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
          description: 'HTTPS required or API key lacks required content scope.',
          content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } },
        },
        NotFound: {
          description: 'Content item not found.',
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
          summary: 'List content items with filters and pagination',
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
              description: 'Paginated list of content items',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      items: { type: 'array', items: { $ref: '#/components/schemas/ContentItem' } },
                      pagination: {
                        type: 'object',
                        properties: {
                          page: { type: 'integer' },
                          limit: { type: 'integer' },
                          total: { type: 'integer' },
                          total_pages: { type: 'integer' },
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
          summary: 'Create a new content item (defaults to draft)',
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
              content: { 'application/json': { schema: { $ref: '#/components/schemas/ContentItem' } } },
            },
            '400': {
              description: 'Validation failed',
              content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } },
            },
            '401': { $ref: '#/components/responses/Unauthorized' },
            '403': { $ref: '#/components/responses/Forbidden' },
            '429': { $ref: '#/components/responses/RateLimited' },
          },
        },
      },
      '/content/{id}': {
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
        ],
        get: {
          tags: ['Content'],
          summary: 'Get a single content item by ID',
          responses: {
            '200': {
              description: 'Content item',
              content: { 'application/json': { schema: { $ref: '#/components/schemas/ContentItem' } } },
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
              content: { 'application/json': { schema: { $ref: '#/components/schemas/ContentItem' } } },
            },
            '400': {
              description: 'Validation failed',
              content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } },
            },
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
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
        ],
        post: {
          tags: ['Content'],
          summary: 'Publish a content item (and sync weekly Khutbah if type=khutbah)',
          responses: {
            '200': {
              description: 'Published content item',
              content: { 'application/json': { schema: { $ref: '#/components/schemas/ContentItem' } } },
            },
            '401': { $ref: '#/components/responses/Unauthorized' },
            '404': { $ref: '#/components/responses/NotFound' },
            '429': { $ref: '#/components/responses/RateLimited' },
          },
        },
      },
      '/content/{id}/unpublish': {
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
        ],
        post: {
          tags: ['Content'],
          summary: 'Revert a published content item back to draft',
          responses: {
            '200': {
              description: 'Content item reverted to draft',
              content: { 'application/json': { schema: { $ref: '#/components/schemas/ContentItem' } } },
            },
            '401': { $ref: '#/components/responses/Unauthorized' },
            '404': { $ref: '#/components/responses/NotFound' },
            '429': { $ref: '#/components/responses/RateLimited' },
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
                    file: { type: 'string', format: 'binary', description: 'Image file (JPG, PNG, WebP, verified via magic bytes, max 10 MB).' },
                  },
                },
              },
            },
          },
          responses: {
            '201': {
              description: 'Uploaded image URL',
              content: { 'application/json': { schema: { $ref: '#/components/schemas/MediaUploadResponse' } } },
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
