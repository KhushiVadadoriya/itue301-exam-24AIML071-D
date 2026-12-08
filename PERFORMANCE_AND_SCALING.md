# Performance and Scaling

## Lazy loading and production bundle

`DoctorPanel` is imported with `React.lazy` and displayed under `Suspense`; the fallback text is “Loading doctor tools...”. This allows Vite/Rollup to place that page in a separate chunk.

Observed output from the required local `npm run build` (Vite 6.4.6):

| Build asset | Raw size | Gzip size |
| --- | ---: | ---: |
| `assets/DoctorPanel-DaNy6jwm.js` | 0.15 kB | 0.14 kB |
| `assets/index-CTIcjhlc.js` | 274.45 kB | 87.13 kB |

**Build evidence:** `npm run build` completed successfully in this documentation pass. Capture and attach the requested browser Network panel evidence under Slow 3G before submission: `[Screenshot placeholder: DoctorPanel chunk and Slow 3G request]`.

## Doctor listing cache

The backend uses the installed `node-cache` package with `stdTTL: 60` seconds and one doctor-list response key.

- The first successful GET that queries MongoDB sets `X-Cache: MISS` and caches `{ success: true, data: doctors }`.
- A request served from that cache returns the same response payload with `X-Cache: HIT`.
- A successful doctor availability update deletes the cached doctor-list value. The TTL also expires the entry after 60 seconds.
- The cache is process-local; it is not shared between backend instances.

### Response-time measurements

No response-time measurements have been captured. Fill in all cells from actual requests; do not infer values from the TTL or build sizes.

| Sample | MISS response time (ms) | HIT response time (ms) |
| --- | ---: | ---: |
| 1 | `[pending measurement]` | `[pending measurement]` |
| 2 | `[pending measurement]` | `[pending measurement]` |
| 3 | `[pending measurement]` | `[pending measurement]` |

To collect a pair, use an authorized doctor `PATCH /api/v1/doctors/:id` to invalidate the cache, time the next `GET /api/v1/doctors` (MISS), then immediately time another GET (HIT). Repeat for three pairs and record the actual client-observed times. Do not use a PATCH against a production doctor solely for measurement.

## Asynchronous appointment reminder

After MongoDB successfully creates an appointment, the controller emits `appointment-booked` on the shared custom Node.js EventEmitter. The registered listener schedules a reminder log after 2 seconds. The timer is scheduled synchronously and does not block the booking response; listener errors are logged. This implementation logs a reminder event and is in-process; it is not a durable notification or job queue.

**Response-before-reminder evidence:** `[Screenshot placeholder: booking response timestamp/status and reminder log approximately two seconds later]`.

## Scaling analysis

- The doctor cache reduces repeated reads in one process; multiple API instances need a shared cache such as Redis and shared invalidation to stay consistent.
- The unique doctor/date/slot database index remains the concurrency guard when requests reach different instances.
- The in-process reminder is lost if the process stops before its timer runs; durable delivery at scale would require a persistent queue/worker.
- The existing API and model boundaries can be deployed separately, but MongoDB connection limits, cache invalidation, and job delivery need operational configuration before horizontal scaling.
