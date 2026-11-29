import { Controller, Get } from "@nestjs/common";
import { AppService } from "./app.service.js";

/** Serves the root route used by the container healthcheck. */
@Controller()
export class AppController {
  /**
   * @param appService - Supplies the response body
   */
  constructor(private readonly appService: AppService) {}

  /**
   * Returns the greeting payload for `GET /`.
   *
   * @returns The plain-text greeting string
   */
  @Get()
  getHello(): string {
    return this.appService.getHello();
  }
}
