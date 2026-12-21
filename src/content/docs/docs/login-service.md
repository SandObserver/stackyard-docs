---
title: Sign in with a login service
description: Add an OpenID Connect sign-in button to Stackyard for Pocket ID, Authelia, Authentik, Keycloak, Kanidm, Zitadel, Rauthy, Logto, VoidAuth, Tinyauth, Google, Microsoft or another standard service.
---

Stackyard can show a sign-in button for one login service that supports OpenID Connect. Your password always keeps working.

Only accounts you connect can sign in. Each one has the same full access as the password.

## Before you start

- Set a password in **General**, **Password Protection**.
- Open Stackyard at its HTTPS address. See [Use a reverse proxy](/docs/reverse-proxy/).
- The Stackyard container must reach the login service over HTTPS and [trust its certificate](#the-certificate-is-not-trusted).

## Set it up

Go to **General**, **Login Service**.

1. **Add Stackyard to your login service.** Copy the callback address, such as `https://dashboard.home.arpa/api/auth/oidc/callback`. Create a client with it in [your service](#steps-for-each-service). Choose **I Added It**.
2. **Copy its details here.** Enter the [issuer address](#issuer-address), client ID and client secret. Choose **Check and Save**.
3. **Connect your account.** Enter your Stackyard password, choose **Connect**, and sign in to the login service.

The button now shows on the sign-in screen, at the address you used here. **Button Name** changes its text. **Connect Another Account** adds more, up to 20.

## Issuer address

| Service | Issuer address |
| --- | --- |
| Pocket ID, Authelia, Zitadel, Tinyauth | `https://auth.home.arpa` |
| Authentik | `https://auth.home.arpa/application/o/<slug>/` |
| Keycloak | `https://auth.home.arpa/realms/<realm>` |
| Kanidm | `https://auth.home.arpa/oauth2/openid/<client>` |
| Rauthy | `https://auth.home.arpa/auth/v1` |
| Logto, VoidAuth | `https://auth.home.arpa/oidc` |
| Google | `https://accounts.google.com` |
| Microsoft Entra ID | `https://login.microsoftonline.com/<tenant ID>/v2.0` |

Any other service works if it offers the authorization code flow, a client secret, and ID tokens signed with an RSA, EC or Ed25519 key. GitHub and Sign in with Apple do not work.

To offer Google next to your own accounts, add Google inside Authentik, Keycloak or Zitadel, and connect that service.

## Steps for each service

In every service, create a web client with a secret, and enter the callback address as its redirect address. The names below are from the versions current in December 2026.

### Pocket ID

1. Open **Clients**, **Add client**. Keep **Confidential**, and enter the callback address as **Callback URL**.
2. Copy the client secret. It is shown once.
3. On the **Access** tab, choose **All users** or allow a group. Until then nobody can sign in, and Pocket ID says `You're not allowed to access this service`.

### Authelia

Make a secret. Put the digest in the Authelia configuration and the random password in Stackyard.

```sh
authelia crypto hash generate pbkdf2 --variant sha512 --random --random.length 72 --random.charset rfc3986
```

```yaml
identity_providers:
  oidc:
    clients:
      - client_id: 'stackyard'
        client_name: 'Stackyard'
        client_secret: '$pbkdf2-sha512$...'
        authorization_policy: 'one_factor'
        consent_mode: 'implicit'
        require_pkce: true
        pkce_challenge_method: 'S256'
        token_endpoint_auth_method: 'client_secret_basic'
        redirect_uris:
          - 'https://dashboard.home.arpa/api/auth/oidc/callback'
        scopes:
          - 'openid'
          - 'profile'
```

Without `consent_mode: 'implicit'`, Authelia asks for consent at every sign-in.

### Authentik

1. Open **Applications**, **Applications**, **New Application**. The slug is part of the issuer address.
2. Choose **OAuth2/OpenID Provider**, and an **Authorization Flow**. The implicit one does not ask for consent.
3. Under **Redirect URIs/Origins**, choose **Add entry**, keep **Strict**, and enter the callback address.
4. Keep the **Signing Key** that is selected. Stackyard refuses the service without one.

### Keycloak

1. In your realm, open **Clients**, **Create client**. Keep **OpenID Connect**.
2. Turn **Client authentication** on, and keep **Standard flow** on.
3. Enter the callback address under **Valid redirect URIs**, and save. The secret is on the **Credentials** tab.

### Kanidm

The client ID is the client's name, here `stackyard`. The last command prints the secret.

```sh
kanidm system oauth2 create stackyard "Stackyard" https://dashboard.home.arpa
kanidm system oauth2 add-redirect-url stackyard https://dashboard.home.arpa/api/auth/oidc/callback
kanidm system oauth2 update-scope-map stackyard <group> openid profile
kanidm system oauth2 show-basic-secret stackyard
```

### Zitadel

1. In your project, choose **New**, then **Web**.
2. Choose **Code**, not the recommended **PKCE**, which gives no secret.
3. Enter the callback address under **Redirect URIs**. Copy the client ID and secret when they show. The secret is shown once.

### Rauthy

1. Open **Clients**, **Add New**. Keep **Confidential** on, and enter the callback address under **Redirect URIs**.
2. Open the client. The secret is on its **Login** tab.

### Logto

1. Open **Applications**, **Create application**, **Create app without framework**, and choose **Traditional Web**.
2. Enter the callback address under **Redirect URIs**, and save.
3. The app ID is the client ID. The secret is under **App secrets**.

### VoidAuth

1. On the admin page for OIDC apps, choose **Create OIDC App**.
2. Enter a client ID and a client secret. Copy both.
3. Enter the callback address as **New Redirect URL**, and choose the button next to it to add it. Then choose **Create**.

### Tinyauth

Needs version 5 or newer. Run `tinyauth oidc create stackyard`, then add its output and the callback address to the environment:

```yaml
- TINYAUTH_OIDC_CLIENTS_STACKYARD_CLIENTID=<client ID>
- TINYAUTH_OIDC_CLIENTS_STACKYARD_CLIENTSECRET=<client secret>
- TINYAUTH_OIDC_CLIENTS_STACKYARD_NAME=Stackyard
- TINYAUTH_OIDC_CLIENTS_STACKYARD_TRUSTEDREDIRECTURIS=https://dashboard.home.arpa/api/auth/oidc/callback
```

Keep Tinyauth's `/data` folder on a volume. It holds the signing key.

### Google

1. Open the [Clients page](https://console.developers.google.com/auth/clients) and create a client of type **Web application**.
2. Enter the callback address under **Authorized redirect URIs**. Copy the secret. It is shown once.

Google refuses an IP address and private names such as `.local` or `.lan`. Use a public domain name. It does not have to be reachable from the internet.

### Microsoft Entra ID

1. Open **App registrations**, **New registration**. Choose the single tenant option.
2. Under **Authentication**, choose **Add Redirect URI**, **Web**, and enter the callback address.
3. Under **Certificates & secrets**, add a client secret and copy its **Value**. It expires after 24 months at most.
4. The client ID is **Application (client) ID**. The issuer address needs the tenant ID. `common`, `organizations` or a domain name is refused.

## Sign out and block an account

**Sign out** ends the Stackyard session only. The login service may sign you in again without asking.

Blocking someone in the login service does not end a session open in Stackyard. Remove the account under **Accounts That Can Sign In**. That signs out every other device.

## What removes the connection

| Action | Result |
| --- | --- |
| Change the password, or **Sign Out All Devices** | The service and accounts stay, and can still sign in. |
| Change the issuer address or client ID | All accounts are removed. |
| **Remove Login Service**, or turn **Password Protection** off | The service and all accounts are removed. |
| Import a backup | Nothing changes. An export never holds the service or accounts. |

**Change Service** keeps the callback address. To move Stackyard to another address, remove the login service there and set it up again.

## Troubleshooting

If the login service is down, sign in with your password.

The container log gives the reason for each failed sign-in. Search it for `login failed` or `login account not connected`. For a message on the screen, see [Error messages](/docs/troubleshooting/messages/).

### The container cannot reach the service

An address that opens in your browser can still fail inside the container. Test it there:

```sh
docker exec stackyard node -e 'fetch(process.argv[1]).then(r => console.log("HTTP", r.status), e => console.log(e.cause?.code ?? e.message))' https://auth.home.arpa/.well-known/openid-configuration
```

- `HTTP 200`: the container reaches the service and trusts its certificate.
- `ENOTFOUND` or `EAI_AGAIN`: the container's DNS does not know the name. Set `dns:`, or add the name under `extra_hosts:`.
- `ECONNREFUSED` or a timeout: check that the container's network may reach the proxy in front of the service.
- A code with `CERT` or `SIGNATURE` in it: the certificate is not trusted.

### The certificate is not trusted

For your own certificate authority, mount its certificate in PEM format. Then create the container again:

```yaml
services:
  stackyard:
    environment:
      - NODE_EXTRA_CA_CERTS=/certs/ca.crt
    volumes:
      - ./ca.crt:/certs/ca.crt:ro
```

For a public certificate, make the service send the full chain. Browsers may accept a missing intermediate certificate. Stackyard does not.

### The clocks differ

Stackyard allows 60 seconds between its clock and the service's. Turn on time synchronization on both servers.

### The button is missing

The button shows only when an account is connected, and only at the callback address. At any other address, use the password.
