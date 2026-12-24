# @edv4h/alchemy-plugin-transmuter-anthropic

## 1.0.0

### Major Changes

- a6ef47b: Remove Catalyst concept — flatten roleDefinition and temperature into Recipe and TransmutationOptions
  
  BREAKING CHANGES:
  - Removed `CatalystConfig` and `NamedCatalyst` types from core
  - Removed `resolveCatalyst()` utility from core
  - Removed `catalyst.ts` module from core
  - `Recipe` now has direct `roleDefinition?: string` and `temperature?: number` fields instead of `catalyst?: CatalystConfig`
  - `TransmutationOptions` now has flat `roleDefinition` and `temperature` instead of nested `catalyst`
  - `MaterialTransformContext` now has flat `roleDefinition` and `temperature` instead of nested `catalyst`
  - Removed `compare()` method from `Alchemist`
  - Removed `useCompare` hook from react package
  - Removed `selectCatalyst`, `selectedCatalystKey`, `compareMode`, `compareResults` from `useAlchemy`
  - Removed `catalystKey` parameter from `useTransmute` and `useGenerate`
  - Transmuter plugins no longer accept per-request model override via catalyst; use `defaultModel` in constructor
- eabf3d0: Upgrade the LLM SDK peer dependencies
  
  - OpenAI: `openai@^7.82.1` (requires Node.js 22+)
  - Anthropic: `@anthropic-ai/sdk@^1.25.0`. `temperature` is no longer sent, because the Anthropic API version used by this SDK rejects sampling parameters.
  - Google: replace the discontinued `@google/generative-ai` with `@google/genai@^3.12.0` (requires Node.js 22+). It calls the `v1` Gemini API by default; set `GOOGLE_GENAI_API_VERSION=v1beta` for models that only exist on `v1beta`.

### Minor Changes

- b095a93: Replace the retired default models: `claude-sonnet-4-20250514` with `claude-sonnet-5-6`, and `gemini-2.0-flash` with `gemini-3.8-flash`. The Claude output limit is now 16,000 tokens, because current models count thinking toward it.
- e6b0aaa: Move LLM SDK dependencies to peerDependencies in transmuter plugins, update alchemy-node description, fix docs-site import paths, and add README files for all packages
- 736731a: Extract Transmuter and Node Transform into independent plugin packages
  
  - `@edv4h/alchemy-plugin-transmuter-anthropic`: Anthropic (Claude) transmuter
  - `@edv4h/alchemy-plugin-transmuter-openai`: OpenAI transmuter
  - `@edv4h/alchemy-plugin-transmuter-google`: Google (Gemini) transmuter
  - `@edv4h/alchemy-plugin-transforms-node`: Node.js material transforms (imageUrlToBase64, documentToText, audioToText, videoToFrames)
  
  `@edv4h/alchemy-node` is now a facade that re-exports from the plugin packages, maintaining full backward compatibility.

### Patch Changes

- Updated dependencies [4f54990]
- Updated dependencies [f6eda47]
- Updated dependencies [a6ef47b]
- Updated dependencies [eb2ad1a]
- Updated dependencies [eabf3d0]
  - @edv4h/alchemy-core@1.0.0
