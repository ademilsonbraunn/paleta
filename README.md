# paleta. — Gerador de Paletas de Cores

Extrai a alma de qualquer imagem. Projeto de portfólio Full Stack com foco em Canvas API e design.

## Demo

Abra o `index.html` no navegador ou hospede no GitHub Pages.

## Funcionalidades

- Upload via clique ou drag & drop
- Extração de cores usando o algoritmo **k-means clustering**
- Ajuste de 3 a 10 cores na paleta
- Nomes das cores em português
- Clique em qualquer cor para copiar o HEX
- Exportação em **CSS variables**, **JSON** ou **lista HEX**
- 100% no navegador — zero dependências externas

## Tecnologias

| Tecnologia | Uso |
|---|---|
| HTML5 Canvas API | Leitura de pixels da imagem |
| Vanilla JS | Lógica do k-means e interações |
| CSS Custom Properties | Tema dark consistente |
| Google Fonts | DM Serif Display + DM Mono |

## Como rodar

```bash
# Clone o repositório
git clone https://github.com/seu-usuario/paleta

# Abra no navegador
open index.html
# ou arraste o arquivo para o Chrome/Firefox
```

## Publicar no GitHub Pages

1. Crie um repositório no GitHub
2. Faça upload dos 3 arquivos: `index.html`, `style.css`, `script.js`
3. Vá em **Settings → Pages → Source: main branch**
4. Seu site estará em `https://seu-usuario.github.io/paleta`

## Como funciona o algoritmo

O **k-means clustering** agrupa os pixels da imagem em `k` grupos de cores similares:

1. A imagem é redimensionada para 150×150px (velocidade)
2. Cada pixel vira um ponto em espaço 3D (R, G, B)
3. O algoritmo inicializa `k` centros aleatórios
4. Repete até convergir: atribui cada pixel ao centro mais próximo → recalcula os centros
5. Os centros finais são as cores dominantes

## Estrutura do projeto

```
paleta/
├── index.html   # Estrutura e marcação
├── style.css    # Tema dark, animações, responsivo
└── script.js    # k-means, Canvas API, exportação
```

## Próximas melhorias (ideias para o portfólio)

- [ ] Gerar paletas por nome de cor (ex: "tons de azul oceano") via IA
- [ ] Histórico de paletas salvas no localStorage
- [ ] Modo claro / escuro
- [ ] Exportar como imagem PNG da paleta
- [ ] Integração com a API do Coolors ou Adobe Color

---

Feito com Canvas API · zero dependências · para o portfólio
