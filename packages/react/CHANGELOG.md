# @edv4h/alchemy-react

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

### Minor Changes

- 1a81407: Add multi-variation generation feature: `Alchemist.generate()` runs the same recipe N times in parallel and returns `Record<string, TOutput | { error: Error }>`. Includes `useGenerate` hook and `useAlchemy` generate mode integration for React (per-variation results typed as `TOutput | { error: string }`), with ModeSelector/GenerateCountStepper/VariationResultsGrid UI components.

### Patch Changes

- Updated dependencies [4f54990]
- Updated dependencies [f6eda47]
- Updated dependencies [a6ef47b]
- Updated dependencies [eb2ad1a]
- Updated dependencies [eabf3d0]
  - @edv4h/alchemy-core@1.0.0

## 0.1.0

### Minor Changes

- ecd52a9: Add headless React hooks (useTransmute, useCompare, useAlchemy) for client-side transmutation workflows. Extract buildMessages() in OpenAITransmuter to deduplicate transmute/stream methods.
- 6d0601a: Type safety improvements: MaterialInput discriminated union, generic useAlchemy<TOutput>, custom error hierarchy, Language type hints. Alchemist.compare() now uses Promise.allSettled for partial failure resilience. TextRefiner adds getFormatInstructions(). VideoMaterialPart gains base64 support. Stub transforms throw by default. Remove unused ToolDefinition. Extract toMaterialParts() to core. Deduplicate Zod helpers in demo app.

### Patch Changes

- Updated dependencies [6d0601a]
  - @edv4h/alchemy-core@0.1.0
