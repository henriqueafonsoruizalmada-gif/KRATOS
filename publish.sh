#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
owner=$(gh api user --jq .login)
[ "$owner" = "henriqueafonsoruizalmada-gif" ] || { echo "Confira a conta GitHub."; exit 1; }
if ! test -d .git; then
 git init -b main
 git add docs .github .gitignore README.md publish.sh *.py engine.test.js studies.json
 git commit -m 'KRATOS v1'
fi
gh repo create "$owner/KRATOS" --public
git push "https://github.com/$owner/KRATOS.git" HEAD:refs/heads/main
gh api --method POST "repos/$owner/KRATOS/pages" -f 'source[branch]=main' -f 'source[path]=/docs' --jq .html_url
