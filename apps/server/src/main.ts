import { ConfigService } from "@nestjs/config";
import { NestFactory } from "@nestjs/core";
import { AppModule, ObserveInstrument } from "./app.module.js";
import type { ApiConfig } from "./config/environment.js";

/**
 * Boots the HTTP server using the validated configuration.
 *
 * The explicit host argument binds `0.0.0.0` in containers (the default from
 * `ApiConfig`) while still allowing a loopback-only bind in local development.
 *
 * @returns A promise that resolves once the application has started listening
 */
async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule, {
    instrument: ObserveInstrument,
  });
  const config = app.get(ConfigService<ApiConfig, true>);
  await app.listen(config.get("PORT", { infer: true }), config.get("HOST", { infer: true }));
}

await bootstrap();
