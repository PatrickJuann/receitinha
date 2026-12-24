const { defineConfig } = require('eslint/config')
const expo = require('eslint-config-expo/flat')

module.exports = defineConfig([
  expo,
  { ignores: ['dist/*', 'supabase/functions/*'] },
  // o login nativo só carrega na hora de usar, porque não existe no navegador
  { files: ['src/dados/entrar.ts'], rules: { '@typescript-eslint/no-require-imports': 'off' } },
  { rules: { 'react/display-name': 'off' } },
])
