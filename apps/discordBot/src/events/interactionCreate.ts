/**
 * Gateway event that bridges Discord interactions to the loaded handlers.
 *
 * The event module is auto-discovered by `Loaders` from `src/events`, so the
 * dispatcher is subscribed before the client logs in. The payload is duck-typed
 * by looking for an `isChatInputCommand` function instead of using `instanceof`,
 * so tests can feed lightweight objects without a real gateway connection.
 * Interactions without that function (buttons, menus, modals) are ignored.
 */
import type { Interaction } from "discord.js";
import { dispatchInteraction } from "../core/dispatcher.js";
import type { Event } from "../types/interactions.js";

/** Forwards chat-input command interactions to the central dispatcher. */
const interactionCreate: Event = {
  /** Gateway event name subscribed by the loader. */
  name: "interactionCreate",
  /**
   * Handles one gateway payload.
   *
   * @param args - Gateway arguments; only the first one is an interaction
   * @returns Resolves after dispatch, or immediately for payloads without `isChatInputCommand`
   */
  async execute(...args: unknown[]): Promise<void> {
    const [interaction] = args;
    if (
      interaction &&
      typeof (interaction as Partial<Interaction>).isChatInputCommand === "function"
    ) {
      await dispatchInteraction(interaction as Interaction);
    }
  },
};

export default interactionCreate;
