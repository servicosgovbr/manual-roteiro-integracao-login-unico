Passo-a-Passo para Integrar 
===========================

Autenticação
++++++++++++

Para que a autenticação aconteça, todo o canal de comunicação deve ser realizado com o protocolo HTTPS e, não utilizar a tecnologia WebView no ambiente mobile, mas navegador nativo. Será feito um redirecionamento para uma URL de autorização do Login Único e, após a autenticação ser concluída, retornará um código de autenticação para a aplicação cliente com intuito de adquirir um ticket de acesso para os serviços protegidos.

Para configuração do ambiente local dos desenvolvedores deve-se considerar a criação de um domínio para o ambiente de desenvolvimento das soluções clientes, por exemplo, "local.minha_aplicacao.gov.br" (configurando nas máquinas dos desenvolvedores - hosts), evitando, desta forma, a necessidade de configuração de URLs de redirecionamento e logout fixadas em IPs dos desenvolvedores.

A utilização da autenticação do Login Único depende dos seguintes passos:

Passo 1
-------
A chamada para autenticação deverá ocorrer pelo botão com o conteúdo **Entrar com GOV.BR**. Para o formato do botão, seguir as orientações do `Design System de Governo`_ |site externo|. 

Passo 2
-------
Ao requisitar autenticação via Provedor, o mesmo verifica se o usuário está logado. Caso o usuário não esteja logado o provedor redireciona para a página de login. 

Passo 3
-------
A requisição é feita através de um GET para o endereço https://sso.staging.acesso.gov.br/authorize passando as seguintes informações:

==========================  ======================================================================
**Variavél**  	            **Descrição**
--------------------------  ----------------------------------------------------------------------
**response_type**           Especifica para o provedor o tipo de autorização. Neste caso será **code**
**client_id**               Chave de acesso, que identifica o serviço consumidor fornecido pelo Login Único para a aplicação cadastrada
**scope**                   Especifica os recursos que o serviço consumidor quer obter. Um ou mais escopos inseridos para a aplicação cadastrada. Informação a ser preenchida por padrão: **openid+email+profile+govbr_confiabilidades+govbr_confiabilidades_idtoken**. 
**redirect_uri**            URI de retorno cadastrada para a aplicação cliente no formato *URL Encode*. Este parâmetro não pode conter caracteres especiais conforme consta na especificação `auth 2.0 Redirection Endpoint`_
**nonce**                   Sequência de caracteres usado para associar uma sessão do serviço consumidor a um *Token* de ID e para atenuar os ataques de repetição. Pode ser um valor aleatório, mas que não seja de fácil dedução. Item obrigatório.
**state**                   Valor usado para manter o estado entre a solicitação e o retorno de chamada.
**code_challenge**          Senha gerada pelo cliente para proteger o code da requisicao do Authorize. Seguir o padrão BASE64URL-ENCODE(SHA256(ASCII(Valor da Atributo do code_verifier a ser utilizado no /Token))).
**code_challenge_method**   Será o método para proteger a senha enviada no parâmetro code_challenge. O padrão será "S256".
==========================  ======================================================================

Exemplo de requisição:

.. code-block::

	https://sso.staging.acesso.gov.br/authorize?response_type=code&client_id=h-client.teste.gov.br&scope=openid+email+profile+govbr_confiabilidades+govbr_confiabilidades_idtoken&redirect_uri=http%3A%2F%2Fappcliente.gov.br%2Fphpcliente%2Floginecidadao.php&nonce=3ed8657fd74c&state=358578ce6728b&code_challenge=J7rD2y0WG26mzgvdEizXMOdDPbB_Z5wpPULzv1KmVEg&code_challenge_method=S256


**Observações para Passo 3:**

- No parâmetro **SCOPE**, a aplicação integrada pode solicitar o atributo email, o atributo phone ou ambos. A escolha dos atributos a serem solicitados é uma decisão de negócio do serviço integrado, de acordo com suas necessidades.

 Quando o serviço integrado solicita, por meio do parâmetro scope, um ou mais desses atributos, o Login gov.br verifica se os dados correspondentes estão disponíveis na conta do cidadão. Caso algum dos dados solicitados não esteja cadastrado, o cidadão deverá informá-lo e realizar a respectiva validação para prosseguir com a autenticação.

 Exemplos de funcionamento:

 Serviço solicita apenas email: se a conta do cidadão possuir somente um telefone cadastrado, será necessário informar e validar um endereço de e-mail para prosseguir com a autenticação.

 Serviço solicita email e phone: se a conta possuir apenas o telefone cadastrado, o cidadão deverá informar e validar um endereço de e-mail para prosseguir com a autenticação. O telefone já cadastrado atenderá à solicitação desse atributo, desde que esteja válido e disponível para o fluxo de autenticação.

 Serviço solicita apenas phone: se a conta do cidadão possuir um telefone cadastrado, a autenticação poderá prosseguir normalmente, mesmo que não exista um endereço de e-mail cadastrado, pois esse atributo não foi solicitado pelo serviço integrado.

 Portanto, a exigência de informar ou complementar os dados depende dos atributos solicitados pelo serviço integrado no parâmetro scope. O Login gov.br verifica a disponibilidade dos dados na conta e solicita o preenchimento e a validação daqueles que forem exigidos e estiverem ausentes.

- Parâmetro **STATE** deve obrigatoriamente ser usado e deve ser validado no cliente (validado que foi previamente emitido pelo cliente)

- Parâmetros **code_challenge e code_challenge_method** devem obrigatoriamente ser usado evitando que a resposta do "authorize" possa ser utilizada por um terceiro agente. Detalhes na `RFC PKCE`_
- O site `Ajuda para geração do code_challenge`_ orientará para geração do conteúdo do code_challenge. 

Passo 4
-------	
Após a autorização, a requisição é retornada para a URL especificada no redirect_uri do serviço https://sso.staging.acesso.gov.br/authorize, enviando os parâmetros:

=================  ======================================================================
**Variavél**  	   **Descrição**
-----------------  ----------------------------------------------------------------------
**code**           Código de autenticação gerado pelo provedor. Será utilizado para obtenção do Token de Resposta. Possui tempo de expiração e só pode ser utilizado uma única vez. 
**state**          *State* passado anteriormente do https://sso.staging.acesso.gov.br/authorize que pode ser utilizado para controle da aplicação cliente. Pode correlacionar com o *code* gerado. O cliente consegue saber se o CODE veio de um state gerado por ele.  
=================  ======================================================================

Passo 5
-------
Após autenticado, o provedor redireciona para a página de autorização. O usuário habilitará o consumidor no sistema para os escopos solicitados. Caso o usuário da solicitação autorize o acesso, é gerado um “ticket de acesso”, conforme demonstra na especificação `OpenID Connect`_ ;

.. figure:: _images/autorizacao_uso_dados_pessoais.png
    :align: center
    :alt: 

Passo 6
-------
Para obter o *ticket de acesso*, o consumidor deve fazer uma requisição POST para o endereço https://sso.staging.acesso.gov.br/token passando as seguintes informações:

Parâmetros do Header para requisição Post https://sso.staging.acesso.gov.br/token

=================  ======================================================================
**Variavél**  	   **Descrição**
-----------------  ----------------------------------------------------------------------
**Content-Type**   Tipo do conteúdo da requisição que está sendo enviada. Nesse caso estamos enviando como um formulário
**Authorization**  Informação codificada em *Base64*, no seguinte formato: CLIENT_ID:CLIENT_SECRET (senha de acesso do serviço consumidor)(utilizar `codificador para Base64`_ |site externo|  para gerar codificação). A palavra Basic deve está antes da informação. 
=================  ======================================================================
	
Exemplo de *header*:

.. code-block:: console

	Content-Type:application/x-www-form-urlencoded
	Authorization: Basic											
	ZWM0MzE4ZDYtZjc5Ny00ZDY1LWI0ZjctMzlhMzNiZjRkNTQ0OkFJSDRoaXBfTUJYcVJkWEVQSVJkWkdBX2dRdjdWRWZqYlRFT2NWMHlFQll4aE1iYUJzS0xwSzRzdUVkSU5FcS1kNzlyYWpaZ3I0SGJuVUM2WlRXV1lJOA==

Parâmetros do Body para requisição Post https://sso.staging.acesso.gov.br/token
	
=================  ======================================================================
**Variavél**  	   **Descrição**
-----------------  ----------------------------------------------------------------------
**grant_type**     Especifica para o provedor o tipo de autorização. Neste caso será **authorization_code**
**code**           Código retornado pela requisição anterior (exemplo: eyJraWQiOiJjb2RlQ3J5cHRvZ3JhcGh5IiwiYWxnIjoiZGlyIiwiZW5jIjoiQTI1NkdDTSJ9..TiO6SsOtn9bUpiVP.uD296wQVDIp5SXRXCg8gzAiZRSJTiwqY0AfqfAvkXgdzuA.RPKulpcQgfCo8kPgVsOE0g)
**redirect_uri**   URI de retorno cadastrada para a aplicação cliente no formato *URL Encode*. Este parâmetro não pode conter caracteres especiais conforme consta na especificação `auth 2.0 Redirection Endpoint`_
**code_verifier**  Senha sem criptografia enviada do parâmetro **code_challenge** presente no `Passo 3`_
=================  ======================================================================

Exemplo de *query*

.. code-block:: console

	curl -X POST -d 'grant_type=authorization_code&code=eyJraWQiOiJjb2RlQ3J5cHRvZ3JhcGh5IiwiYWxnIjoiZGlyIiwiZW5jIjoiQTI1NkdDTSJ9..TiO6SsOtn9bUpiVP.uD296wQVDIp5SXRXCg8gzAiZRSJTiwqY0AfqfAvkXgdzuA.RPKulpcQgfCo8kPgVsOE0g&redirect_uri=http%3A%2F%2Fappcliente.com.br%2Fphpcliente%2Floginecidadao.php'&code_verifier='LUnicoAplicacaoCodeVerifierTamanhoComMinimo' https://sso.staging.acesso.gov.br/token	

O serviço retornará, em caso de sucesso, no formato JSON, as seguintes informações:

=================  ======================================================================
**Parâmetro**  	   **Descrição**
-----------------  ----------------------------------------------------------------------
**access_token**   Token de acesso a recursos protegidos do autenticador, bem como serviços do Login Único
**token_type**     O tipo do token gerado. Padrão: Bearer
**expires_in**     Tempo de vida do token em segundos
**scope**          Escopos utilizados na chamada authorize
**id_token**       Token de autenticação com informações básicas do usuário
=================  ======================================================================

Exemplo de Json:

.. code-block:: JSON

	{
		"access_token": "eyJraWQiOiJyc2ExIiwiYWxnIjoiUlMyNTYifQ.eyJhdWQiOi ...",
		"token_type": "Bearer",
		"expires_in": 3599,
		"scope": "phone openid email govbr_confiabilidades_idtoken profile",
		"id_token": "eyJraWQiOiJyc2ExIiwiYWxnIjoiUlMyNTYifQ.eyJzdWIiOiIwMD ..."
	}


**Observações para Passo 6:**

- Tokens do Acesso gov.br devem ser preferencialmente armazenados no backend ou, na hipótese de necessidade de armazenamento no frontend, devem ser obrigatoriamente criptografados no backend;
- A tela da aplicação cliente que recebe o parâmetro code deve obrigatoriamente realizar um redirect para outra página
- A aplicação cliente deve ter sessão com mecanismo próprio, evitando múltiplas solicitações de autorização ao provedor de identidade do Acesso gov.br. O mecanismo próprio isolará a sessão da aplicação cliente de regras de negócio e segurança do Acesso gov.br (ou seja, o token do Acesso gov.br não deve ser utilizado), permitirá autonomia e controle próprios.
- Parâmetro **code_verifier** deverá ter o **tamanho mínimo de 43 caracteres e tamanho máximo de 128 caracteres** e deve obrigatoriamente ser usado evitando que a resposta do "token" possa ser utilizada por um terceiro agente. Detalhes na `RFC PKCE`_ 
- **Access tokens** são projetados especificamente para **autorização** e são a forma correta de conceder acesso a recursos protegidos.
- **ID tokens** são projetados para **identificação**, e são utilizados para a obtenção das informações da conta do usuário logado.
- O tempo de duração do id_token é de 60 segundos.

 - **ATENÇÃO:** O **id_token**, pode conter **informações** sensíveis do **cidadão**, portanto **nunca** deve ser enviado à **API**, somente o **access_token** deve ser enviado no header das requisições


Passo 7
-------
Antes de utilizar as informações do JSON anterior, de forma especifica os **ACCESS_TOKEN** e **ID_TOKEN**, para buscar informações referente ao método de acesso e cadastro básico do usuário, há necessidade da aplicação consumidora validar se as informações foram geradas pelos serviços do Login Único. Esta validação ocorrerá por meio da consulta da chave pública disponível no serviço https://sso.staging.acesso.gov.br/jwk. 
Para isso, deverá acessar, pelo método GET ou POST, o serviço https://sso.staging.acesso.gov.br/jwk

O serviço retornará, em caso de sucesso, no formato JSON, as informações conforme exemplo:

.. code-block:: JSON

	{
    "keys": [
        {
            "kty": "RSA",
            "e": "AQAB",
            "kid": "rsa1",
            "alg": "RS256",
            "n": "yKqGRQyJtqxRm_Mo2YTCCAkPSDb7uNgC7tXjgVzNv2_XB8r4vMibBpZFPbwyVUk0wGhPk8qLjrIj_K8IMu_IYtkq87pc1_1FAOub7e3xUrMx66GCq8QG94xROSfDWuMy7twILwjbkzNEU6bNibM0IQbCvdybFPhq4YHvlwOjfuMl2mNUma8wT1_l2MZenV1dmeLTg_kYGe9PGmn9JiY4t01Nj1FJQj9rH863KAa3LadQ4l8aBOpaIZwjANo3GCJJd4uSB67G-p0wuuDDYbiUGtN55degXjDKrv3v5bLgpPMX6ynvt2bi0olb_QZfovTnUaLfsZpCXTk_CvUXr2Q2Kw"
        }
            ]
	}

Deve-se então, validar a chave recebida, comparando-a com a chave recebida no ACCESS_TOKEN e ID_TOKEN

Passo 8
-------
De posse das informações do json anterior, a aplicação consumidora está habilitada para consultar dados de recursos protegidos, que são as informações e método de acesso do usuário ou serviços externos do Login Único. 

Passo 9
-------

Neste momento, com as informações do ACCESS_TOKEN e do ID_TOKEN, já é possível conhecer o nível da conta que se autenticou no seu sistema, se ela utilizou 2FA e qual o método de autenticação utilizado. Essas informações podem ser usadas na integração que está sendo realizada, obedecendo às definições do gestor responsável pelo serviço integrado à Plataforma gov.br, com base na análise de riscos prevista nos incisos I e II do art. 7º da `PORTARIA SGD/MGI Nº 11.229, DE 12 DE DEZEMBRO DE 2025`_.

A utilização das informações do **ACCESS_TOKEN** e **ID_TOKEN** ocorrerá ao extrair do JSON codificado os seguintes parâmetros: 

**Parâmetros do JSON do ACCESS_TOKEN**

=======================  ======================================================================
**Parâmetro**  	         **Descrição**
-----------------------  ----------------------------------------------------------------------
**aud**                  Client ID da aplicação onde o usuário se autenticou
**sub**                  CPF do usuário autenticado
**scope**                Escopos autorizados pelo provedor de autenticação.
**amr**                  Listagem dos fatores de autenticação do usuário com detalhamento. Verificar nas observações para os detalhamentos
**iss**                  URL do provedor de autenticação que emitiu o token
**preferred_username**   CPF do usuário autenticado
**exp**                  Data/hora de expiração do token
**iat**                  Data/hora em que o token foi emitido
**jti**                  Identificador único do token, reconhecido internamente pelo provedor de autenticação
**cnpj**                 CNPJ vinculado ao usuário autenticado. Atributo será preenchido quando autenticação ocorrer por certificado digital de pessoal jurídica
=======================  ======================================================================

**JSON do ACCESS_TOKEN**

.. code-block:: JSON

	{
		"aud": "h-client.teste.gov.br",
		"sub": "12345678900",
		"scope": ["phone","openid","profile","email","govbr_confiabilidades_idtoken"],
		"amr": ["passwd","captcha","mfa","otp_offline"],
		"iss": "https://sso.staging.acesso.gov.br/",
		"exp": 1755810406,
		"iat": 1755806806,
		"preferred_username": "12345678900",
		"jti": "ac459315-f7a0-437f-9fce-30ab2e057cd2"
		"cnpj": "12.345.678/0001-00"
	}

**Observações para ACCESS_TOKEN:**

- Caso um novo método de autenticação seja adicionado, será listado no atributo *AMR*. As integrações devem contemplar futuras adições.
- O AMR apresentará o detalhamento do método de autenticação com as seguintes informações:

1. **passwd**: Sem detalhamento;
2. **x509**: Certificado de token A1 ou A3 (**x509_token**), Certificado de Nuvem NeoId (**x509_neoid**), Certificado de Nuvem SAFEID (**x509_safeid**) , Certificado de Nuvem BIRDID (**x509_birdid**), Certificado de Nuvem SERASA (**x509_serasa**), Certificado de Nuvem VIDASS (**x509_vidaas**), Certificado de Nuvem RemoteID (**x509_remoteid**);
3. **bank**: Banco do Brasil (**bank001**), Agibank (**bank121**), BancoDeBrasilia (**bank070**), Banrisul (**bank041**), Bradesco (**bank237**), CaixaEconomica (**bank104**), Itau (**bank341**), Mercantil (**bank389**), Santander (**bank033**), Sicoob (**bank756**), Sicredi (**bank748**);
4. **app**: Acesso por QR_CODE do aplicativo gov.br (**app_qrcode**)
5. **mfa**: Acesso sobre segundo fator de autenticação (**otp**). Aparecerá caso a conta do cidadão esteja com segundo fator de autenticação ativado, e **OTP_OFFLINE** significa que o código foi gerado no aplicativo vinculado a conta do cidadão.

**Parâmetros do JSON do ID_TOKEN**

=========================  ======================================================================
**Parâmetro**  	           **Descrição**
-------------------------  ----------------------------------------------------------------------
**sub**                    CPF do usuário autenticado
**social_name**            Nome Social cadastrado no Gov.br do usuário autenticado. Aparecerá apenas se existir no cadastro
**email_verified**         Confirma se o email foi validado no cadastro do gov.br. Poderá ter o valor "true" ou "false"
**amr**                    Listagem dos fatores de autenticação do usuário com detalhamento. Verificar nas observações para os detalhamentos
**profile**                URL do perfil de usuário no provedor de acesso
**iss**                    URL do provedor de autenticação que emitiu o token
**phone_number_verified**  Confirma se o telefone foi validado no cadastro do Gov.br. Poderá ter o valor "true" ou "false"
**preferred_username**     CPF do usuário autenticado
**nonce**                  Parâmetro nonce utilizado para obtenção do token
**picture**                URL de acesso à foto do usuário cadastrada no Gov.br. A mesma é protegida e pode ser acessada passando o access token recebido
**reliability_info**       Nível da conta e listagem das confiabilidades do usuário autenticado. Verificar nas observações para os detalhamentos
**aud**                    Client ID da aplicação onde o usuário se autenticou
**auth_time**              Data/hora da autenticação
**scope**                  Escopos autorizados pelo provedor de autenticação
**name**                   Nome cadastrado no Gov.br do usuário autenticado
**phone_number**           Número de telefone cadastrado no Gov.br do usuário autenticado. Caso o atributo phone_number_verified do ID_TOKEN tiver o valor false, o atributo phone_number não virá no ID_TOKEN
**exp**                    Data/hora de expiração do token
**iat**                    Data/hora em que o token foi emitido
**jti**                    Identificador único do token, reconhecido internamente pelo provedor de autenticação
**email**                  Endereço de e-mail cadastrado no Gov.br do usuário autenticado. Caso o atributo email_verified do ID_TOKEN tiver o valor false, o atributo email não virá no ID_TOKEN
**cnpj_certificate_name**  Nome da empresa vinculada ao usuário autenticado. Atributo será preenchido quando autenticação ocorrer por certificado digital de pessoal jurídica
**cnpj**                   CNPJ vinculado ao usuário autenticado. Atributo será preenchido quando autenticação ocorrer por certificado digital de pessoal jurídica
=========================  ======================================================================

**JSON do ID_TOKEN**

.. code-block:: JSON

  {
  "sub": "123456789-00",
  "social_name": "Nome Social Cidadão",
  "email_verified": "true",
  "amr": [
    "passwd",
    "captcha",
    "mfa",
    "otp_offline"
  ],
  "profile": "https://servicos.staging.acesso.gov.br/",
  "kid": "rsa1",
  "iss": "https://sso.staging.acesso.gov.br/",
  "phone_number_verified": "true",
  "preferred_username": "12345678900",
  "nonce": "nonce_teste_login",
  "picture": "https://sso.staging.acesso.gov.br/userinfo/picture",
  "reliability_info": {
    "level": "gold",
    "reliabilities": [
      {
        "id": "601",
        "updatedAt": "2025-07-02T14:17:16.001-0300"
      },
      {
        "id": "626",
        "updatedAt": "2025-07-02T14:17:16.001-0300"
      },
      {
        "id": "901",
        "updatedAt": "2025-08-19T16:41:24.853-0300"
      }
    ]
  },
  "aud": "teste.login",
  "auth_time": 1755801679,
  "scope": [
    "phone",
    "openid",
    "profile",
    "email",
    "govbr_confiabilidades_idtoken"
  ],
  "name": "Nome Cidadão",
  "phone_number": "99999999999",
  "exp": 1755807406,
  "iat": 1755806806,
  "jti": "96f85920-ca1a-459e-bdfe-73bf95f31456",
  "email": "email@email.com"
  }

**Observações para ID_TOKEN:**

- Os paramêtros email, phone_number e picture não são obrigatórios. Ambos podem estar preenchidos ou não.
- Caso um novo método de autenticação seja adicionado, será listado no atributo *AMR*. As integrações devem contemplar futuras adições.
- O AMR apresentará o detalhamento do método de autenticação com as seguintes informações:

1. **passwd**: Sem detalhamento;
2. **x509**: Certificado de token A1 ou A3 (**x509_token**), Certificado de Nuvem NeoId (**x509_neoid**), Certificado de Nuvem SAFEID (**x509_safeid**) , Certificado de Nuvem BIRDID (**x509_birdid**), Certificado de Nuvem SERASA (**x509_serasa**), Certificado de Nuvem VIDASS (**x509_vidaas**), Certificado de Nuvem RemoteID (**x509_remoteid**);
3. **bank**: Banco do Brasil (**bank001**), Agibank (**bank121**), BancoDeBrasilia (**bank070**), Banrisul (**bank041**), Bradesco (**bank237**), CaixaEconomica (**bank104**), Itau (**bank341**), Mercantil (**bank389**), Santander (**bank033**), Sicoob (**bank756**), Sicredi (**bank748**);
4. **app**: Acesso por QR_CODE do aplicativo gov.br (**app_qrcode**)
5. **mfa**: Acesso sobre segundo fator de autenticação (**otp**). Aparecerá caso a conta do cidadão esteja com segundo fator de autenticação ativado.
6. **reliability_info**: level: gold, silver ou bronze. reliabilities: [id: número dos selos do usuário logado]. Verificar quais selos de confiabilidade estão disponíveis, acesse `Resultado Esperado do Acesso ao Serviço de Confiabilidade Cadastral (Selos)`_  	

**Caso seja necessário as informações do usuário  também podem ser obtidas utilizando a chamada userinfo:**
Endpoint  - https://sso.staging.acesso.gov.br/userinfo

Para solicitação dos dados no cadastro do cidadão, deverá acessar, pelo método GET, o serviço https://sso.staging.acesso.gov.br/userinfo e acrescentar o atributo Authorization ao header do HTTP da requisição:
	
=================  ======================================================================
**Variavél**  	   **Descrição**
-----------------  ----------------------------------------------------------------------
**Authorization**  palavra **Bearer** e o **ACCESS_TOKEN** da requisição POST do https://sso.staging.acesso.gov.br/token
=================  ======================================================================

O serviço retornará, em caso de sucesso, no formato JSON, as informações conforme exemplo:

.. code-block:: JSON

	{
		"sub": "12345678900",
		"name": "Nome do Cidadão",
		"social_name": "Nome Social",
		"profile": "https://servicos.staging.acesso.gov.br/",
		"picture": "https://sso.staging.acesso.gov.br/userinfo/picture",
		"email": "email@acesso.gov.br",
		"email_verified": true,
		"phone_number": "61999999999",
		"phone_number_verified": true
	}


	
Passo 10
--------
Para solicitação do conteúdo da foto salva no cadastro do cidadão, deverá acessar, pelo método GET, o serviço https://sso.staging.acesso.gov.br/userinfo/picture e acrescentar o atributo Authorization ao header do HTTP da requisição:
	
=================  ======================================================================
**Variavél**  	   **Descrição**
-----------------  ----------------------------------------------------------------------
**Authorization**  palavra **Bearer** e o **ACCESS_TOKEN** da requisição POST do https://sso.staging.acesso.gov.br/token
=================  ======================================================================

O serviço retornará, em caso de sucesso a informação em formato Base64

Passo 11
--------

OBS: Método obsoleto, para obter os níveis da conta, verificar o json do id_token no Passo 9, ainda mantido por compatibilidade com integrações antigas, porém as novas integrações não devem utilizar este método.

Para verificar quais níveis da conta do cidadão está localizada, bronze, prata ou ouro, deverá acessar, pelo método GET, o serviço https://api.staging.acesso.gov.br/confiabilidades/v3/contas/**cpf**/niveis?response-type=ids

Parâmetros para requisição GET https://api.staging.acesso.gov.br/confiabilidades/v3/contas/**cpf**/niveis?response-type=ids 

=================  ======================================================================
**Variavél**  	   **Descrição**
-----------------  ----------------------------------------------------------------------
**Authorization**  palavra **Bearer** e o **ACCESS_TOKEN** da requisição POST do https://sso.staging.acesso.gov.br/token
**cpf**            CPF do cidadão (sem ponto, barra etc).
=================  ======================================================================

A resposta em caso de sucesso retorna sempre um **array** de objetos JSON no seguinte formato:

.. code-block:: JSON

	[
		{
		"id": "(Identificação para reconhecer o nível)",
		"dataAtualizacao": "(Mostra a data e hora que ocorreu atualização do nível na conta do usuário. A mascará será YYYY-MM-DD HH:MM:SS)"
		}
	]

Verificar quais níveis estão disponíveis, acesse `Resultado Esperado do Acesso ao Serviço de Confiabilidade Cadastral (Níveis)`_

Passo 12
--------

Para serviços que precisem acessar de forma obrigatoria com os níveis prata ou ouro, deverão acessar o **Serviço de Catálogo de Confiabilidades (Selos)**:

1. Com usuário autenticado, deverá acessar, por meio do método GET ou POST, a URL https://confiabilidades.staging.acesso.gov.br/

Parâmetros da Query para requisição GET https://confiabilidades.staging.acesso.gov.br/

============================  ======================================================================
**Variavél**  	              **Descrição**
----------------------------  ----------------------------------------------------------------------
**client_id**                 Chave de acesso, que identifica o serviço consumidor fornecido pelo Login Único para a aplicação cadastrada
**niveis**					  Recurso de segurança da informação da identidade, que permitem flexibilidade para realização do acesso. **Atributo opcional**
**redirect_uri**			  URI de retorno cadastrada para a aplicação cliente no formato *URL Encode*. Este parâmetro não pode conter caracteres especiais conforme consta na especificação `auth 2.0 Redirection Endpoint`_
============================  ======================================================================

2. O resultado será o Catálogo apresentado com as configurações solicitadas. Após atendido as configurações, o Login Único devolverá o fluxo para aplicação por meio da **Redirect URI adicionada na credencial**, conforme `Credencial de Teste para Login Único`_ ou `Credencial de Produção para Login Único`_. 

**Observações sobre as variáveis do serviço de catálogo**

1. Conteúdo para variável *niveis* : Será a informação do atributo id presente em cada nível no `Resultado Esperado do Acesso ao Serviço de Confiabilidade Cadastral (Níveis)`_
2. Tratamento do conteúdo para cada variável:

- Todos são obrigatórios, deve-se separá-los por vírgula. **Exemplo (niveis=2,3)**
- Apenas um é obrigatório, deve-se separar por barra invertida. **Exemplo (niveis=(2/3))** 	

Passo 13
--------
Para verificar quais selos de confiabilidade a conta do cidadão possui, deverá acessar, pelo método GET, o serviço https://api.staging.acesso.gov.br/confiabilidades/v3/contas/**cpf**/confiabilidades?response-type=ids 

Parâmetros para requisição GET https://api.staging.acesso.gov.br/confiabilidades/v3/contas/**cpf**/confiabilidades?response-type=ids 

=================  ======================================================================
**Variavél**  	   **Descrição**
-----------------  ----------------------------------------------------------------------
**Authorization**  palavra **Bearer** e o **ACCESS_TOKEN** da requisição POST do https://sso.staging.acesso.gov.br/token
**cpf**            CPF do cidadão (sem ponto, barra etc).
=================  ======================================================================

A resposta em caso de sucesso retorna sempre um **array** de objetos JSON no seguinte formato:

.. code-block:: JSON

	[
		{
		"id": "(Identificação para reconhecer a confiabilidade)",
		"dataAtualizacao": "(Mostra a data e hora que ocorreu atualização da confiabilidade na conta do usuário. A mascará será YYYY-MM-DD HH:MM:SS)"
		}
	]

Verificar quais selos de confiabilidade estão disponíveis, acesse `Resultado Esperado do Acesso ao Serviço de Confiabilidade Cadastral (Selos)`_  	

Acesso ao Serviço de Log Out
++++++++++++++++++++++++++++

1. **Implementação obrigatória** a fim de encerrar a sessão do usuário com o Login Único.

2. Com usuário autenticado, deverá acessar, por meio do método GET ou POST, a URL: https://sso.staging.acesso.gov.br/logout. O acesso ao Log Out deverá ser pelo **Front End** da aplicação a ser integrada com Login Único.

Parâmetros da Query para requisição GET https://sso.staging.acesso.gov.br/logout
	
============================  ======================================================================
**Variavél**  	              **Descrição**
----------------------------  ----------------------------------------------------------------------
**post_logout_redirect_uri**  URL que direciona ao Login Único qual página deverá ser aberta quando o token for invalidado. A URL deverá ser previamente liberada por meio do preenchimento do campo **URL de Log Out** presente na `Credencial de Teste para Login Único`_ ou `Credencial de Produção para Login Único`_.  
============================  ======================================================================

Exemplo 1 de **execução** no front end em javascript

.. code-block:: javascript

	var form = document.createElement("form");      
	form.setAttribute("method", "post");
    form.setAttribute("action", "https://sso.staging.acesso.gov.br/logout?post_logout_redirect_uri=https://www.minha-aplicacao.gov.br/retorno.html");
    document.body.appendChild(form);  
	form.submit();

Exemplo 2 de **execução** no front end em javascript

.. code-block:: javascript

	window.location.href='https://sso.staging.acesso.gov.br/logout?post_logout_redirect_uri=https://www.minha-aplicacao.gov.br/retorno.html';

Orientações para homologação do serviço integrado
+++++++++++++++++++++++++++++++++++++++++++++++++

A homologação do serviço integrado será realizada por vídeo anexado ao processo, que demonstre o correto funcionamento dos fluxos abaixo:

1. Tela da aplicação cliente, com o botão de redirecionamento para autenticação com o texto “Entrar com gov.br”;

2. Fluxo completo do login do usuário, preferencialmente utilizando CPF e senha, exceto em casos que a aplicação cliente exija outra forma de acesso.

3. O redirecionamento para a área logada do serviço integrado, (redirect_uri);

4. Fluxo completo de logout, com redirecionamento para a área externa do serviço integrado, (post_logout_redirect_uri).

Atenção: Em serviços web, durante todo o processo, é obrigatório que a barra de enderços do navegador fique visível, de forma possam ser lidas as URLs.

Sequência Visual Passos Autenticação
++++++++++++++++++++++++++++++++++++

O objetivo do diagrama de sequência é apresentar, de forma visual, a ordem de implementação das chamadas para autenticação.

Verificar em cada passo os parâmetros necessários.

.. figure:: _images/diagramasequenciaautenticacaobasica.png
    :align: center
    :alt: 


Resultado Esperado do Acesso ao Serviço de Confiabilidade Cadastral (Níveis)
++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++

As categorias existentes no Login Único são:

.. code-block:: JSON

	[
		{
			"id": "1 (Bronze)",
			"dataAtualizacao": "(Mostra a data e hora que ocorreu atualização da categoria na conta do usuário. A mascará será YYYY-MM-DD HH:MM:SS)"
		},
		
		{
			"id": "2 (Prata)",
			"dataAtualizacao": "(Mostra a data e hora que ocorreu atualização da categoria na conta do usuário. A mascará será YYYY-MM-DD HH:MM:SS)"
		},
		
		{
			"id": "3 (Ouro)",
			"dataAtualizacao": "(Mostra a data e hora que ocorreu atualização da categoria na conta do usuário. A mascará será YYYY-MM-DD HH:MM:SS)"
		}
	]


Resultado Esperado do Acesso ao Serviço de Confiabilidade Cadastral (Selos)
+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++

Os selos existentes no Login Único são:

============  ============================ ============================  ==========
**id:**       **Selo**                     **Descrição**                 **Nível**
------------  ---------------------------- ----------------------------  ----------
**101**       kba_previdencia              INSS                          Bronze
**201**       cadastro_basico              Receita Federal               Bronze
**301**       servidor_publico *           Base Servidores Públicos      Prata
**401**       biovalid_facial              Biometria Facial (Senatran)   Prata
**501**       balcao_sat_previdencia       Balcão do INSS                Bronze
**502**       balcao_denatran              Balcão Detran                 Bronze
**503**       balcao_correios              Balcão dos Correios           Bronze
**504**       balcao                       Balcão Presencial gov.br      Bronze
**601**       balcao_nai_previdencia       Internet Banking              Bronze
**602**       bb_internet_banking          Banco do Brasil               Prata
**603**       banrisul_internet_banking    Banrisul                      Prata
**604**       bradesco_internet_banking    Bradesco                      Prata
**605**       cef_internet_banking         Caixa Econômica Federal       Prata
**606**       brb_internet_banking         Banco de Brasília             Prata
**607**       sicoob_internet_banking      Sicoob                        Prata
**608**       santander_internet_banking   Santander                     Prata
**609**       agibank_internet_banking     Agibank                       Prata
**610**       itau_internet_banking        Itaú                          Prata
**618**       mercantil_internet_banking   Banco Mercantil               Prata
**624**       sicred_internet_banking      Sicredi                       Prata
**625**       picpay_internet_banking      PicPay/Original               Prata
**626**       nubank_internet_banking      Nubank                        Prata
**627**       btgpactual_internet_banking  BTG Pactual                   Prata
**628**       inter_internet_banking       Banco Inter                   Prata
**629**       c6_internet_banking          C6Bank                        Prata
**630**       bmg_internet_banking         Banco BMG                     Prata
**701**       tse_facial                   Biometria Facial (TSE)        Ouro
**702**       biometria_digital            Biometria Digital             Ouro
**801**       certificado_digital          Certificado digital           Ouro
**901**       cin_facial                   Carteira de Identidade (CIN)  Ouro
============  ============================ ============================  ==========

\* Aquisição de selo descontinuada.

Exemplo de resultado da consulta:

.. code-block:: JSON

	[
		{
			"id": "101 (kba_previdencia)",
			"dataAtualizacao": "(Mostra a data e hora que ocorreu atualização da confiabilidade na conta do usuário. A mascará será YYYY-MM-DD HH:MM:SS)"
		},
		
		{
			"id": "201 (cadastro_basico)",
			"dataAtualizacao": "(Mostra a data e hora que ocorreu atualização da confiabilidade na conta do usuário. A mascará será YYYY-MM-DD HH:MM:SS)"
		},

	]
	
Acesso ao Serviço de Cadastro de Pessoas Jurídicas
++++++++++++++++++++++++++++++++++++++++++++++++++

O Login Único disponibiliza dois serviços para acesso a informações de Pessoa Jurídica. O primeiro apresenta todos os CNPJs cadastrados para um determinado usuário. O segundo, utiliza desse CNPJ para extrair informações cadastradas no Login Único para aquela pessoa e empresa.

.. only:: not hide_mp

Para acessar o serviço que disponibiliza os CNPJs vinculados a um determinado usuário, é necessário o seguinte:

1. Na requisição de autenticação, adicionar o escopo “govbr_empresa“, conforme exemplo:

Exemplo de requisição

.. code-block:: console

	https://sso.staging.acesso.gov.br/authorize?response_type=code&client_id=minha-aplicacao&scope=openid+(email/phone)+profile+govbr_empresa&redirect_uri=http%3A%2F%2Fappcliente.com.br%2Fphpcliente%2Floginecidadao.Php&nonce=3ed8657fd74c&state=358578ce6728b

2. Com o usuário autenticado, a aplicação deverá realizar uma requisição por meio do método GET a URL https://api.staging.acesso.gov.br/empresas/v2/empresas?filtrar-por-participante=**cpf** enviando as seguintes informações:

Parâmetros para requisição GET https://api.staging.acesso.gov.br/empresas/v2/empresas?filtrar-por-participante=cpf

============================  ======================================================================
**Variavél**  	              **Descrição**
----------------------------  ----------------------------------------------------------------------
**Authorization**             palavra **Bearer** e o **ACCESS_TOKEN** da requisição POST do https://sso.staging.acesso.gov.br/token
**cpf**                       CPF do cidadão (sem ponto, barra etc).
============================  ======================================================================

3. O resultado em formato JSON é a lista de CNPJs do CPF autenticado, conforme o exemplo abaixo:

============================  ======================================================================
**cnpj**  	                  Número de CNPJ da empresa vinculada
----------------------------  ----------------------------------------------------------------------
**razaoSocial**               Razão Social (Nome da empresa) cadastrada na Receita Federal
**dataCriacao**               Mostra a data e hora da vinculação do CNPJ a conta do usuário. A mascará será YYYY-MM-DD HH:MM:SS
============================  ======================================================================

Exemplo de requisição

.. code-block:: JSON

	[
		{
		"cnpj": "12345678000100",
		"razaoSocial": "Razao Social da Empresa",
		"dataCriacao": "2025-05-28T16:54:53.871-0300"
		}
	]

4. Com o usuário autenticado, a aplicação cliente deverá acessar, por meio do método GET, a URL https://api.staging.acesso.gov.br/empresas/v2/empresas/**cnpj**/participantes/**cpf** enviando as seguintes informações:

Parâmetros para requisição GET https://api.staging.acesso.gov.br/empresas/v2/empresas/**cnpj**/participantes/**cpf**

============================  ======================================================================
**Variavél**  	              **Descrição**
----------------------------  ----------------------------------------------------------------------
**Authorization**             palavra **Bearer** e o **ACCESS_TOKEN** da requisição POST do https://sso.staging.acesso.gov.br/token
**cpf**   					  CPF do cidadão (sem ponto, barra etc).
**cnpj**					  CNPJ da empresa (sem ponto, barra etc).
============================  ======================================================================

5. O resultado em formato JSON é o detalhamento do CNPJ do CPF autenticado, conforme o exemplo abaixo:

============================  ======================================================================
**cpf**  	                  Número do CPF que pode atuar com empresa
----------------------------  ----------------------------------------------------------------------
**atuacao**                   Papel do CPF na empresa na Receita Federal. 
**cadastrador**               Identifica se o CPF pode realizar cadastro de colaboradores para CNPJ. O conteúdo false determinar que o CPF é um colaborador da empresa. O conteúdo true determina CPF é representante da empresa com certificado digital de pessoal jurídica
**cpfCadastrador**            CPF responsável por realizar cadastro do Colaborador. Se CPF apresentar atributo cadastrador com conteúdo true, o atributo cpfCadastrador não aparecerá
**dataCriacao**               Mostra a data e hora da vinculação do CPF ao CNPJ. A mascará será YYYY-MM-DD HH:MM:SS
**dataExpiracao**             Mostra a data e hora que o CPF poderá atuar com CNPJ. A mascará será YYYY-MM-DD HH:MM:SS
============================  ======================================================================

Detalhamento da **atuacao**

Se o CPF possui papel na empresa na Receita Federal, o conteúdo será **SOCIO**, **CONTADOR**, **REPRESENTANTE_LEGAL** ou **COLABORADOR**.

Se o CPF possui certificado digital de pessoa jurídica, porém não possui um papel na empresa na base da Receita Federal, o resultado será **NAO_ATUANTE**. 

Exemplo de requisição

.. code-block:: JSON

	{
	"cpf": "12345678900",
	"atuacao": "CONTADOR",
	"cadastrador": "false",
	"cpfCadastrador": "98765432100",
	"dataCriacao": "2025-07-25T11:21:37.262-0300",
	"dataExpiracao": "2025-07-31T00:00:00.000-0300"
	}

Acesso ao Serviço de Recuperação do Tipo de Certificado
+++++++++++++++++++++++++++++++++++++++++++++++++++++++

1. Na requisição de autenticação, adicionar o escopo “govbr_recupera_certificadox509“, conforme exemplo:

Exemplo de requisição

.. code-block:: console

	https://sso.staging.acesso.gov.br/authorize?response_type=code&client_id=minha-aplicacao&scope=openid+email+phone+profile+govbr_recupera_certificadox509&redirect_uri=http%3A%2F%2Fappcliente.com.br%2Fphpcliente%2Floginecidadao.Php&nonce=3ed8657fd74c&state=358578ce6728b

2. Com o usuário autenticado, a aplicação deverá realizar uma requisição por meio do método GET a URL https://sso.staging.acesso.gov.br/api/x509/info enviando as seguintes informações:

Parâmetros para requisição GET https://sso.staging.acesso.gov.br/api/x509/info

============================  ======================================================================
**Variavél**  	              **Descrição**
----------------------------  ----------------------------------------------------------------------
**Authorization**             palavra **Bearer** e o **ACCESS_TOKEN** da requisição POST do https://sso.staging.acesso.gov.br/token
============================  ======================================================================

3. O resultado em formato JSON é tipo de certificado da autenticação, conforme o exemplo abaixo:

Exemplo de requisição

.. code-block:: JSON

	
		{
		  "provider":"(Indicará qual o provedor disponibilizará o certificado. Aparecerá para certificado em nuvem)",
		  "amr":["(Lista de forma de certificados autenticados. Padrão é x509)"],
		  "certificate":"(Demonstra o nome do cerfificado da autenticação)",
		  "type":"(Informa qual tipo de certificado utilizado para autenticação. O contéudo será <device> para certificados A1 e A3 e <cloud> para indicar certificado em núvem)"
		}

	
Comunicado sobre Atualizações na API
++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++

Informamos que a manutenção do conhecimento técnico sobre o funcionamento das APIs disponibilizadas pelo gov.br é de responsabilidade dos órgãos que a utilizam.

Todas as alterações, melhorias ou atualizações na estrutura, nos parâmetros ou nos fluxos das APIs são devidamente registradas e documentadas neste Roteiro de Integração do Login Único.

Dessa forma, é imprescindível que os órgãos usuários acompanhem regularmente o Roteiro de Integração do Login Único, a fim de garantir a conformidade de suas integrações e evitar impactos nos sistemas que consomem as APIs.

A ausência de acompanhamento das atualizações poderá resultar em falhas de integração ou descontinuidade no serviço, não sendo o gov.br responsável por eventuais prejuízos decorrentes da não observância das instruções técnicas atualizadas.

	
Resultados Esperados ou Erros do Acesso ao Serviços do Login Único	
++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++

Os acessos aos serviços do Login Único ocorrem por meio de chamadas de URLs e as respostas são códigos presentes conforme padrão do protocolo http por meio do retorno JSON, conforme exemplo:

.. code-block:: JSON

  {
	"error": "(Código HTTP do erro)",
	"erro_description": "(Descrição detalhada do erro ocorrido. )"
  }

.. |site externo| image:: _images/site-ext.gif
.. _`codificador para Base64`: https://www.base64decode.org/
.. _`Plano de Integração`: arquivos/Modelo_PlanodeIntegracao_LOGINUNICO_Versao-4.doc
.. _`OpenID Connect`: https://openid.net/specs/openid-connect-core-1_0.html#TokenResponse
.. _`auth 2.0 Redirection Endpoint`: https://tools.ietf.org/html/rfc6749#section-3.1.2
.. _`Exemplos de Integração`: exemplointegracao.html
.. _`Design System de Governo`: https://webcomponent-ds.estaleiro.serpro.gov.br/?path=/story/componentes-signin--tipo-externo-com-texto
.. _`Resultado Esperado do Acesso ao Serviço de Confiabilidade Cadastral (Selos)`: iniciarintegracao.html#resultado-esperado-do-acesso-ao-servico-de-confiabilidade-cadastral-selos
.. _`Resultado Esperado do Acesso ao Serviço de Confiabilidade Cadastral (Categorias)` : iniciarintegracao.html#resultado-esperado-do-acesso-ao-servico-de-confiabilidade-cadastral-categorias
.. _`Documento verificar Código de Compensação dos Bancos` : arquivos/TabelaBacen.pdf
.. _`administrar as chaves PGP para credenciais do Login Único`: chavepgp.html
.. _`RFC PKCE`: https://datatracker.ietf.org/doc/html/rfc7636
.. _`PORTARIA SGD/MGI Nº 11.229, DE 12 DE DEZEMBRO DE 2025`: https://www.in.gov.br/en/web/dou/-/portaria-sgd/mgi-n-11.229-de-12-de-dezembro-de-2025-675504520
.. _`Passo 3`: iniciarintegracao.html#passo-3
.. _`Ajuda para geração do code_challenge`: https://tonyxu-io.github.io/pkce-generator/
.. _`Credencial de Teste para Login Único`: solicitacaocredencialprocesso.html
.. _`Credencial de Produção para Login Único`: solicitacaocredencialprocesso.html
.. _`Template Planilha Plug-in_Estados_e_Municipios`: https://www.gov.br/governodigital/pt-br/arquivos/template_plug-in_estados_e_municipios_atual.xlsx
.. _`Portal do Serviço de Pós-Integração aos Produtos do Ecossistema da Identidade Digital GOV.BR`: https://www.gov.br/governodigital/pt-br/estrategias-e-governanca-digital/transformacao-digital/servico-de-pos-integracao-aos-produtos-do-ecossistema-da-identidade-digital-gov.br

Termo de Uso e Aviso de Privacidade.
====================================

 O órgão fica ciente que, ao integrar os serviços de identidade digital, como o Login Único, Prova de Vida e Assinatura Eletrônica, fica responsável pelo tratamento dos dados dos usuários em conformidade com a LGPD (Lei 13.709/2018). Isso inclui:
- Controlar o uso dos dados recebidos (ex.: nome, e-mail) e garantir sua correta gestão;
- Elaborar um Aviso de Privacidade transparente;
- Fornecer informações claras aos usuários e manter canais para solicitações de privacidade.
Sugestão: Guia para elaboração do Aviso de Privacidade: https://www.gov.br/governodigital/pt-br/privacidade-e-seguranca/framework-guias-e-modelos


Integrações de portais de serviço
=================================

As informações sobre a disponibilização de novos serviços nos portais já integrados devem ser enviadas à Secretaria de Governo Digital pelo órgão gestor responsável pela respectiva integração.

**Regras para o envio:**

- Acesse o `Portal do Serviço de Pós-Integração aos Produtos do Ecossistema da Identidade Digital GOV.BR`_  e clique no botão **"Iniciar"**.
- Na aba **"Dados da Solicitação"** do seu protocolo, selecione o tipo de solicitação **"Atualização das integrações dos portais de serviço"** e preencha os campos necessários.
- As informações devem ser enviadas **mensalmente até o dia 05 de cada mês**, contendo os dados referentes às integrações realizadas no mês anterior.
- Após o primeiro envio, os envios subsequentes devem incluir **apenas as informações incrementais**, ou seja, **novos serviços**.

 Em caso de dúvidas sobre este procedimento, utilize o canal de comunicação oficial: integracaoid@gestao.gov.br.


Integrações disponibilizadas para diversos outros órgãos ou entidades públicas
==============================================================================

De acordo com o artigo 13 da Portarla SGD/MGI nº 7.076, de 2 de outubro de 2024, as informações sobre adesão às integrações disponibilizadas a diferentes órgãos ou entidades públicas devem ser enviadas á Secretaria de Governo Digital pelo órgão gestor da respectiva integração.

**Regras para o envio:**

- Acesse o `Portal do Serviço de Pós-Integração aos Produtos do Ecossistema da Identidade Digital GOV.BR`_  e clique no botão **"Iniciar"**.
- Na aba **"Dados da Solicitação"** do seu protocolo, selecione o tipo de solicitação **"Atualização de integrações disponibilizadas para diversos órgãos/entidades públicas"** e preencha os campos necessários.
- As informações devem ser enviadas **mensalmente até o dia 05 de cada mês**, contendo os dados referentes às integrações realizadas no mês anterior.
- Após o primeiro envio, os envios subsequentes devem incluir **apenas as informações incrementais**, ou seja, **novas integrações ou novas adesões**.

 Em caso de dúvidas sobre este procedimento, utilize o canal de comunicação oficial: integracaoid@gestao.gov.br.