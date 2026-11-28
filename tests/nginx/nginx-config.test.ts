/**
 * Regression tests for the deployment configuration that exposes the API behind
 * the HTTPS reverse proxy.
 *
 * These files are consumed by nginx and Docker Compose rather than by Node, so
 * the tests pin the textual contract instead of booting containers: the TLS
 * listener, the API prefix semantics, the inherited proxy headers and the
 * absence of a plain-HTTP API publication. The end-to-end HTTPS behavior is
 * verified separately with `curl` against a running compose stack.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const nginxConf = readFileSync(new URL("../../nginx/nginx.conf", import.meta.url), "utf8");
const composeFile = readFileSync(new URL("../../docker-compose.yaml", import.meta.url), "utf8");

/**
 * Returns the configuration text between two literal markers.
 *
 * @param source - File contents to slice
 * @param start - Marker at the beginning of the returned slice
 * @param end - Marker at the end of the returned slice
 * @returns The slice, or an empty string when a marker is missing or out of order
 */
function between(source: string, start: string, end: string): string {
  const from = source.indexOf(start);
  const to = source.indexOf(end);
  return from < 0 || to < 0 || to < from ? "" : source.slice(from, to);
}

/** Text of the port 80 server, which must contain only the TLS redirect. */
const httpServer = between(nginxConf, "listen 80 default_server;", "listen 443 ssl;");

/** Text of the port 443 server, up to the end of the file. */
const httpsServer = nginxConf.slice(nginxConf.indexOf("listen 443 ssl;"));

describe("nginx HTTPS reverse proxy", () => {
  it("redirects every plain HTTP request to HTTPS", () => {
    expect(httpServer).toMatch(/return\s+301\s+https:\/\/\$host\$request_uri;/);
    expect(httpServer).not.toMatch(/proxy_pass/);
  });

  it("terminates TLS with the mounted certificate and modern protocols", () => {
    expect(httpsServer).toMatch(/listen\s+443\s+ssl;/);
    expect(httpsServer).toMatch(/ssl_certificate\s+\/etc\/nginx\/ssl\/fullchain\.pem;/);
    expect(httpsServer).toMatch(/ssl_certificate_key\s+\/etc\/nginx\/ssl\/privkey\.pem;/);
    expect(httpsServer).toMatch(/ssl_protocols\s+TLSv1\.2\s+TLSv1\.3;/);
  });

  it("defines an API upstream on the fixed container port", () => {
    expect(nginxConf).toMatch(/upstream\s+veyra_api\s*\{[^}]*server\s+api:3001;/);
    expect(nginxConf).toMatch(/upstream\s+veyra_site\s*\{[^}]*server\s+site:3000;/);
  });

  it("strips the /api/ prefix when proxying to the API upstream", () => {
    // The trailing slash on proxy_pass is what replaces the matched /api/
    // location prefix with "/", exposing the API's root route at /api/.
    expect(httpsServer).toMatch(
      /location\s+\/api\/\s*\{\s*proxy_pass\s+http:\/\/veyra_api\/;\s*\}/,
    );
  });

  it("keeps the site health route and the frontend on the site upstream", () => {
    expect(httpsServer).toMatch(
      /location\s+=\s+\/api\/health\s*\{\s*proxy_pass\s+http:\/\/veyra_site;\s*\}/,
    );
    expect(httpsServer).toMatch(/location\s+\/\s*\{\s*proxy_pass\s+http:\/\/veyra_site;\s*\}/);
    expect(httpsServer).toMatch(/location\s+=\s+\/api\s*\{\s*return\s+301\s+\/api\/;\s*\}/);
  });

  it("sets proxy and upgrade headers before any location overrides them", () => {
    const firstLocation = httpsServer.search(/^\s*location\b/m);
    const headers = httpsServer.slice(0, firstLocation);

    expect(headers).toContain("proxy_http_version 1.1;");
    expect(headers).toContain("proxy_set_header Host $host;");
    expect(headers).toContain("proxy_set_header X-Real-IP $remote_addr;");
    expect(headers).toContain("proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;");
    expect(headers).toContain("proxy_set_header X-Forwarded-Proto $scheme;");
    expect(headers).toContain("proxy_set_header Upgrade $http_upgrade;");
    expect(headers).toContain("proxy_set_header Connection $connection_upgrade;");
    expect(nginxConf).toMatch(/map\s+\$http_upgrade\s+\$connection_upgrade/);
  });
});

describe("compose API publication", () => {
  /** Text of the `api` service, from its declaration to the next service. */
  const apiService = between(composeFile, "  api:\n", "  site:\n");

  /** Text of the `nginx` service, from its declaration to the next service. */
  const nginxService = between(composeFile, "  nginx:\n", "  discord-bot:\n");

  it("keeps the API unpublished on the host and pins its container port", () => {
    expect(apiService).toContain("PORT: 3001");
    expect(apiService).not.toMatch(/^\s+ports:/m);
  });

  it("waits for the API healthcheck before starting nginx", () => {
    expect(nginxService).toMatch(/depends_on:[\s\S]*api:\s*\n\s*condition: service_healthy/);
  });
});
