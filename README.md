# PWAFit — App de Dieta & Treino (PWA)

PWAFit é um Progressive Web App (PWA) ultra-leve e focado em performance para controle de dieta semanal com **carb cycling**, planejado para ser usado como um aplicativo nativo no iOS e Android.

O app ajuda a gerir os macros e calorias diários de acordo com o grupo muscular treinado no dia, utilizando um sistema de **recompensas e sanções** para manter a disciplina.

---

## 🔥 Funcionalidades Principais

- **📅 Planejamento de Carb Cycling**: Metas automáticas baseadas no dia da semana:
  - **High Carb (2900 kcal)**: Dias de Pernas (Segunda e Quinta).
  - **Low Carb (2500 kcal)**: Dias de Superiores (Terça, Quarta e Sexta).
  - **Descanso (2400 kcal)**: Finais de semana.
- **🍗 Registro de Refeições**: Adicione o que comeu com cálculo imediato de calorias e macros (P/G/C).
- **🏆 Gamificação**:
  - **Recompensa**: Bata a meta diária (±5%) e ganhe animações de sucesso e aumente seu *streak*.
  - **Sanção**: Ultrapasse o limite (>15%) e receba um aviso, sanção visual e reset do seu *streak*.
- **🏅 Sistema de Badges**: Desbloqueie conquistas por consistência (3, 7, 14 e 30 dias).
- **📈 Visão Semanal**: Acompanhe seu desempenho histórico e média calórica da semana.
- **📱 PWA Nativo**: Funciona offline e pode ser instalado na tela de início do seu celular.

---

## 🛠️ Tecnologias Usadas

- **HTML5 & CSS3**: Design premium em Dark Mode com Glassmorphism.
- **Vanilla JavaScript**: Lógica pura, sem frameworks pesados, para máxima velocidade.
- **Service Workers**: Suporte completo para uso offline.
- **LocalStorage**: Seus dados ficam salvos de forma privada no seu dispositivo.
- **SVG Progress Rings**: Anéis de progresso dinâmicos e elegantes.

---

## 🚀 Como Usar / Instalar

### No iOS (iPhone)
1. Acesse o link do projeto pelo **Safari**.
2. Toque no botão de **Compartilhar** (ícone do quadrado com seta para cima).
3. Role e selecione **"Adicionar à Tela de Início"**.
4. Toque em **Adicionar**. Agora o PWAFit aparecerá como um app nativo na sua tela!

### No Android (Chrome)
1. Acesse o link do projeto pelo **Chrome**.
2. Toque nos **três pontinhos** no canto superior direito.
3. Selecione **"Instalar aplicativo"** ou **"Adicionar à tela inicial"**.

---

## 🥑 Resumo do Plano Nutricional (Base)

- **Proteína**: Alta para preservar massa magra (~2,0 g/kg).
- **Carboidrato**: Variável (High Carb nos dias de perna, Low Carb nos demais).
- **Cardio**: Diário recomendado (20–40 min).
- **Déficit**: Moderado (~20%) para perda de gordura consistente.

---

## 👨‍💻 Desenvolvedor

Projeto solicitado por um usuário para controle pessoal de saúde e fitness. Sinta-se à vontade para clonar e adaptar para suas próprias metas!

```bash
# Para rodar localmente
npx serve .
```

---
*Este é um projeto 100% privado no lado do cliente. Nenhum dado é enviado para servidores externos.*
