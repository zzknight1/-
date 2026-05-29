import type { RuntimeMessage } from '../background/messages.ts';
import type { ExtensionState } from '../services/storage.ts';

interface RuntimeEnvelope<T> {
  ok: boolean;
  result?: T;
  error?: string;
}

export async function sendRuntimeMessage<T = ExtensionState>(message: RuntimeMessage): Promise<T> {
  const response = (await chrome.runtime.sendMessage(message)) as RuntimeEnvelope<T>;
  if (!response.ok) {
    throw new Error(response.error ?? 'Runtime message failed');
  }
  return response.result as T;
}

export async function getState(): Promise<ExtensionState> {
  return sendRuntimeMessage<ExtensionState>({ type: 'GET_STATE' });
}

export function openOptionsPage(): void {
  chrome.runtime.openOptionsPage();
}
