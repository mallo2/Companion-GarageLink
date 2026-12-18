export type ToolNotifications = {
  getToken: (requestPermission: boolean) => Promise<string | null>;
  addListener: (
    onToolAvailable: (toolName: string) => void,
  ) => Promise<{ remove: () => void }>;
};

export const toolNotifications: ToolNotifications | null = null;
