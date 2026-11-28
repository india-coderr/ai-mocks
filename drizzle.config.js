import dns from "node:dns";
import { config } from "dotenv";
import { defineConfig } from "drizzle-kit";


dns.setServers(["8.8.8.8", "1.1.1.1"]);
const origLookup = dns.lookup;
dns.lookup = function (hostname, options, callback) {
    if (typeof options === "function") {
        callback = options;
        options = {};
    }
    const isAll = typeof options === "object" && options !== null && options.all;
    origLookup(hostname, options, (err, address, family) => {
        if (err && (err.code === "ENOTFOUND" || err.code === "ECONNREFUSED")) {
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

config({ path: ".env.local" });
config({ path: ".env" });

export default defineConfig({
    out: "./drizzle",
    dialect: "postgresql",
    schema: "./utils/schema.js",
    dbCredentials: {
        url:
            process.env.PUBLIC_DRIZLE_DB_URL
    },
});
