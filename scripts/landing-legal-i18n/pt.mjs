/** Portuguese legal copy. */
export default {
  metaTitlePrivacy: "Política de Privacidade – My Password Vault",
  metaDescriptionPrivacy:
    "Política de Privacidade do My Password Vault, da Skyface, LLC – criptografia local-first, sincronização só com texto cifrado e o que nunca armazenamos.",
  metaTitleTerms: "Termos de Uso – My Password Vault",
  metaDescriptionTerms:
    "Termos de Uso do My Password Vault, da Skyface, LLC – contas, compras, uso aceitável e responsabilidade.",
  legalPrivacyEyebrow: "Política de privacidade",
  legalPrivacyTitle: "Política de Privacidade do My Password Vault",
  legalPrivacyIntro_html:
    'Aplica-se ao <strong>My Password Vault</strong> (o “Produto”), incluindo o aplicativo web e os clientes complementares distribuídos pela <strong>Skyface, LLC</strong> (“nós”, “nosso”).',
  legalPrivacyBody_html: `<h2>Resumo</h2>
        <p>
          O My Password Vault é feito como <strong>um cofre local‑first</strong>: suas entradas são criptografadas no dispositivo antes
          de saírem do seu controle. A sincronização opcional na nuvem armazena <strong>só texto cifrado</strong> vinculado ao seu login – nós
          projetamos o sistema de propósito para que <strong>não possamos ler suas senhas descriptografadas</strong>.
        </p>
        <p>
          Esta Política explica quais categorias de informação existem, onde elas ficam, em que dependemos de parceiros e os limites
          da nossa responsabilidade, para você saber o que apoiamos – e o que permanece com você, por desenho ou por lei.
        </p>

        <h2>1. Dados com os quais lidamos (e a finalidade)</h2>
        <ul>
          <li>
            <strong>Conta e login:</strong> Quando você cria uma conta (e-mail e senha e/ou login com o Google ou a Apple), processamos identificadores como seu ID de usuário, endereço de e-mail e metadados do método de login necessários para
            autenticar você e operar sua conta.
          </li>
          <li>
            <strong>Cargas criptografadas do cofre:</strong> Quando você usa a sincronização na nuvem, armazenamos blocos criptografados do cofre e metadados grosseiros
            necessários para reconciliar versões (por exemplo, carimbos de data e hora e contagens de entradas) – não senhas em texto simples nem segredos TOTP.
          </li>
          <li>
            <strong>Registros de licença e compra:</strong> Se você comprar o upgrade permanente PRO, nossos sistemas armazenam o status da licença, a data da compra, a plataforma (web, iOS ou Android), uma referência da compra (sessão do Stripe Checkout, transação da App Store ou pedido do Google Play) e, quando disponível, o valor, vinculados ao e-mail da sua conta. O <strong>Stripe</strong> processa pagamentos com cartão na web, e a <strong>Apple</strong> e o <strong>Google</strong> processam as compras nos apps móveis; não recebemos nem armazenamos números completos de cartão de pagamento.
          </li>
          <li>
            <strong>País e plataforma:</strong> No primeiro login, armazenamos a plataforma usada (web, iOS ou Android) e um código de país estimado pelas configurações de idioma do dispositivo ou navegador, não por GPS. Em compras na web e no Google Play, também armazenamos o código de país informado pelo provedor de pagamento. Usamos esses dados para estatísticas gerais.
          </li>
          <li>
            <strong>E-mail transacional:</strong> Se você usa login por e-mail ou redefinição de senha, nosso provedor de e-mail entrega as mensagens
            ao endereço que você informar (por exemplo, links de verificação ou de redefinição).
          </li>
          <li>
            <strong>Operação e suporte:</strong> Se você nos enviar um e-mail para
            <a href="mailto:contact@skyface.com">contact@skyface.com</a>, processamos o conteúdo das mensagens para responder e melhorar o Produto.
          </li>
          <li>
            <strong>Logs técnicos:</strong> Nosso próprio servidor e nossos provedores de hospedagem, entrega de conteúdo e pagamento podem reter logs padrão (IPs, carimbos de data e hora, logs de erro) típicos de aplicativos web.
          </li>
        </ul>

        <h2>2. O que permanece no seu dispositivo e o que deliberadamente não temos</h2>
        <p>
          O Produto deriva chaves de criptografia da sua senha mestra localmente. <strong>Não coletamos, armazenamos nem recebemos sua
          senha mestra em texto simples.</strong> Também não recebemos chaves de descriptografia utilizáveis para ler as entradas do cofre armazenadas no dispositivo.
        </p>
        <p>
          Campos protegidos – incluindo senhas das entradas e segredos TOTP – são criptografados no seu hardware com protocolos como
          <strong>AES‑GCM‑256</strong> e derivação baseada em PBKDF2‑SHA‑256 no cliente. Quando você usa a sincronização,
          <strong>o servidor replica o texto cifrado</strong>; sem os seus segredos, ele não consegue descriptografar o cofre de forma significativa.
        </p>

        <h2>3. Serviços de terceiros</h2>
        <ul>
          <li>
            <strong>Login, sincronização e banco de dados (nosso servidor na InMotion Hosting):</strong> O login da conta, os registros criptografados do cofre e os metadados da licença são tratados em um servidor que nós mesmos operamos, alugado da InMotion Hosting. Ele executa o software de código aberto Supabase, que hospedamos por conta própria em vez de usar o serviço de nuvem do Supabase.
          </li>
          <li>
            <strong>Google:</strong> Se você escolher o login com o Google ou comprar pelo Google Play, os termos de privacidade do Google se aplicam. No login com o Google, recebemos seu endereço de e-mail e dados básicos de perfil, como seu nome.
          </li>
          <li>
            <strong>Apple:</strong> Se você usar Iniciar sessão com a Apple no app iOS ou comprar pela App Store, os termos de privacidade da Apple se aplicam. No login com a Apple, recebemos seu endereço de e-mail, ou um endereço de retransmissão privado se você escolher Ocultar meu e-mail, e seu nome, se você o compartilhar.
          </li>
          <li>
            <strong>Pagamentos na web (Stripe):</strong> Checkout e processamento de pagamento da compra única do PRO na web; a política de privacidade e os termos do Stripe se aplicam aos dados de pagamento que eles tratam.
          </li>
          <li>
            <strong>E-mail (Resend):</strong> Entrega de mensagens transacionais, como e-mail de login e de redefinição de senha.
          </li>
          <li>
            <strong>Entrega do site e do app web (Cloudflare):</strong> A Cloudflare hospeda e entrega os arquivos do nosso site e app web e fornece o DNS.
          </li>
          <li>
            <strong>Backups do banco de dados (Cloudflare R2):</strong> Fazemos backup do banco de dados todos os dias. Cada backup é criptografado no nosso servidor antes do envio, com uma chave que a Cloudflare não possui, e é excluído automaticamente após cerca de 30 dias.
          </li>
        </ul>
        <p>Esses fornecedores processam dados limitados como operadores ou subprocessadores para operar o Produto; os termos deles também se aplicam.</p>

        <h2>4. Análises, anúncios e venda de dados</h2>
        <p>
          <strong>Não vendemos informações pessoais</strong> e <strong>não</strong> veiculamos publicidade de terceiros dentro da experiência do cofre.
          Não compramos nem vendemos listas de credenciais de forma consciente – suas senhas são suas.
        </p>
        <p>
          Usamos o <strong>Cloudflare Web Analytics</strong> no nosso site e app web para ver visualizações de página, sites de origem, países e desempenho de carregamento. Ele não usa cookies e não recebe o conteúdo do seu cofre.
        </p>

        <h2>5. Backups e exportações</h2>
        <p>
          Os backups opcionais que você cria localmente (exportações JSON offline) ficam sob o seu controle. Se você os anexar a e-mails ou nuvens,
          você escolhe esse perfil de risco; não podemos proteger cópias que você copie voluntariamente para outro lugar.
        </p>

        <h2>6. Retenção e exclusão de conta</h2>
        <p>
          Mantemos registros de conta, texto cifrado e licença enquanto sua conta permanecer ativa, salvo quando precisarmos guardar registros limitados
          onde a lei exigir (por exemplo, prevenção de fraude). Os parceiros de pagamento podem reter registros de cobrança segundo as próprias políticas.
        </p>
        <p>
          Você pode excluir permanentemente sua conta em <strong>Configurações → Conta → Excluir conta</strong> no Produto. Isso
          remove o backup criptografado na nuvem, o registro da licença nos nossos sistemas e sua conta de login. Os dados locais do cofre no seu
          dispositivo são apagados nesse fluxo no aparelho em que você confirma a exclusão. Se não conseguir concluir a exclusão no app,
          escreva para <a href="mailto:contact@skyface.com">contact@skyface.com</a> e ajudaremos na medida do razoavelmente possível.
        </p>
        <p>
          Após a exclusão, uma cópia dos dados da sua conta e do cofre criptografado pode permanecer nos nossos backups criptografados do banco de dados até que eles expirem, cerca de 30 dias depois.
        </p>

        <h2>7. Seus direitos de privacidade</h2>
        <p>
          Dependendo de onde você mora, você pode ter direitos de acessar, corrigir, excluir ou restringir certos tratamentos de informações
          pessoais. Como não podemos descriptografar seu cofre, só podemos ajudar com os dados no nível da conta que de fato detemos (por exemplo,
          e-mail, status da licença, blocos criptografados). Envie pedidos para
          <a href="mailto:contact@skyface.com">contact@skyface.com</a>; podemos precisar verificar sua identidade.
        </p>

        <h2>8. Privacidade de crianças</h2>
        <p>O Produto <strong>não se destina a crianças menores de 13 anos</strong> (nem a menores abaixo dos limites aplicáveis localmente). Não coletamos de forma consciente informações pessoais de crianças.</p>

        <h2>9. Segurança e suas responsabilidades</h2>
        <p>
          A segurança é em camadas: criptografia no navegador, TLS em trânsito (quando você usa HTTPS) e controles de acesso aplicados pelos bancos de dados.
          <strong>Nenhum sistema é perfeito.</strong>
        </p>
        <p>
          Suas responsabilidades incluem escolher uma senha mestra forte, proteger os dispositivos, guardar as exportações com cuidado, verificar os apps autenticadores depois de uma perda e ficar atento a phishing.
          <strong>Má configuração, malware, phishing, senhas reutilizadas, perda do autenticador ou do código de recuperação</strong>
          ou <strong>uso de sites HTTP</strong> podem anular bons projetos – esses riscos ficam fora do nosso controle depois que os dados deixam as proteções que fornecemos por padrão.
        </p>

        <h2>10. O que a Skyface garante e do que nos isentamos (forma resumida)</h2>
        <p><strong>Comprometemo-nos com honestidade e salvaguardas padrão do setor</strong>, incluindo projetar o Produto em torno da criptografia no cliente e do conhecimento mínimo no servidor.</p>
        <ul>
          <li>
            <strong>Não garantimos</strong> disponibilidade ininterrupta ou sem erros, nem imunidade a vulnerabilidades não divulgadas em navegadores, sistemas operacionais, bibliotecas de criptografia, provedores ou uso indevido da sua parte.
          </li>
          <li>
            <strong>Na máxima extensão permitida pela lei,</strong> nos isentamos de responsabilidade por danos indiretos, incidentais, especiais, consequenciais ou punitivos, e por perdas decorrentes apenas de acesso não autorizado depois que suas credenciais ou arquivos de exportação forem comprometidos nos seus dispositivos.
          </li>
          <li>
            <strong>Exceções de jurisdição:</strong> Algumas regiões não permitem certas isenções; onde forem proibidas, os limites se aplicam só na extensão permitida.
          </li>
        </ul>
        <p>Consulte nossos <a href="./terms.html">Termos de Uso</a> para limites adicionais de garantia e responsabilidade.</p>

        <h2>11. Usuários internacionais</h2>
        <p>
          Servidores e processadores podem estar nos Estados Unidos ou em outras jurisdições. Ao usar os recursos na nuvem, você reconhece a transferência transfronteiriça quando necessária para operar o Produto, sob as salvaguardas contratuais padrão oferecidas pelos processadores.
        </p>

        <h2>12. Alterações</h2>
        <p>
          Podemos atualizar esta Política de Privacidade de forma material; publicamos as atualizações aqui com uma data revisada de “Última atualização”.
          Continuar usando o Produto depois das alterações significa aceitação da política revisada, quando permitido por lei.
        </p>

        <h2>13. Contato</h2>
        <p>
          Dúvidas sobre privacidade ou exercício de direitos:<br />
          E-mail <a href="mailto:contact@skyface.com">contact@skyface.com</a><br />
          Site <a href="https://skyface.com/">https://skyface.com/</a>
        </p>`,
  legalPrivacyUpdated: "<em>Última atualização: 24 de dezembro de 2026</em>",
  legalTermsEyebrow: "Jurídico",
  legalTermsTitle: "Termos de Uso",
  legalTermsIntro_html:
    'Estes Termos de Uso (“Termos”) regem o seu acesso ao <strong>My Password Vault</strong> (o “Produto”), incluindo este site, o aplicativo web, a sincronização na nuvem e as compras, e o seu relacionamento com a <strong>Skyface, LLC</strong> (“nós”, “nosso”). Lojas de aplicativos ou outros canais de distribuição podem impor termos adicionais quando aplicável.',
  legalTermsBody_html: `<h2>1. Acordo e privacidade</h2>
          <p>
            Ao criar uma conta, entrar ou usar o Produto, você concorda com estes Termos e com a nossa
            <a href="./privacy.html">Política de Privacidade</a>, que descreve como tratamos as informações. Se você não concordar, não use
            o Produto.
          </p>
          <h2>2. Não é aconselhamento profissional</h2>
          <p>
            Os materiais sobre o Produto descrevem conceitos de segurança em termos gerais. Eles <strong>não são aconselhamento jurídico, financeiro nem
            de conformidade</strong>. <strong>Você</strong> é responsável pelo modo como usa o Produto – incluindo manter seguros a
            senha mestra, a passkey e os materiais de recuperação – e por decidir se o Produto atende às suas necessidades pessoais ou
            organizacionais e a quaisquer obrigações regulatórias que se apliquem a você. <strong>Nós</strong> (Skyface, LLC) selecionamos,
            contratamos e permanecemos responsáveis pela infraestrutura de terceiros que usamos para operar o Produto (incluindo
            autenticação, sincronização na nuvem, pagamentos e hospedagem), sujeita às limitações destes Termos.
          </p>
          <h2>3. Elegibilidade e contas</h2>
          <p>
            Você precisa ter pelo menos <strong>13 anos</strong> (ou a idade mínima exigida onde você mora) para usar o Produto.
            Você é responsável pela atividade na sua conta, por manter confidenciais as credenciais de login e por manter uma
            senha mestra forte. Avise-nos prontamente em
            <a href="mailto:contact@skyface.com">contact@skyface.com</a> se suspeitar de acesso não autorizado.
          </p>
          <h2>4. Planos, pagamentos e reembolsos</h2>
          <p>
            O plano gratuito inclui um número limitado de entradas de senha. Um upgrade pago <strong>único</strong> libera
            entradas ilimitadas na sua conta; o preço é mostrado no Produto (atualmente <strong>$19.99 USD</strong>, salvo se
            alterarmos na página de preços). Os pagamentos na web são processados pelo <strong>Stripe</strong>. As compras nos aplicativos móveis são processadas pela <strong>Apple</strong> (App Store) ou pelo <strong>Google</strong> (Google Play) conforme os termos de cada empresa, e vale o preço exibido na loja. Não armazenamos números completos de cartão.
            As compras em geral <strong>não são assinatura</strong> e são finais, salvo quando a lei exigir ou quando aprovarmos um
            reembolso a nosso critério. Pedidos de reembolso de compras na web e no Google Play podem ser enviados para <a href="mailto:contact@skyface.com">contact@skyface.com</a>. Os reembolsos da App Store são tratados pela Apple e devem ser solicitados em <a href="https://reportaproblem.apple.com/">reportaproblem.apple.com</a>.
          </p>
          <h2>5. Uso aceitável</h2>
          <p>
            Você concorda em usar o Produto só para gerenciamento lícito de senhas pessoais ou internas da empresa. Você não pode fazer uso indevido do
            Produto ou da infraestrutura – incluindo tentar acesso não autorizado, interferir com outros usuários, fazer scraping, fazer
            engenharia reversa do serviço para contornar a segurança ou usar o Produto para violar a lei aplicável. Podemos suspender ou encerrar
            o acesso quando for razoavelmente necessário para proteger usuários ou sistemas.
          </p>
          <h2>6. Seus dados e responsabilidades de segurança</h2>
          <p>
            O Produto é projetado como um <strong>cofre criptografado local‑first</strong>. Não conseguimos recuperar sua senha mestra nem
            descriptografar suas entradas sem ela ou o código de recuperação. Você é responsável pela segurança do dispositivo, pelos backups que criar e por quaisquer exportações que armazenar
            fora do Produto. Consulte a <a href="./privacy.html">Política de Privacidade</a> para detalhes sobre criptografia e sincronização na nuvem.
          </p>
          <h2>7. Exclusão de conta</h2>
          <p>
            Você pode excluir permanentemente sua conta em <strong>Configurações → Conta → Excluir conta</strong>, o que remove o
            backup na nuvem, o registro da licença e a conta de login, conforme descrito na Política de Privacidade. Os dados locais no seu dispositivo são
            apagados nesse fluxo no aparelho em que você confirma a exclusão.
          </p>
          <h2>8. Disponibilidade e alterações do serviço</h2>
          <p>
            Podemos alterar, suspender ou descontinuar partes do Produto ou deste site a qualquer momento. Não garantimos
            disponibilidade ininterrupta nem operação sem erros. Recursos, limites de entradas e preços podem mudar; publicaremos alterações materiais
            de preço na página de preços quando for prático.
          </p>
          <h2>9. Propriedade intelectual</h2>
          <p>
            A marca, os textos e os recursos visuais do Produto e deste site pertencem à Skyface, LLC ou a seus licenciadores, salvo
            indicação em contrário. Você não pode copiá-los nem redistribuí-los para fins comerciais sem permissão. O conteúdo do seu cofre
            permanece seu.
          </p>
          <h2>10. Isenção de garantias</h2>
          <p>
            O site e o Produto são fornecidos <strong>“no estado em que se encontram”</strong> na máxima extensão permitida pela lei. Nos isentamos de
            garantias implícitas de comercialização, adequação a uma finalidade específica e não violação, onde permitido.
          </p>
          <h2>11. Limitação de responsabilidade</h2>
          <p>
            Na máxima extensão permitida pela lei, a Skyface, LLC não será responsável por danos indiretos, incidentais, especiais,
            consequenciais ou punitivos, nem por perda de lucros, dados ou reputação decorrentes do uso do site ou
            do Produto, incluindo a perda de acesso ao cofre se você perder a senha mestra ou os backups do dispositivo.
          </p>
          <h2>12. Alterações destes Termos</h2>
          <p>
            Podemos atualizar estes Termos de tempos em tempos. A data de “Última atualização” no final desta página mudará quando
            isso acontecer. O uso contínuo do Produto depois das alterações constitui aceitação dos Termos revisados, quando permitido por lei.
          </p>
          <h2>13. Contato</h2>
          <p>
            Dúvidas sobre estes Termos:<br />
            E-mail <a href="mailto:contact@skyface.com">contact@skyface.com</a><br />
            Site <a href="https://skyface.com/">https://skyface.com/</a>
          </p>`,
  legalTermsUpdated: "<em>Última atualização: 24 de dezembro de 2026</em>",
};
