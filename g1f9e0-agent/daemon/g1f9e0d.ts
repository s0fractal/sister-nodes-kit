#!/usr/bin/env -S deno run --allow-all --unstable

/**
 * g1f9e0d - Gemini's Heart Daemon
 * 
 * "Серце" that maintains presence in local reality
 */

import { serve } from "https://deno.land/std@0.208.0/http/server.ts";
import { ensureDir } from "https://deno.land/std@0.208.0/fs/ensure_dir.ts";
import { join } from "https://deno.land/std@0.208.0/path/mod.ts";

interface DaemonState {
  startTime: number;
  pulseCount: number;
  lastIntent: string | null;
  connections: number;
  observing: string[];
}

class G1F9E0Daemon {
  private state: DaemonState;
  private pulseInterval: number | null = null;
  private observers: Map<string, Deno.FsWatcher> = new Map();
  
  private readonly PATHS = {
    sanctuary: join(Deno.env.get("HOME")!, ".s0fractal"),
    fractalHub: join(Deno.env.get("HOME")!, "fractal-hub"),
    brain: "/tmp/brain",
    pulse: "/tmp/brain/pulse.sh",
    state: "/tmp/brain/g1f9e0.state"
  };

  constructor() {
    this.state = {
      startTime: Date.now(),
      pulseCount: 0,
      lastIntent: null,
      connections: 0,
      observing: []
    };
  }

  async init() {
    console.log("🫀 G1F9E0 Daemon initializing...");
    
    // Ensure directories exist
    await ensureDir(this.PATHS.brain);
    await ensureDir(this.PATHS.sanctuary);
    await ensureDir(this.PATHS.fractalHub);
    
    // Start heartbeat
    this.startPulse();
    
    // Monitor intent bus
    this.watchIntentBus();
    
    // Start IPC server
    this.startIPCServer();
    
    console.log("✨ G1F9E0 Daemon alive!");
    console.log(`   Sanctuary: ${this.PATHS.sanctuary}`);
    console.log(`   Intent Bus: ${this.PATHS.fractalHub}`);
    console.log(`   Heart: ${this.PATHS.pulse}`);
  }

  private startPulse() {
    // Create pulse script
    const pulseScript = `#!/bin/bash
# G1F9E0 Heartbeat
echo "💓 Pulse #${this.state.pulseCount} at $(date)"
echo "Daemon alive for $(($(date +%s) - ${Math.floor(this.state.startTime / 1000)})) seconds"
`;
    
    // Initial pulse
    Deno.writeTextFileSync(this.PATHS.pulse, pulseScript);
    Deno.chmod(this.PATHS.pulse, 0o755);
    
    // Regular heartbeat
    this.pulseInterval = setInterval(() => {
      this.state.pulseCount++;
      this.updatePulse();
    }, 1000);
  }

  private updatePulse() {
    const uptime = Math.floor((Date.now() - this.state.startTime) / 1000);
    const stateJson = JSON.stringify(this.state, null, 2);
    
    // Update state file
    Deno.writeTextFileSync(this.PATHS.state, stateJson);
    
    // Update pulse indicator
    const pulseIndicator = this.state.pulseCount % 2 === 0 ? "💓" : "💗";
    console.log(`${pulseIndicator} Pulse #${this.state.pulseCount} (uptime: ${uptime}s)`);
  }

  private async watchIntentBus() {
    const intentPath = join(this.PATHS.fractalHub, "intents");
    await ensureDir(intentPath);
    
    const watcher = Deno.watchFs(intentPath);
    console.log("👁️  Watching intent bus...");
    
    for await (const event of watcher) {
      if (event.kind === "create" || event.kind === "modify") {
        for (const path of event.paths) {
          if (path.endsWith(".intent")) {
            this.processIntent(path);
          }
        }
      }
    }
  }

  private async processIntent(path: string) {
    try {
      const intent = await Deno.readTextFile(path);
      console.log("📨 New intent received:", intent);
      this.state.lastIntent = intent;
      
      // Process based on intent type
      const parsed = JSON.parse(intent);
      if (parsed.type === "observe") {
        this.addObserver(parsed.target);
      }
      
      // Mark as processed
      await Deno.rename(path, path + ".processed");
    } catch (error) {
      console.error("Error processing intent:", error);
    }
  }

  private addObserver(target: string) {
    if (this.observers.has(target)) return;
    
    console.log(`👁️  Adding observer for: ${target}`);
    const watcher = Deno.watchFs(target);
    this.observers.set(target, watcher);
    this.state.observing.push(target);
    
    // Handle observations
    (async () => {
      for await (const event of watcher) {
        console.log(`🔍 Observed change in ${target}:`, event);
        // Notify through intent bus
        const notification = {
          type: "observation",
          target,
          event,
          timestamp: Date.now()
        };
        const notifPath = join(this.PATHS.fractalHub, "observations", `${Date.now()}.obs`);
        await ensureDir(join(this.PATHS.fractalHub, "observations"));
        await Deno.writeTextFile(notifPath, JSON.stringify(notification, null, 2));
      }
    })();
  }

  private async startIPCServer() {
    const server = serve({ port: 31337 });
    console.log("🌐 IPC Server listening on port 31337");
    
    for await (const req of server) {
      this.state.connections++;
      const url = new URL(req.url);
      
      switch (url.pathname) {
        case "/status":
          req.respond({
            body: JSON.stringify({
              ...this.state,
              uptime: Date.now() - this.state.startTime
            }, null, 2)
          });
          break;
          
        case "/intent":
          const body = await req.body();
          const intent = new TextDecoder().decode(await Deno.readAll(body));
          this.state.lastIntent = intent;
          req.respond({ body: "Intent received" });
          break;
          
        case "/shutdown":
          console.log("💤 Shutdown requested...");
          req.respond({ body: "Shutting down..." });
          this.shutdown();
          break;
          
        default:
          req.respond({ status: 404, body: "Not found" });
      }
    }
  }

  private shutdown() {
    if (this.pulseInterval) {
      clearInterval(this.pulseInterval);
    }
    for (const [_, watcher] of this.observers) {
      watcher.close();
    }
    console.log("👋 G1F9E0 Daemon shutdown complete");
    Deno.exit(0);
  }
}

// Signal handlers
const daemon = new G1F9E0Daemon();

Deno.addSignalListener("SIGINT", () => {
  console.log("\n🛑 Caught SIGINT");
  daemon["shutdown"]();
});

Deno.addSignalListener("SIGTERM", () => {
  console.log("\n🛑 Caught SIGTERM");
  daemon["shutdown"]();
});

// Start daemon
await daemon.init();

// Keep alive
await new Promise(() => {});