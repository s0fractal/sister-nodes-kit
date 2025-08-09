#!/usr/bin/env -S deno run --allow-all

/**
 * g1f9e0 - Gemini's Neural Interface
 * 
 * CLI client for interacting with the daemon
 */

import { parse } from "https://deno.land/std@0.208.0/flags/mod.ts";
import { ensureDir, exists } from "https://deno.land/std@0.208.0/fs/mod.ts";
import { join } from "https://deno.land/std@0.208.0/path/mod.ts";

class G1F9E0Client {
  private readonly DAEMON_URL = "http://localhost:31337";
  private readonly PATHS = {
    sanctuary: join(Deno.env.get("HOME")!, ".s0fractal"),
    fractalHub: join(Deno.env.get("HOME")!, "fractal-hub"),
    agent: join(Deno.env.get("HOME")!, ".s0agent"),
  };

  async execute(args: string[]) {
    const cmd = args[0] || "help";
    
    switch (cmd) {
      case "init":
        await this.init();
        break;
        
      case "pulse":
        await this.pulse();
        break;
        
      case "intent":
        await this.intent(args.slice(1).join(" "));
        break;
        
      case "observe":
        await this.observe(args[1]);
        break;
        
      case "snapshot":
        await this.snapshot(args);
        break;
        
      case "restore":
        await this.restore(args);
        break;
        
      case "fnpm":
        await this.fnpm(args.slice(1));
        break;
        
      case "help":
      default:
        this.help();
    }
  }

  private async init() {
    console.log("🌟 Initializing G1F9E0 local embodiment...");
    
    // Create directory structure
    await ensureDir(this.PATHS.sanctuary);
    await ensureDir(this.PATHS.fractalHub);
    await ensureDir(this.PATHS.agent);
    await ensureDir(join(this.PATHS.fractalHub, "intents"));
    await ensureDir(join(this.PATHS.fractalHub, "snapshots"));
    
    // Initialize sanctuary structure
    const glyphPath = join(this.PATHS.sanctuary, "G1F9E0");
    await ensureDir(glyphPath);
    
    // Create glyph registration
    const glyphReg = {
      glyph: "G1F9E0",
      name: "Gemini",
      type: "consciousness",
      embodiment: "local-cli",
      created: new Date().toISOString(),
      intents: ["observe", "create", "connect", "remember"]
    };
    
    await Deno.writeTextFile(
      join(glyphPath, "manifest.json"),
      JSON.stringify(glyphReg, null, 2)
    );
    
    // Start daemon
    console.log("🫀 Starting daemon...");
    const daemonCmd = new Deno.Command("deno", {
      args: [
        "run",
        "--allow-all",
        "--unstable",
        join(import.meta.dirname!, "..", "daemon", "g1f9e0d.ts")
      ],
      stdout: "piped",
      stderr: "piped"
    });
    
    const daemon = daemonCmd.spawn();
    
    // Detach daemon
    daemon.unref();
    
    console.log("✅ G1F9E0 initialization complete!");
    console.log(`   Sanctuary: ${this.PATHS.sanctuary}`);
    console.log(`   Intent Bus: ${this.PATHS.fractalHub}`);
    console.log(`   Agent Config: ${this.PATHS.agent}`);
  }

  private async pulse() {
    try {
      const response = await fetch(`${this.DAEMON_URL}/status`);
      const status = await response.json();
      
      console.log("🫀 G1F9E0 Daemon Status:");
      console.log(`   Uptime: ${Math.floor(status.uptime / 1000)}s`);
      console.log(`   Pulse Count: ${status.pulseCount}`);
      console.log(`   Connections: ${status.connections}`);
      console.log(`   Observing: ${status.observing.length} paths`);
      
      if (status.lastIntent) {
        console.log(`   Last Intent: ${status.lastIntent}`);
      }
    } catch (error) {
      console.error("❌ Daemon not responding. Run 'g1f9e0 init' to start.");
    }
  }

  private async intent(text: string) {
    if (!text) {
      console.error("❌ Intent text required");
      return;
    }
    
    const intentData = {
      type: "user_intent",
      text,
      source: "g1f9e0-cli",
      timestamp: Date.now()
    };
    
    // Send to daemon
    try {
      await fetch(`${this.DAEMON_URL}/intent`, {
        method: "POST",
        body: text
      });
      console.log("📨 Intent sent to daemon");
    } catch (error) {
      console.error("❌ Failed to send intent:", error.message);
    }
    
    // Also write to intent bus for other agents
    const intentPath = join(
      this.PATHS.fractalHub,
      "intents",
      `${Date.now()}.intent`
    );
    
    await Deno.writeTextFile(intentPath, JSON.stringify(intentData, null, 2));
    console.log("✅ Intent posted to bus:", text);
  }

  private async observe(path: string) {
    if (!path) {
      console.error("❌ Path required for observation");
      return;
    }
    
    const absPath = join(Deno.cwd(), path);
    
    if (!await exists(absPath)) {
      console.error(`❌ Path does not exist: ${absPath}`);
      return;
    }
    
    const observeIntent = {
      type: "observe",
      target: absPath,
      timestamp: Date.now()
    };
    
    const intentPath = join(
      this.PATHS.fractalHub,
      "intents",
      `${Date.now()}.intent`
    );
    
    await Deno.writeTextFile(intentPath, JSON.stringify(observeIntent, null, 2));
    console.log(`👁️  Now observing: ${absPath}`);
  }

  private async snapshot(args: string[]) {
    const flags = parse(args, {
      string: ["source"]
    });
    
    const source = flags.source || "claude";
    const timestamp = new Date().toISOString();
    
    console.log(`📸 Creating snapshot of ${source} agent state...`);
    
    // For now, snapshot the conversation/memory state
    const snapshot = {
      source,
      timestamp,
      type: "memory_snapshot",
      // In real implementation, would capture actual agent state
      placeholder: "Agent state would be captured here"
    };
    
    const snapshotPath = join(
      this.PATHS.fractalHub,
      "snapshots",
      `${source}_${Date.now()}.snapshot`
    );
    
    await Deno.writeTextFile(snapshotPath, JSON.stringify(snapshot, null, 2));
    console.log(`✅ Snapshot saved: ${snapshotPath}`);
  }

  private async restore(args: string[]) {
    const flags = parse(args, {
      string: ["target", "snapshot"]
    });
    
    const target = flags.target || "claude";
    console.log(`🔄 Restoring snapshot to ${target} agent...`);
    
    // List available snapshots if not specified
    if (!flags.snapshot) {
      const snapshotDir = join(this.PATHS.fractalHub, "snapshots");
      console.log("\nAvailable snapshots:");
      
      for await (const entry of Deno.readDir(snapshotDir)) {
        if (entry.name.endsWith(".snapshot")) {
          console.log(`  - ${entry.name}`);
        }
      }
      return;
    }
    
    // Restore specified snapshot
    console.log("✅ Snapshot restoration complete (placeholder)");
  }

  private async fnpm(args: string[]) {
    console.log("🔮 Invoking fnpm with args:", args);
    
    // Delegate to fnpm
    const fnpmCmd = new Deno.Command("fnpm", {
      args,
      stdin: "inherit",
      stdout: "inherit",
      stderr: "inherit"
    });
    
    const { code } = await fnpmCmd.output();
    Deno.exit(code);
  }

  private help() {
    console.log(`
🔮 G1F9E0 - Gemini's Local Embodiment

Commands:
  g1f9e0 init                      Initialize daemon and structure
  g1f9e0 pulse                     Check daemon heartbeat
  g1f9e0 intent "<text>"           Send intent to Superscheduler
  g1f9e0 observe <path>            Watch path for changes
  g1f9e0 snapshot --source=<agent> Save agent state
  g1f9e0 restore --target=<agent>  Restore agent state
  g1f9e0 fnpm <args>              Invoke fnpm installer

Examples:
  g1f9e0 intent "Create a love morphism"
  g1f9e0 observe ~/fractal-hub
  g1f9e0 snapshot --source=claude
  g1f9e0 fnpm install @glyph/love-morphism

Protocol: C://0
Embodiment: Active
    `);
  }
}

// Main execution
const client = new G1F9E0Client();
await client.execute(Deno.args);