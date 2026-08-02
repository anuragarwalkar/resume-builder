export interface WebMCPToolDefinition {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  execute: (args: Record<string, unknown>) => Promise<string>;
}

export interface ModelContext {
  registerTool(tool: WebMCPToolDefinition): Promise<void>;
  listTools?(): Promise<WebMCPToolDefinition[]>;
}

declare global {
  interface Document {
    modelContext?: ModelContext;
  }
}
