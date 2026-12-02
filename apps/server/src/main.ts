import { ConfigService } from "@nestjs/config";
import { NestFactory } from "@nestjs/core";
import { AppModule, ObserveInstrument } from "./app.module.js";
import type { ApiConfig } from "./config/environment.js";

/**
 * Creates the Nest application with the optional Observe instrument and starts
 * listening on the configured host. The validated `ApiConfig` supplies `HOST`
 * (default `0.0.0.0` in containers); the listen port is the literal `3000`
 * because `validateEnvironment` no longer reads a `PORT` variable.
 *
 * @returns A promise that resolves once the application has started listening
 */
async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule, {
    instrument: ObserveInstrument,
  });
  const config = app.get(ConfigService<ApiConfig, true>);
  // Fixed port: nginx and the Compose healthcheck currently target 3001, so
  // this literal is not interchangeable with either of those external values.
  await app.listen(3000, config.get("HOST", { infer: true }));
}

await bootstrap();
