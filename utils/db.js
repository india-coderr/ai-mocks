import dns from 'node:dns';
import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import * as schema from './schema.js';

// Fallback to public DNS only in local Windows development if needed; never interfere with production/Vercel serverless DNS
if (process.env.NODE_ENV !== 'production' && !process.env.VERCEL) {
  try {
    if (typeof dns.setServers === 'function') {
      dns.setServers(['8.8.8.8', '1.1.1.1']);
      const origLookup = dns.lookup;
      dns.lookup = function (hostname, options, callback) {
        if (typeof options === 'function') {
          callback = options;
          options = {};
        }
        const isAll = typeof options === 'object' && options !== null && options.all;
        origLookup(hostname, options, (err, address, family) => {
          if (err && (err.code === 'ENOTFOUND' || err.code === 'ECONNREFUSED')) {
            dns.resolve4(hostname, (resErr, addresses) => {
              if (!resErr && addresses && addresses.length > 0) {
                if (isAll) {
                  return callback(
                    null,
                    addresses.map((a) => ({ address: a, family: 4 }))
                  );
                }
                return callback(null, addresses[0], 4);
              }
              callback(err, address, family);
            });
          } else {
            callback(err, address, family);
          }
        });
      };
    }
  } catch (e) {
    // Gracefully ignore DNS override errors on restricted environments
  }
}

const connectionString =
  process.env.DATABASE_URL ||
  process.env.NEXT_PUBLIC_DRIZZLE_DB_URL ||
  process.env.DRIZZLE_DB_URL ||
  process.env.NEXT_PUBLIC_DRIZLE_DB_URL ||
  process.env.PUBLIC_DRIZLE_DB_URL ||
  '';

export const sql = connectionString ? neon(connectionString) : null;
export const db = connectionString ? drizzle(connectionString, { schema }) : null;
