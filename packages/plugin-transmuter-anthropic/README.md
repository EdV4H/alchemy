# @edv4h/alchemy-plugin-transmuter-anthropic

Anthropic (Claude) transmuter plugin for the Alchemy framework — connects to Claude models via the Anthropic SDK.

## Install

```bash
pnpm add @edv4h/alchemy-plugin-transmuter-anthropic @anthropic-ai/sdk
```

**Peer dependency:** `@anthropic-ai/sdk@^1.25.0`

## Usage

```ts
import { Alchemist } from "@edv4h/alchemy-node";
import { AnthropicTransmuter } from "@edv4h/alchemy-plugin-transmuter-anthropic";

const alchemist = new Alchemist({
  transmuter: new AnthropicTransmuter({
    apiKey: process.env.ANTHROPIC_API_KEY,
  }),
});
```

## Configuration

```ts
interface AnthropicTransmuterConfig {
  apiKey?: string;       // defaults to ANTHROPIC_API_KEY env var
  defaultModel?: string; // defaults to "claude-sonnet-4-20250514"
}
```

> **Note:** `temperature` is ignored by this transmuter. `@anthropic-ai/sdk` v1 uses an API version that rejects sampling parameters (`temperature`, `top_p`, `top_k`) on every model.

## License

MIT
