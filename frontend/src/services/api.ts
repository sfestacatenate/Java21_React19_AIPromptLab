import type { User } from '../types/User';
import type { AuthUser } from '../types/Auth';
import type { OpenRouterConfig } from '../types/OpenRouterConfig';
import type { Prompt } from '../types/Prompt';
import type { ChatMessage } from '../types/Chat';

const API_BASE = '/api';

function getCsrfToken(): string {
  const match = document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]*)/);
  return match ? decodeURIComponent(match[1]) : '';
}

async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);

  if (options.method && options.method !== 'GET' && options.method !== 'HEAD') {
    const csrf = getCsrfToken();
    if (csrf) {
      headers.set('X-XSRF-TOKEN', csrf);
    }
  }

  const res = await fetch(url, { ...options, headers, credentials: 'include' });
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    const message =
      body?.message ??
      body?.error ??
      `Errore ${res.status}`;
    throw new Error(message);
  }
  return res.json();
}

export async function fetchUsers(sort = 'id', order = 'asc'): Promise<User[]> {
  return request<User[]>(`${API_BASE}/utenti?sort=${sort}&order=${order}`);
}

export async function login(email: string, password: string): Promise<AuthUser> {
  return request<AuthUser>(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
}

export async function refreshSession(): Promise<AuthUser> {
  return request<AuthUser>(`${API_BASE}/auth/refresh`, { method: 'POST' });
}

export async function logout(): Promise<void> {
  await request<void>(`${API_BASE}/auth/logout`, { method: 'POST' });
}

export async function getMe(): Promise<AuthUser> {
  return request<AuthUser>(`${API_BASE}/auth/me`);
}

export async function updateUser(id: number, data: { nome: string; cognome: string }): Promise<User> {
  return request<User>(`${API_BASE}/utenti/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
}

export async function deleteUser(id: number): Promise<void> {
  await request<void>(`${API_BASE}/utenti/${id}`, { method: 'DELETE' });
}

export async function getOpenRouterConfig(): Promise<OpenRouterConfig> {
  return request<OpenRouterConfig>(`${API_BASE}/openrouter/config`);
}

export async function fetchPrompts(sort = 'id', order = 'asc'): Promise<Prompt[]> {
  return request<Prompt[]>(`${API_BASE}/prompts?sort=${sort}&order=${order}`);
}

export async function createPrompt(data: { titolo: string; descrizione: string }): Promise<Prompt> {
  return request<Prompt>(`${API_BASE}/prompts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
}

export async function updatePrompt(id: number, data: { titolo: string; descrizione: string }): Promise<Prompt> {
  return request<Prompt>(`${API_BASE}/prompts/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
}

export async function deletePrompt(id: number): Promise<void> {
  await request<void>(`${API_BASE}/prompts/${id}`, { method: 'DELETE' });
}

export async function sendChatMessage(messages: ChatMessage[], context: string): Promise<any> {
  return request<any>(`${API_BASE}/chat/send`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages, context }),
  });
}

export async function getPromptById(id: number): Promise<Prompt> {
  return request<Prompt>(`${API_BASE}/prompts/${id}`);
}

export async function saveOpenRouterConfig(data: {
  apiKey: string;
  apiUrl: string;
  modello: string;
  temperatura: number;
  maxTokens: number;
}): Promise<OpenRouterConfig> {
  return request<OpenRouterConfig>(`${API_BASE}/openrouter/config`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
}
