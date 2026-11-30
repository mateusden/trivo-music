import { createApp, type TrivoApp } from "@trivo/sdk";

export function createTrivoClient(): TrivoApp {
  return createApp();
}
