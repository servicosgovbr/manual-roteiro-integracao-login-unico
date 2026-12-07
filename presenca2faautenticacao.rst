Presença do Segundo Fator de Autenticação (2FA) no Login Único 
==============================================================

O uso de 2FA é uma camada extra de segurança disponível para uso pelos serviços integrados ao serviço de autenticação da Conta gov.br, e que deve ser utilizado baseado na análise de riscos feita pelo órgão responsável pelo serviço, conforme incisos I e II do art. 7º da `PORTARIA SGD/MGI Nº 11.229, DE 12 DE DEZEMBRO DE 2025`_.

Na implementação o sistema integrado deve observar o atributo **amr** buscando valor de **mfa** para decidir se realiza o permissionamento de acesso às funcionalidades do serviço ou se emite uma orientação da necessidade de entrada usando o 2FA ao cidadão, orientando-o a refazer o processo de autenticação.

Para que o sistema integrado ao Login Único possa identificar a entrada pelo Segundo Fator de Autenticação, basta analisar o atributo **amr** do ACCESS_TOKEN conforme o exemplo:

.. code-block:: JSON

	{
		"sub": "(CPF do usuário autenticado)",
		"aud": "Client ID da aplicação onde o usuário se autenticou",
		"scope": ["(Escopos autorizados pelo provedor de autenticação.)"],
		"amr": ["mfa","otp"],
		"iss": "(URL do provedor de autenticação que emitiu o token.)",
		"exp": "(Data/hora de expiração do token)",
		"iat": "(Data/hora em que o token foi emitido.)",
		"jti": "(Identificador único do token, reconhecido internamente pelo provedor de autenticação.)",

	}

Orientamos a seguir os `passos para realizar a integração`_ e ter acesso ao conteúdo do ACCESS_TOKEN no momento da autenticação.

O uso dessa abordagem de verificação no momento da autenticação, da presença do **mfa** no atributo **amr** do ACCESS_TOKEN, tem a vantagem de o órgão ter maior autonomia na decisão de prosseguimento do acesso a cada serviço, e ela permite ainda aceitar que o cidadão salve o dispositivo como confiável para que não precise informar o 2FA a cada vez que precisar acessar o serviço.

Uma segunda forma do serviço exigir o uso de 2FA é por meio de configuração específica registrada no clientid do serviço ou sistema, que pode ser feita durante o processo de integração, ou para serviços já integrados e em produção, por meio do Serviço de Pós-Integração aos Produtos do Ecossistema da Identidade Digital `Serviço de Pós-Integração aos Produtos do Ecossistema da Identidade Digital`_, disponível no `sítio da Identidade Digital para Gestores Públicos`_.

Nessa segunda forma, para o clientid onde é habilitada a exigência de 2FA para autenticação, a Plataforma gov.br só redirecionará o usuário para a aplicação integrada, caso esse entre com o segundo fator. Além disso, nessa abordagem, o usuário precisará digitar o código de segundo fator a cada acesso ao serviço integrado onde foi configurado em seu clientid essa exigência, mesmo que o cidadão utilize um dispositivo marcado como confiável.



.. |site externo| image:: _images/site-ext.gif
.. _`passos para realizar a integração`: iniciarintegracao.html
.. _`PORTARIA SGD/MGI Nº 11.229, DE 12 DE DEZEMBRO DE 2025`: https://www.in.gov.br/en/web/dou/-/portaria-sgd/mgi-n-11.229-de-12-de-dezembro-de-2025-675504520
.. _`Serviço de Pós-Integração aos Produtos do Ecossistema da Identidade Digital`: https://www.gov.br/governodigital/pt-br/estrategias-e-governanca-digital/transformacao-digital/servico-de-pos-integracao-aos-produtos-do-ecossistema-da-identidade-digital-gov.br
.. _`sítio da Identidade Digital para Gestores Públicos`: https://www.gov.br/governodigital/pt-br/identidade/identidade-digital-para-gestores-publicos
