import { Injectable } from "@nestjs/common";

/** Provides the greeting served by `AppController`. */
@Injectable()
export class AppService {
  /**
   * Returns the API's liveness response.
   *
   * @returns The plain-text greeting string
   */
  getHello(): string {
    return "Hello World!";
  }
}
