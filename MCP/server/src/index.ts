#!/usr/bin/env node

import { annotations, availability } from "./windguild.js";
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  McpError,
  ErrorCode,
} from "@modelcontextprotocol/sdk/types.js";
import { exec } from "child_process";
import { promisify } from "util";
import { readFile } from "fs/promises";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const execAsync = promisify(exec);
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Path to luatool.exe (relative to MCP server)
const LUATOOL_PATH = join(__dirname, "../../runtime/luatool.exe");
const API_DOCS_PATH = join(__dirname, "../../../docs/API");

class UmbrellaMCPServer {
  private server: Server;

  constructor() {
    this.server = new Server(
      {
        name: "umbrella-mcp-server",
        version: "1.1.0",
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.setupToolHandlers();

    this.server.onerror = (error) => console.error("[MCP Error]", error);
    process.on("SIGINT", async () => {
      await this.server.close();
      process.exit(0);
    });
  }

  private setupToolHandlers() {
    this.server.setRequestHandler(ListToolsRequestSchema, async () => ({
      tools: [
        {
          name: "umbrella_check",
          description: "Check Lua script for syntax errors, API usage, localization issues, and more using luatool.exe check",
          inputSchema: {
            type: "object",
            properties: {
              file_path: {
                type: "string",
                description: "Path to the .lua script file to check",
              },
              against: {
                type: "string",
                description: "Optional path to compare against (to detect breaking changes in menu items)",
              },
              with_log: {
                type: "boolean",
                description: "Show errors from debug.log after last reload (use --log flag)",
              },
            },
            required: ["file_path"],
          },
        },
        {
          name: "umbrella_data",
          description: "Get game data (abilities, items, units) from Dota 2 using luatool.exe data",
          inputSchema: {
            type: "object",
            properties: {
              type: {
                type: "string",
                enum: ["ability", "item", "unit", "find"],
                description: "Type of data to retrieve",
              },
              name: {
                type: "string",
                description: "Name of ability/item/unit, or search query for 'find' type",
              },
            },
            required: ["type", "name"],
          },
        },
        {
          name: "umbrella_new",
          description: "Create a new Lua script with qLocalizer and menu template using luatool.exe new",
          inputSchema: {
            type: "object",
            properties: {
              file_path: {
                type: "string",
                description: "Path where the new .lua script will be created",
              },
              title: {
                type: "string",
                description: "Optional script title for the menu (defaults to filename)",
              },
              prefix: {
                type: "string",
                description: "Optional 2-3 letter prefix for localization keys",
              },
            },
            required: ["file_path"],
          },
        },
        {
          name: "umbrella_migrate",
          description: "Migrate old script to use qLocalizer and modern menu patterns using luatool.exe migrate",
          inputSchema: {
            type: "object",
            properties: {
              file_path: {
                type: "string",
                description: "Path to the existing .lua script to migrate",
              },
              prefix: {
                type: "string",
                description: "2-3 letter prefix for localization keys",
              },
            },
            required: ["file_path", "prefix"],
          },
        },
        {
          name: "umbrella_version",
          description: "Get luatool.exe version and check for updates",
          inputSchema: {
            type: "object",
            properties: {},
          },
        },
        {
          name: "umbrella_windguild",
          description: "List Windguild annotations or read a module such as helpers/XHelpers/XNeutralCamps. Omit .lua.",
          inputSchema: { type: "object", properties: { module: { type: "string" }, start: { type: "integer", minimum: 1 } } },
        },
        {
          name: "umbrella_windguild_status",
          description: "Read a completed WindguildCheck scan from the configured Umbrella log. No live calls.",
          inputSchema: { type: "object", properties: { phase: { type: "string", enum: ["latest", "loaded", "game"] } } },
        },
        {
          name: "umbrella_get_api",
          description: "Get Umbrella API documentation for a specific module",
          inputSchema: {
            type: "object",
            properties: {
              module: {
                type: "string",
                description: "Module name (e.g., 'NPC', 'Render', 'Entity', 'Ability')",
              },
            },
            required: ["module"],
          },
        },
      ],
    }));

    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      try {
        switch (request.params.name) {
          case "umbrella_check":
            return await this.handleCheck(request.params.arguments);
          case "umbrella_data":
            return await this.handleData(request.params.arguments);
          case "umbrella_new":
            return await this.handleNew(request.params.arguments);
          case "umbrella_migrate":
            return await this.handleMigrate(request.params.arguments);
          case "umbrella_version":
            return await this.handleVersion();
          case "umbrella_windguild":
            return { content: [{ type: "text", text: await annotations(request.params.arguments ?? {}) }] };
          case "umbrella_windguild_status":
            return { content: [{ type: "text", text: await availability(request.params.arguments?.phase as string | undefined) }] };
          case "umbrella_get_api":
            return await this.handleGetAPI(request.params.arguments);
          default:
            throw new McpError(
              ErrorCode.MethodNotFound,
              `Unknown tool: ${request.params.name}`
            );
        }
      } catch (error: any) {
        throw new McpError(
          ErrorCode.InternalError,
          `Tool execution failed: ${error.message}`
        );
      }
    });
  }

  private async handleCheck(args: any) {
    const { file_path, against, with_log } = args;

    let command = `"${LUATOOL_PATH}" check "${file_path}"`;
    if (against) {
      command += ` --against "${against}"`;
    }
    if (with_log) {
      command += ` --log`;
    }

    try {
      const { stdout, stderr } = await execAsync(command, {
        encoding: "utf8",
      });

      return {
        content: [
          {
            type: "text",
            text: `Script check completed:\n\n${stdout}${stderr ? `\nStderr: ${stderr}` : ""}`,
          },
        ],
      };
    } catch (error: any) {
      // luatool.exe returns non-zero exit code on warnings/errors
      return {
        content: [
          {
            type: "text",
            text: `Script check found issues:\n\n${error.stdout || error.message}`,
          },
        ],
      };
    }
  }

  private async handleData(args: any) {
    const { type, name } = args;

    let command = `"${LUATOOL_PATH}" data ${type}`;
    if (name) {
      command += ` ${name}`;
    }

    try {
      const { stdout } = await execAsync(command, { encoding: "utf8" });

      return {
        content: [
          {
            type: "text",
            text: `Game data:\n\n${stdout}`,
          },
        ],
      };
    } catch (error: any) {
      throw new Error(`Failed to get game data: ${error.message}`);
    }
  }

  private async handleNew(args: any) {
    const { file_path, title, prefix } = args;

    let command = `"${LUATOOL_PATH}" new "${file_path}"`;
    if (title) {
      command += ` --title "${title}"`;
    }
    if (prefix) {
      command += ` --prefix ${prefix}`;
    }

    try {
      const { stdout } = await execAsync(command, { encoding: "utf8" });

      return {
        content: [
          {
            type: "text",
            text: `New script created:\n\n${stdout}`,
          },
        ],
      };
    } catch (error: any) {
      throw new Error(`Failed to create new script: ${error.message}`);
    }
  }

  private async handleMigrate(args: any) {
    const { file_path, prefix } = args;

    const command = `"${LUATOOL_PATH}" migrate "${file_path}" --prefix ${prefix}`;

    try {
      const { stdout } = await execAsync(command, { encoding: "utf8" });

      return {
        content: [
          {
            type: "text",
            text: `Script migrated:\n\n${stdout}`,
          },
        ],
      };
    } catch (error: any) {
      throw new Error(`Failed to migrate script: ${error.message}`);
    }
  }

  private async handleVersion() {
    const command = `"${LUATOOL_PATH}" version`;

    try {
      const { stdout } = await execAsync(command, { encoding: "utf8" });

      return {
        content: [
          {
            type: "text",
            text: `luatool.exe version:\n\n${stdout}`,
          },
        ],
      };
    } catch (error: any) {
      throw new Error(`Failed to get version: ${error.message}`);
    }
  }

  private async handleGetAPI(args: any) {
    const { module } = args;

    if (typeof module !== "string" || !/^\w+$/.test(module)) throw Error("Invalid API module");
    const apiFilePath = join(API_DOCS_PATH, `${module}.md`);

    try {
      const content = await readFile(apiFilePath, "utf8");

      return {
        content: [
          {
            type: "text",
            text: `API Documentation for ${module}:\n\n${content}`,
          },
        ],
      };
    } catch (error: any) {
      throw new Error(`API documentation not found for module '${module}'. Available modules are in docs/API/ directory.`);
    }
  }

  async run() {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    console.error("Umbrella MCP server running on stdio");
  }
}

const server = new UmbrellaMCPServer();
server.run().catch(console.error);
