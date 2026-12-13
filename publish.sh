#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
owner=$(gh api user --jq .login)
[ "$owner" = "henriqueafonsoruizalmada-gif" ] || { echo "Confira a conta GitHub."; exit 1; }
repo="$owner/KRATOS"
if ! test -d .git; then
  git init -b main
  git add docs .github .gitignore README.md publish.sh *.py engine.test.js studies.json
  git -c user.name=KRATOS -c user.email="$owner@users.noreply.github.com" commit -m 'KRATOS v1.1'
fi
if ! gh api "repos/$repo" --silent 2>/dev/null; then
  gh repo create "$repo" --public
fi
target=$(gh api "repos/$repo" --jq 'select(.private == false and .permissions.push == true and .fork == false) | .full_name')
[ "$target" = "$repo" ] || { echo 'Destino incompatível ou sem permissão de escrita.'; exit 1; }
remote="https://github.com/$repo.git"
github_git() {
  git -c credential.helper= -c 'credential.helper=!gh auth git-credential' "$@"
}
refs=$(github_git ls-remote "$remote")
if [[ -z "$refs" ]]; then
  github_git push "$remote" HEAD:refs/heads/main
elif [[ "$(github_git ls-remote "$remote" refs/heads/main | cut -f1)" != "$(git rev-parse HEAD)" ]]; then
  echo 'O repositório já contém trabalho diferente. Publicação interrompida.'
  exit 1
fi
if ! gh api "repos/$repo/pages" --silent 2>/dev/null; then
  gh api --method POST "repos/$repo/pages" -f 'source[branch]=main' -f 'source[path]=/docs' --silent
fi
url=$(gh api "repos/$repo/pages" --jq .html_url)
echo "https://github.com/$repo"
for attempt in {1..30}; do
  if curl --max-time 10 -fsSL "$url" 2>/dev/null | grep -q 'KRATOS' && curl --max-time 10 -fsSL "${url%/}/backup.js" 2>/dev/null | grep -q 'parseBackup'; then
    echo "Aplicativo disponível em $url"
    exit 0
  fi
  sleep 6
done
echo "Não foi possível confirmar o build em $url. Confira Actions e Pages."
exit 1
