import dns from 'node:dns';
import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import * as schema from './schema.js';

// Fallback to public DNS if the local Windows DNS adapter fails to resolve Neon hosts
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

const connectionString =
  process.env.NEXT_PUBLIC_DRIZZLE_DB_URL ||
  process.env.NEXT_PUBLIC_DRIZLE_DB_URL ||
  process.env.PUBLIC_DRIZLE_DB_URL ||
  process.env.DATABASE_URL;

export const sql = neon(connectionString);
export const db = drizzle(connectionString, { schema });
