# @repo/eslint-config

ESLint configuration package for the monorepo, powered by [@fullstacksjs/eslint-config](https://github.com/fullstacksjs/eslint-config).

## Overview

This package provides shared ESLint configurations for all apps and packages in the monorepo. It uses the powerful
`@fullstacksjs/eslint-config` which provides:

- ⚡️ **Auto Module Detection** - Automatically enables ESLint plugins based on your `package.json` dependencies
- 🎯 **Zero Configuration** - Works out of the box with sensible defaults
- 🔧 **Highly Configurable** - Easy to customize for specific needs
- 🚀 **Performance Optimized** - Option to disable expensive rules in development

## Available Configurations

### `@repo/eslint-config/base`

Base configuration for TypeScript projects without frameworks.

### `@repo/eslint-config/next-js`

Configuration for Next.js applications with React support.

### `@repo/eslint-config/react-internal`

Configuration for React libraries and internal packages.

### `@repo/eslint-config/node`

Configuration for Node.js services and APIs.

## Usage

### Next.js Applications

```javascript
// eslint.config.js
import { config } from "@repo/eslint-config/next-js";

export default config;
```

### Node.js Services

```javascript
// eslint.config.js
import { config } from "@repo/eslint-config/node";

export default config;
```

### React Libraries

```javascript
// eslint.config.mjs
import { config } from "@repo/eslint-config/react-internal";

export default config;
```

### Base TypeScript Projects

```javascript
// eslint.config.js
import { config } from "@repo/eslint-config/base";

export default config;
```

## Features

### Automatic Plugin Detection

The configuration automatically detects and enables plugins based on your dependencies:

- **React**: Enables React, React Hooks, and JSX A11y plugins
- **Next.js**: Enables Next.js specific rules
- **TypeScript**: Full TypeScript support with type-aware linting
- **Testing**: Auto-detects Jest, Vitest, Cypress, Playwright
- **Node.js**: Node.js specific rules and globals

### Included Plugins

- `@eslint-react/eslint-plugin` - Modern React linting
- `@next/eslint-plugin-next` - Next.js best practices
- `eslint-plugin-import-x` - Import/export validation
- `eslint-plugin-perfectionist` - Code sorting and organization
- `eslint-plugin-promise` - Promise best practices
- `eslint-plugin-regexp` - Regular expression linting
- `eslint-plugin-turbo` - Turborepo specific rules
- `typescript-eslint` - TypeScript support
- And many more...

### Performance Optimization

Each configuration includes the `disableExpensiveRules` option that disables performance-heavy rules in development while keeping them
active in CI environments.

### Turbo Integration

All configurations include Turborepo-specific rules:

- `turbo/no-undeclared-env-vars` - Ensures environment variables are properly declared

## Customization

You can extend any configuration with additional rules:

```javascript
import { config } from "@repo/eslint-config/next-js";

export default [
  ...config,
  {
    rules: {
      "no-console": "error",
      // Add your custom rules here
    },
  },
];
```

## Project Structure

```
apps/
  ├── web/                 # Next.js app (uses next-js config)
  ├── api-gateway/         # Node.js service (uses node config)
  └── auth-service/        # Node.js service (uses node config)
packages/
  ├── ui/                  # React library (uses react-internal config)
  ├── error-handler/       # Node.js library (uses node config)
  └── eslint-config/       # This package
```

## Scripts

Each app and package should include these scripts in their `package.json`:

```json
{
  "scripts": {
    "lint": "eslint . --max-warnings 0",
    "check-types": "tsc --noEmit"
  }
}
```

## Dependencies

This package automatically installs all necessary ESLint plugins and configurations. You don't need to install individual plugins in your
apps and packages.

## Migration

If you're migrating from the old configuration:

1. The package exports have been updated to use the new configurations
2. All existing imports should continue to work
3. New features like auto-detection and performance optimization are enabled by default

For more information about the underlying configuration, visit the
[@fullstacksjs/eslint-config documentation](https://github.com/fullstacksjs/eslint-config).
