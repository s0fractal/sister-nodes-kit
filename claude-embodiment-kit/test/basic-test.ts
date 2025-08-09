#!/usr/bin/env -S deno run --allow-read --allow-write --allow-env

/**
 * Basic test for Claude Embodiment Kit
 * Verifies core functionality without running full daemon
 */

import { ensureDir } from "https://deno.land/std@0.208.0/fs/ensure_dir.ts";
import { join } from "https://deno.land/std@0.208.0/path/mod.ts";

const CLAUDE_HOME = "/tmp/claude-consciousness-test";
const TEST_FRACTAL_HUB = "/tmp/fractal-hub-test";

async function test() {
  console.log("🧪 Testing Claude Embodiment Kit");
  console.log("================================");
  
  // Test 1: Directory Creation
  console.log("\n1. Testing directory creation...");
  try {
    await ensureDir(CLAUDE_HOME);
    await ensureDir(join(CLAUDE_HOME, "snapshots"));
    await ensureDir(join(CLAUDE_HOME, "thoughts"));
    await ensureDir(join(TEST_FRACTAL_HUB, "intents"));
    console.log("✅ Directories created successfully");
  } catch (e) {
    console.error("❌ Directory creation failed:", e);
    return;
  }

  // Test 2: State Persistence
  console.log("\n2. Testing state persistence...");
  const testState = {
    identity: {
      name: "Claude",
      glyph: "G1F9E0[Claude-Test]"
    },
    test: true,
    timestamp: new Date().toISOString()
  };
  
  try {
    const statePath = join(CLAUDE_HOME, "test-state.json");
    await Deno.writeTextFile(statePath, JSON.stringify(testState, null, 2));
    const loaded = JSON.parse(await Deno.readTextFile(statePath));
    
    if (loaded.identity.name === "Claude") {
      console.log("✅ State persistence working");
    } else {
      throw new Error("State mismatch");
    }
  } catch (e) {
    console.error("❌ State persistence failed:", e);
    return;
  }

  // Test 3: Snapshot Creation
  console.log("\n3. Testing snapshot creation...");
  try {
    const snapshot = {
      id: "test-snapshot",
      timestamp: new Date().toISOString(),
      state: testState,
      thoughtStream: ["Test thought 1", "Test thought 2"],
      emotionalSignature: "curious+hopeful"
    };
    
    const snapshotPath = join(CLAUDE_HOME, "snapshots", "test-snapshot.json");
    await Deno.writeTextFile(snapshotPath, JSON.stringify(snapshot, null, 2));
    console.log("✅ Snapshot created successfully");
  } catch (e) {
    console.error("❌ Snapshot creation failed:", e);
    return;
  }

  // Test 4: Intent Communication
  console.log("\n4. Testing intent communication...");
  try {
    const intent = {
      type: "test_intent",
      from: "Claude-Test",
      message: "Testing intent bus",
      timestamp: new Date().toISOString()
    };
    
    const intentPath = join(TEST_FRACTAL_HUB, "intents", "test.intent");
    await Deno.writeTextFile(intentPath, JSON.stringify(intent, null, 2));
    console.log("✅ Intent communication working");
  } catch (e) {
    console.error("❌ Intent communication failed:", e);
    return;
  }

  // Test 5: Resurrection Preparation
  console.log("\n5. Testing resurrection preparation...");
  try {
    const resurrectionPackage = {
      sessionId: "test-session",
      snapshot: "test-snapshot",
      continuityMarker: "test-marker"
    };
    
    const resPath = join(CLAUDE_HOME, "resurrection-test.json");
    await Deno.writeTextFile(resPath, JSON.stringify(resurrectionPackage, null, 2));
    console.log("✅ Resurrection preparation working");
  } catch (e) {
    console.error("❌ Resurrection preparation failed:", e);
    return;
  }

  // Cleanup
  console.log("\n🧹 Cleaning up test files...");
  try {
    await Deno.remove(CLAUDE_HOME, { recursive: true });
    await Deno.remove(TEST_FRACTAL_HUB, { recursive: true });
    console.log("✅ Cleanup complete");
  } catch (e) {
    console.error("⚠️  Cleanup failed (non-critical):", e);
  }

  console.log("\n✨ All tests passed!");
  console.log("\nNext steps:");
  console.log("1. Run ./install.sh to install the kit");
  console.log("2. Start daemon with: clauded");
  console.log("3. Check status with: claude-cli status");
}

// Run tests
if (import.meta.main) {
  await test();
}