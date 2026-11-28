import { Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { createObserveModule } from "@nestjs/observe";
import { AppController } from "./app.controller.js";
import { AppService } from "./app.service.js";
import { validateEnvironment, type ApiConfig } from "./config/environment.js";

/**
 * Observability module and instrumentation token produced by `createObserveModule`.
 * `ObserveModule` is configured through `forRootAsync` below; `ObserveInstrument`
 * is passed to `NestFactory.create` in `main.ts`.
 */
export const { ObserveModule, ObserveInstrument } = createObserveModule();

/**
 * Root module: loads and validates the environment once, then feeds the
 * observability agent from `ConfigService` instead of reading `process.env`
 * directly at module-definition time.
 */
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validate: validateEnvironment,
    }),
    // Distributed tracing and metrics. `appKey`/`appSecret` are optional: the
    // agent logs that it is unconnected and sends no telemetry when they are
    // absent, which is the expected state outside a configured deployment.
    ObserveModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService<ApiConfig, true>) => ({
        appKey: config.get("OBSERVE_APP_KEY", { infer: true }),
        appSecret: config.get("OBSERVE_APP_SECRET", { infer: true }),
        serviceId: config.get("OBSERVE_SERVICE_ID", { infer: true }),
      }),
    }),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
