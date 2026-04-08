# ReportCam - Relatórios Fotográficos

<div align="center">

![ReportCam](https://img.shields.io/badge/ReportCam-v1.0.0-green)
![Platform](https://img.shields.io/badge/Platform-Android-blue)
![License](https://img.shields.io/badge/License-MIT-yellow)

</div>

## Descrição

ReportCam é um aplicativo móvel para criação de relatórios fotográficos profissionais. Ideal para inspeções, manutenções, auditorias e documentação técnica.

## Funcionalidades

### 📷 Captura de Fotos
- Câmera integrada para captura direta
- Importação da galeria de imagens
- Editor de fotos (corte, rotate)
- Legendas para cada foto

### 📝 Relatórios
- Título, autores e tipo de relatório
- Descrição formatada com editor rico
- Código sequencial do relatório
- Notas de rodapé fixas

### 🎨 Temas
- 6 temas visuais: Natureza, Pôr do Sol, Profissional, Criativo, Claro, Escuro
- Cores de fundo personalizadas por tema

### 📊 Recursos Profissionais
- **Numeração de páginas** no PDF
- **Modo resumido** - mais fotos por página
- **Multi-idioma** - Português, Inglês, Espanhol
- **Slideshow** - Apresentação das fotos
- **Histórico** de relatórios gerados
- **Salvar/Carregar** relatórios

### 📤 Exportação
- Geração de PDF profissional
- Compartilhamento via menu nativo Android
- Numeração sequencial nas fotos

## Instalação

### APK Pronto
O arquivo APK está disponível em:
```
android/app/build/outputs/apk/debug/app-debug.apk
```

Para instalar no dispositivo Android:
1. Habilite "Fontes Desconhecidas" nas configurações
2. Copie o APK para o dispositivo
3. Execute e instale

### Compilação Manual

**Pré-requisitos:**
- Node.js 18+
- Java 21
- Android SDK

```bash
# Instalar dependências
npm install

# Compilar app
npm run build

# Sincronizar com Android
npx cap sync android

# Gerar APK
cd android
./gradlew assembleDebug
```

## Estrutura do Projeto

```
photographic-report/
├── src/
│   └── App.tsx          # Aplicação principal React
├── android/             # Projeto Android nativo
├── capacitor.config.json # Configuração Capacitor
├── package.json         # Dependências Node
└── index.html           # Ponto de entrada HTML
```

## Tecnologias

- **React 19** - Framework UI
- **Capacitor** - Bridge nativo para Android
- **Tailwind CSS** - Estilização
- **jsPDF** - Geração de PDFs
- **html2canvas** - Captura de tela para PDF
- **React Quill** - Editor de texto rico

## Permissões Android

- Internet (acesso à rede)
- Câmera (captura de fotos)
- Arquivos (importação de imagens)

## Uso

1. **Adicionar informações**: Preencha título, autores, tipo e descrição
2. **Inserir fotos**: Use a câmera ou galeria
3. **Editar fotos**: Corte, gire ou adicione legendas
4. **Personalize**: Escolha tema, idioma, código do relatório
5. **Gerar PDF**: Clique no botão para criar e compartilhar

## Idiomas

O app suporta:
- 🇧🇷 Português
- 🇺🇸 English
- 🇪🇸 Español

Alterne entre idiomas usando o botão de globo no header.

## Licença

MIT License - see LICENSE file for details

---

Desenvolvido com ❤️ para facilitar relatórios fotográficos profissionais.