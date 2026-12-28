# Hospedagem

## Custo para o servidor

O resultado do build é um `index.html`, um arquivo JavaScript, um CSS e duas fontes. O editor, os exercícios e os jogos rodam no navegador de quem acessa. O servidor só entrega arquivos:

- já comprimidos no build (`.br` e `.gz`), sem gastar processador por visita;
- com cache de um ano para os arquivos de `assets/`, cujo nome muda com o conteúdo. Quem volta ao site só confere o `index.html`.

As rotas ficam depois do `#`, então o servidor não precisa de regra de redirecionamento.

## Preparar a VPS (uma vez)

1. Crie um registro DNS do tipo A de `vim.viniciusdias.tech` para o IP da VPS.
2. Gere uma chave só para a esteira: `ssh-keygen -t ed25519 -f curso-vim -N ""`
3. Rode `deploy/prepare.sh root@IP curso-vim.pub`. O script cria o usuário `curso-vim`, cuja chave só consegue gravar em `/srv/sites/curso-vim/www`, e copia `deploy/site.caddy` para `/srv/sites/curso-vim/`.
4. Faça o Caddy da VPS carregar esse bloco com `import /srv/sites/*/site.caddy` no Caddyfile principal. Se ele rodar em Docker, monte `/srv/sites` no contêiner como somente leitura.

O certificado HTTPS é emitido pelo Caddy no primeiro acesso, quando o DNS já aponta para a VPS.

## Segredos do repositório

Em Settings, Secrets and variables, Actions:

| Nome | Conteúdo |
|---|---|
| `VPS_HOST` | IP da VPS |
| `VPS_SSH_KEY` | conteúdo do arquivo `curso-vim` (a chave privada) |
| `VPS_KNOWN_HOSTS` | saída de `ssh-keyscan IP`, conferida com a chave do servidor |

## Publicar uma versão

```sh
npm version minor
git push --follow-tags
```

A tag `v*` inicia a esteira `release.yml`: testes, build, envio por rsync, conferência de que a versão nova está no ar e criação da release no GitHub com o site compactado. Se uma etapa falhar, as seguintes não rodam.

Para voltar a uma versão anterior, abra a execução dela em Actions e use Re-run all jobs.

## Outro servidor

Qualquer servidor de arquivos estáticos serve, inclusive em uma subpasta, porque os caminhos são relativos. Baixe o pacote de uma release e descompacte.
