export interface LightState {
  state: string;
  attributes: {
    friendly_name?: string; brightness?: number; rgb_color?: number[];
    supported_color_modes?: string[]; color_temp_kelvin?: number;
    [key: string]: unknown;
  };
}
export interface Hass {
  states: Record<string, LightState>;
  services?: Record<string, Record<string, unknown>>;
  config?: { latitude?: number | null; longitude?: number | null };
  locale: { language: string };
  themes: { darkMode: boolean };
  user?: { is_admin: boolean };
  loadBackendTranslation?(
    category: "exceptions", integration: string,
  ): Promise<(key: string, placeholders?: Record<string, string>) => string>;
  callWS<T>(message: Record<string, unknown>): Promise<T>;
  callService(domain: string, service: string, data?: Record<string, unknown>): Promise<unknown>;
  fetchWithAuth(path: string, init?: RequestInit): Promise<Response>;
  connection: {
    subscribeMessage<T>(callback: (data: T) => void, message: Record<string, unknown>): Promise<() => void>;
  };
}
