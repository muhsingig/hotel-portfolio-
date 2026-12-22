import type { StreetData, World, WorldHooks } from './api.ts';
export function createWorld(_stage: HTMLElement, _data: StreetData, _hooks: WorldHooks): Promise<World> {
  return Promise.reject(new Error('Not built yet'));
}
