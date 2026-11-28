# TLS certificates for the nginx service

The nginx service mounts this directory read-only at `/etc/nginx/ssl`; the HTTPS
server block in `nginx/nginx.conf` is active and expects exactly two files:

| File            | Used by nginx directive | Content                               |
| --------------- | ----------------------- | ------------------------------------- |
| `fullchain.pem` | `ssl_certificate`       | Leaf certificate + intermediate chain |
| `privkey.pem`   | `ssl_certificate_key`   | Private key for the certificate       |

Both files are gitignored; only this README is versioned. Never commit them.

The pair shipped for local development is **self-signed** with `CN=localhost`
(no subject alternative name). Browsers and `curl` will report a trust warning
until the CA is trusted locally; use `curl -k` for local checks.

For a real deployment, replace the pair with certificates from Let's Encrypt
(certbot) or another CA that covers the public hostname at which nginx is
reached; `server_name` is `_` (catch-all) in `nginx/nginx.conf`, so a concrete
hostname must be configured before requesting a CA certificate. Then reload
nginx. To regenerate a local self-signed
pair (this overwrites the existing files, so only do it for local testing):

```sh
openssl req -x509 -nodes -newkey rsa:2048 -days 365 \
  -keyout ssl/privkey.pem -out ssl/fullchain.pem \
  -subj "/CN=localhost"
```

HTTP requests on port 80 are redirected to HTTPS on port 443; there is no
plain-HTTP listener for the site or the API.
