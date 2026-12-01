import {globSync} from 'glob'
import {mkdirSync, mkdtempSync, rmSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'

describe('glob ignore security regressions', () => {
  test('rejects amplified ignore patterns at the pattern expansion limit', () => {
    const payload = Array.from(
      {length: 14},
      (_, i) => `**/../x${i}/y${i}`
    ).join('/')

    expect(() => globSync('*', {ignore: [payload]})).toThrow(
      /too many patterns/
    )
  })

  test('treats braces in the ignore root as literal characters', () => {
    const directory = mkdtempSync(join(tmpdir(), 'setup-azd-glob-'))
    const root = join(directory, 'root{7,8}')

    try {
      mkdirSync(root)
      writeFileSync(join(root, 'skip.log'), '')
      writeFileSync(join(root, 'keep.log'), '')

      expect(
        globSync('*.log', {cwd: root, root, ignore: ['/skip.log']})
      ).toEqual(['keep.log'])
    } finally {
      rmSync(directory, {recursive: true, force: true})
    }
  })
})
