# English Cards · 6º ano

103 flashcards de múltipla escolha para AV1 e AV2, com correção imediata e revisão dos erros. Este projeto acompanha um aluno. Dispositivos que usarem o mesmo código contribuem para o mesmo histórico.

## Colocar no ar na Netlify

1. Extraia o ZIP. Em um repositório no GitHub, coloque o conteúdo da pasta english-cards na raiz. Você deve ver netlify.toml, package.json, public e netlify juntos.
2. Na Netlify, importe o projeto de um repositório e selecione esse repositório. O arquivo netlify.toml define public como pasta de publicação e netlify/functions como pasta de funções. Deixe o comando de build vazio.
3. Nas variáveis de ambiente do projeto, crie STUDENT_CODE (código exclusivo do aluno) e TEACHER_PASSWORD (senha exclusiva para acessar o relatório). Escolha valores longos e diferentes. Disponibilize as variáveis para Functions no contexto Production. Guarde a senha do professor com você.
4. Publique o projeto. Se cadastrou ou alterou as variáveis após a primeira publicação, dispare um novo deploy.
5. Envie ao aluno o endereço publicado e o código dele. No seu computador ou celular, abra o mesmo endereço, escolha **Painel do professor** e entre com sua senha.

A publicação pelo repositório instala a dependência de armazenamento e empacota a função. O envio isolado da pasta public por arrastar e soltar disponibiliza somente as telas e deixa o acesso e o relatório indisponíveis.

## Como interpretar o relatório

- O tempo é uma estimativa do tempo ativo de leitura, resposta e correção em cada assunto. Conta até 60 segundos após a última interação e pausa ao perder foco, trocar de aba ou clicar em Pausar. O tempo na escolha do tema e no resumo final fica fora do relatório.
- Cada resposta marcada conta como uma tentativa. Uma revisão vale como nova tentativa. Aproveitamento = acertos / tentativas × 100. O traço significa que ainda não houve respostas.
- O aplicativo envia os registros ao responder, trocar de cartão e durante o treino, em intervalos de 15 segundos. O painel consulta o servidor a cada 30 segundos enquanto visível e também pelo botão Atualizar.
- Eventos pendentes ficam no navegador para reenvio. Se a última sessão terminou sem internet, o aluno deve entrar novamente no mesmo navegador quando recuperar a conexão. Uma interrupção abrupta pode perder a fração de tempo desde o último registro.
- O histórico é acumulado desde o primeiro treino nesta versão. Use um código exclusivo para o aluno. Trocar o código do projeto preserva o histórico existente.

## Arquivos principais

- public/cards.json contém perguntas, alternativas e explicações. A primeira alternativa é o gabarito no arquivo. A tela embaralha a ordem a cada apresentação.
- public/student.js controla as rodadas, a contagem de tempo e a fila de sincronização.
- public/teacher.js monta a tabela do professor.
- netlify/functions/training.mjs valida os acessos e consolida os registros no Netlify Blobs.
