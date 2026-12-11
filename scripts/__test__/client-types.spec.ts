import type { ResolvedConfig } from 'tsdown'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterEach, describe, expect, it } from 'vitest'
import { rewriteClientTypeImports } from '../client-types.js'

const TMP_DIR = fileURLToPath(new URL('./.tmp/', import.meta.url))
const OUT_DIR = path.join(TMP_DIR, 'dist/client')
const STUB_DIR = path.join(TMP_DIR, 'src/types')

function setup(files: Record<string, string>): void {
  for (const [file, content] of Object.entries(files)) {
    const target = path.join(TMP_DIR, file)
    fs.mkdirSync(path.dirname(target), { recursive: true })
    fs.writeFileSync(target, content)
  }
}

function config(overrides: Partial<ResolvedConfig> = {}): ResolvedConfig {
  return { outDir: OUT_DIR, watch: false, ...overrides } as ResolvedConfig
}

function readEntry(): string {
  return fs.readFileSync(path.join(OUT_DIR, 'index.d.ts'), 'utf-8')
}

afterEach(() => {
  fs.rmSync(TMP_DIR, { recursive: true, force: true })
})

describe('rewriteClientTypeImports', () => {
  const entry = [
    `import VPButton from './components/VPButton.vue'`,
    `import VPPostItem from './components/Posts/VPPostItem.vue'`,
    `import plumeClientConfig from './config.js'`,
    `export * from '../shared/index.js'`,
    ``,
  ].join('\n')

  it('rewrites `.vue` imports to declaration stubs', async () => {
    setup({
      'dist/client/index.d.ts': entry,
      'src/types/VPButton.d.ts': 'export default {}',
    })

    await rewriteClientTypeImports(config(), STUB_DIR)

    expect(readEntry()).toBe([
      `import VPButton from './types/VPButton.js'`,
      `import VPPostItem from './types/component.js'`,
      `import plumeClientConfig from './config.js'`,
      `export * from '../shared/index.js'`,
      ``,
    ].join('\n'))
  })

  it('falls back to the shared stub when no dedicated stub exists', async () => {
    setup({ 'dist/client/index.d.ts': entry })

    await rewriteClientTypeImports(config(), STUB_DIR)

    expect(readEntry()).not.toContain('.vue')
    expect(readEntry()).toContain(`from './types/component.js'`)
  })

  it('keeps the entry untouched without a generated entry file', async () => {
    setup({ 'dist/client/index.js': '' })

    await rewriteClientTypeImports(config(), STUB_DIR)

    expect(fs.existsSync(path.join(OUT_DIR, 'index.d.ts'))).toBe(false)
  })

  it('keeps the entry untouched when it has no `.vue` imports', async () => {
    const plain = `import plumeClientConfig from './config.js'\n`
    setup({ 'dist/client/index.d.ts': plain })

    await rewriteClientTypeImports(config(), STUB_DIR)

    expect(readEntry()).toBe(plain)
  })

  it('keeps the entry untouched in watch mode', async () => {
    setup({ 'dist/client/index.d.ts': entry, 'src/types/VPButton.d.ts': 'export default {}' })

    await rewriteClientTypeImports(config({ watch: true }), STUB_DIR)

    expect(readEntry()).toBe(entry)
  })
})
