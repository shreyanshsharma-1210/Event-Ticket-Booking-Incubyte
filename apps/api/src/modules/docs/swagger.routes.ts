import { Router, type Request, type Response } from 'express';

const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'Evenue API',
    version: '1.0.0',
    description:
      'REST API for the Evenue Event Ticket Booking System — authentication, event discovery & search, atomic ticket booking, cancellation, and admin management.',
  },
  servers: [{ url: '/api', description: 'Evenue API base path' }],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
    schemas: {
      ErrorResponse: {
        type: 'object',
        properties: {
          error: {
            type: 'object',
            properties: {
              code: { type: 'string' },
              message: { type: 'string' },
            },
          },
        },
      },
      User: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          name: { type: 'string' },
          email: { type: 'string', format: 'email' },
          role: { type: 'string', enum: ['user', 'admin'] },
        },
      },
      Event: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          eventCode: { type: 'string' },
          name: { type: 'string' },
          venue: { type: 'string' },
          category: { type: 'string' },
          eventDate: { type: 'string', format: 'date-time' },
          ticketPrice: { type: 'number' },
          seatsAvailable: { type: 'integer' },
        },
      },
      Booking: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          userId: { type: 'string', format: 'uuid' },
          eventId: { type: 'string', format: 'uuid' },
          tickets: { type: 'integer', minimum: 1 },
          unitPriceAtBooking: { type: 'number' },
          totalPrice: { type: 'number' },
          status: { type: 'string', enum: ['confirmed', 'cancelled'] },
          bookedAt: { type: 'string', format: 'date-time' },
          cancelledAt: { type: 'string', format: 'date-time', nullable: true },
        },
      },
    },
  },
  paths: {
    '/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Register a new user account',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name', 'email', 'password'],
                properties: {
                  name: { type: 'string' },
                  email: { type: 'string', format: 'email' },
                  password: { type: 'string', minLength: 8 },
                },
              },
            },
          },
        },
        responses: {
          '201': { description: 'User registered' },
          '400': { description: 'Validation error' },
          '409': { description: 'Email already exists' },
        },
      },
    },
    '/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Authenticate and obtain a JWT',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: { type: 'string', format: 'email' },
                  password: { type: 'string' },
                },
              },
            },
          },
        },
        responses: {
          '200': { description: 'JWT token and safe user profile' },
          '401': { description: 'Invalid credentials' },
        },
      },
    },
    '/events': {
      get: {
        tags: ['Events'],
        summary: 'List upcoming events',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': { description: 'Upcoming events ordered by date' },
          '401': { description: 'Unauthorized' },
        },
      },
      post: {
        tags: ['Events', 'Admin'],
        summary: 'Create a new event (Admin only)',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: [
                  'eventCode',
                  'name',
                  'venue',
                  'category',
                  'eventDate',
                  'ticketPrice',
                  'seatsAvailable',
                ],
                properties: {
                  eventCode: { type: 'string' },
                  name: { type: 'string' },
                  venue: { type: 'string' },
                  category: { type: 'string' },
                  eventDate: { type: 'string', format: 'date-time' },
                  ticketPrice: { type: 'number', minimum: 0 },
                  seatsAvailable: { type: 'integer', minimum: 0 },
                },
              },
            },
          },
        },
        responses: {
          '201': { description: 'Event created' },
          '403': { description: 'Admin privileges required' },
          '409': { description: 'Duplicate event code' },
        },
      },
    },
    '/events/search': {
      get: {
        tags: ['Events'],
        summary: 'Search and filter upcoming events',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'name', in: 'query', schema: { type: 'string' } },
          { name: 'venue', in: 'query', schema: { type: 'string' } },
          { name: 'category', in: 'query', schema: { type: 'string' } },
          { name: 'startDate', in: 'query', schema: { type: 'string', format: 'date-time' } },
          { name: 'endDate', in: 'query', schema: { type: 'string', format: 'date-time' } },
          { name: 'minPrice', in: 'query', schema: { type: 'number' } },
          { name: 'maxPrice', in: 'query', schema: { type: 'number' } },
        ],
        responses: {
          '200': { description: 'Filtered upcoming events' },
          '401': { description: 'Unauthorized' },
        },
      },
    },
    '/events/{id}': {
      put: {
        tags: ['Events', 'Admin'],
        summary: 'Update an event (Admin only)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: {
          '200': { description: 'Event updated' },
          '403': { description: 'Admin privileges required' },
          '404': { description: 'Event not found' },
        },
      },
      delete: {
        tags: ['Events', 'Admin'],
        summary: 'Delete an event with no existing bookings (Admin only)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: {
          '200': { description: 'Event deleted' },
          '403': { description: 'Admin privileges required' },
          '409': { description: 'Event has existing bookings' },
        },
      },
    },
    '/events/{id}/add-seats': {
      post: {
        tags: ['Events', 'Admin'],
        summary: 'Add seats to an existing upcoming event (Admin only)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['seats'],
                properties: { seats: { type: 'integer', minimum: 1 } },
              },
            },
          },
        },
        responses: {
          '200': { description: 'Seats added' },
          '403': { description: 'Admin privileges required' },
        },
      },
    },
    '/events/{id}/book': {
      post: {
        tags: ['Bookings'],
        summary: 'Atomically book tickets for an upcoming event',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['tickets'],
                properties: { tickets: { type: 'integer', minimum: 1 } },
              },
            },
          },
        },
        responses: {
          '201': { description: 'Booking confirmed' },
          '409': { description: 'Insufficient seats or event already started' },
        },
      },
    },
    '/bookings/me': {
      get: {
        tags: ['Bookings'],
        summary: 'Retrieve current authenticated user bookings',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': { description: 'User booking history' },
        },
      },
    },
    '/bookings/{id}/cancel': {
      post: {
        tags: ['Bookings'],
        summary: 'Cancel own confirmed booking before event start and restore seats',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: {
          '200': { description: 'Booking cancelled and seats restored' },
          '403': { description: 'Not the booking owner' },
          '409': { description: 'Already cancelled or event already started' },
        },
      },
    },
    '/admin/overview': {
      get: {
        tags: ['Admin'],
        summary: 'Retrieve live database KPIs for the Admin Dashboard',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': { description: 'Admin overview statistics' },
          '403': { description: 'Admin privileges required' },
        },
      },
    },
    '/admin/bookings': {
      get: {
        tags: ['Admin'],
        summary: 'List all customer bookings for the Admin Dashboard',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': { description: 'All bookings with customer and event details' },
          '403': { description: 'Admin privileges required' },
        },
      },
    },
  },
};

export function createDocsRouter(): Router {
  const router = Router();

  router.get('/json', (_req: Request, res: Response) => {
    res.status(200).json(openApiSpec);
  });

  router.get('/', (_req: Request, res: Response) => {
    res.status(200).type('html').send(`<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Evenue API — Swagger Docs</title>
    <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css" />
  </head>
  <body>
    <div id="swagger-ui"></div>
    <script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
    <script>
      window.ui = SwaggerUIBundle({
        url: '/api/docs/json',
        dom_id: '#swagger-ui',
        persistAuthorization: true
      });
    </script>
  </body>
</html>`);
  });

  return router;
}
