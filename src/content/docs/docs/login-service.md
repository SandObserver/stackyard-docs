---
title: Sign in with a login service
description: Add an OpenID Connect sign-in button to Stackyard for Pocket ID, Authelia, Authentik, Keycloak, Kanidm, Zitadel, Rauthy, Logto, Google, Microsoft or another standard service.
---

Stackyard can show a sign-in button for one login service that supports OpenID Connect. The password stays required and always works.

To offer Google and your own accounts together, add Google to your login service, and connect that service to Stackyard. Authentik, Keycloak and Zitadel can do this.

Only accounts you connect in **General** can use it. Every connected account has the same full access as the password.

## Before you start

- Set a password in **General**, **Password Protection**.
- Open Stackyard at its HTTPS address. See [Use a reverse proxy](/docs/reverse-proxy/). `http://localhost` also works, for a test on the same computer.
- The login service needs an HTTPS address that the Stackyard container can reach.
- The container must trust the service's certificate. There is no switch to skip the check. For your own certificate authority, see [The certificate is not trusted](#the-certificate-is-not-trusted).

## Set it up

Open Stackyard at the HTTPS address you sign in at every day. Go to **General**, **Login Service**. The page shows three steps.

1. **Add Stackyard to your login service.** Copy the callback address. It is the address of this page, such as `https://dashboard.home.arpa/api/auth/oidc/callback`. In the login service, create a client for Stackyard with that address. See [Steps for each service](#steps-for-each-service). Choose **I Added It**.
2. **Copy its details here.** Enter the **Issuer Address**, **Client ID** and **Client Secret**. Choose **Check and Save**. Stackyard checks the service before it saves.
3. **Connect your account.** Enter your Stackyard password and choose **Connect**. Sign in to the login service with the account to connect.

**Later** skips step 3 in this browser. To connect an account afterwards, choose **Connect an Account**.

The button appears on the sign-in screen once an account is connected, at the callback address only. **Button Name** changes its text. By default it is the service's host name. Connect more accounts with **Connect Another Account**, up to 20. The browser must be signed in to the login service as the account you want to add.

**Service Details** shows the callback address, issuer address and client ID.

## Issuer address

Enter the issuer address of the service, without `/.well-known/openid-configuration`:

| Service | Issuer address |
| --- | --- |
| Pocket ID | `https://id.home.arpa` |
| Authelia | `https://auth.home.arpa` |
| Authentik | `https://auth.home.arpa/application/o/<slug>/` |
| Keycloak | `https://auth.home.arpa/realms/<realm>` |
| Kanidm | `https://idm.home.arpa/oauth2/openid/<client>` |
| Zitadel | `https://auth.home.arpa` |
| Rauthy | `https://auth.home.arpa/auth/v1` |
| Logto | `https://auth.home.arpa/oidc` |
| Google | `https://accounts.google.com` |
| Microsoft Entra ID | `https://login.microsoftonline.com/<tenant ID>/v2.0` |

Any other service works if it offers the authorization code flow, a client secret, and ID tokens signed with an RSA, EC or Ed25519 key. Stackyard always sends PKCE with S256.

GitHub does not work. It does not issue ID tokens.

Sign in with Apple does not work. Apple refuses the `profile` scope that Stackyard asks for when you connect an account.

## Steps for each service

Menu names can differ between versions.

### Pocket ID

1. Open **Administration**, **Clients**, **Add client**.
2. Keep **Client type** on **Confidential**. Enter the callback address as **Callback URL**. Create the client.
3. Copy the client ID and the secret. The secret is shown once.
4. On the **Access** tab, let your account's group sign in, or choose **All users**.

### Authelia

1. Make a secret: `authelia crypto hash generate pbkdf2 --variant sha512 --random --random.length 72 --random.charset rfc3986`.
2. Put the hash in the Authelia configuration. Enter the plain secret in Stackyard.

```yaml
identity_providers:
  oidc:
    clients:
      - client_id: 'stackyard'
        client_name: 'Stackyard'
        client_secret: '$pbkdf2-sha512$...'
        authorization_policy: 'one_factor'
        require_pkce: true
        pkce_challenge_method: 'S256'
        token_endpoint_auth_method: 'client_secret_basic'
        redirect_uris:
          - 'https://dashboard.home.arpa/api/auth/oidc/callback'
        scopes:
          - 'openid'
          - 'profile'
```

### Authentik

1. Open **Applications**, **Applications**, and create a new application with an OAuth2 provider. The slug is part of the issuer address.
2. Enter the callback address as a strict redirect URI.
3. Choose a **Signing Key**. Without one, Authentik signs with the client secret and Stackyard refuses the service.
4. Keep **Authorization Code** on under **Grant Types**.

### Keycloak

1. In your realm, open **Clients**, **Create client**. The type is **OpenID Connect**.
2. Turn **Client authentication** on. Keep **Standard flow** on.
3. Enter the callback address under **Valid redirect URIs**. Save, then copy the client secret.

### Kanidm

Create the client, let a group use it, and print its secret. The client ID is the name, here `stackyard`:

```sh
kanidm system oauth2 create stackyard "Stackyard" https://dashboard.home.arpa
kanidm system oauth2 add-redirect-url stackyard https://dashboard.home.arpa/api/auth/oidc/callback
kanidm system oauth2 update-scope-map stackyard <group> openid profile
kanidm system oauth2 show-basic-secret stackyard
```

### Zitadel

1. In your project, choose **New**, **Web**.
2. Choose **Code** as the authentication method. **PKCE** alone gives no client secret.
3. Enter the callback address as the redirect URI. Copy the client ID and secret.

### Rauthy

1. Under **Clients**, add a client. Enter the callback address as **Redirect URI** and turn on **Confidential**.
2. Open the client and copy its secret. The default signing algorithm works.

### Logto

1. Open **Applications**, **Create application**, and choose **Traditional Web**.
2. Add the callback address as a redirect URI and save.
3. Enter the app ID and app secret in Stackyard. The default signing key works.

### Google

1. Open the [Clients page](https://console.developers.google.com/auth/clients) and create a client of type **Web application**.
2. Add the callback address under the authorized redirect URIs. Copy the secret now. It cannot be shown again.

Google refuses a callback address with an IP address or a name that ends in `.local`, `.lan` or `.home.arpa`. Use a public domain name. It does not have to be reachable from the internet.

### Microsoft Entra ID

1. Open **App registrations**, **New registration**. Choose the single tenant account type.
2. Under **Authentication**, add a redirect URI of type **Web** with the callback address.
3. Under **Certificates & secrets**, add a client secret. Copy its **Value**. It stops working when it expires, after 24 months at most.
4. The client ID is **Application (client) ID**. Put **Directory (tenant) ID** in the issuer address.

An address with `common`, `organizations` or a domain name in place of the tenant ID is refused.

## Sign out and block an account

**Sign out** ends the Stackyard session only. The login service stays signed in, so the next sign-in may not ask for a password.

Blocking someone in the login service stops new sign-ins. It does not end a session already open in Stackyard. To end it, remove the account under **Accounts That Can Sign In**, which signs out every other device.

## What removes the connection

**Service Details**, **Change Service** asks for your Stackyard password. So does removing the service.

| Action | Result |
| --- | --- |
| Change the password, or **Sign Out All Devices** | The service and accounts stay, so connected accounts can still sign in. Remove any you do not know. Sign-ins under way are cancelled. |
| Change the issuer address or the client ID | All connected accounts are removed. Other devices are signed out. |
| **Remove Login Service** | The service and all connected accounts are removed. |
| Turn **Password Protection** off | The service and all connected accounts are removed. |
| Import a backup | Nothing changes. An export never holds the service, its secret or the accounts. |

**Change Service** keeps the callback address. To use another address, open Stackyard there, remove the login service and set it up again.

## If the login service is down

Sign in with the password. Stackyard never depends on the login service to let you in.

## Troubleshooting

The container log gives the reason for each failed sign-in. Search it for `login failed` or `login account not connected`. For a message on the screen, see [Error messages](/docs/troubleshooting/messages/).

### The container cannot reach the service

Stackyard calls the service from inside its container. An address that opens in your browser can still fail there. Test it from the container:

```sh
docker exec stackyard node -e 'fetch(process.argv[1]).then(r => console.log("HTTP", r.status), e => console.log(e.cause?.code ?? e.message))' https://auth.home.arpa/.well-known/openid-configuration
```

`HTTP 200` means that the container reaches the service and trusts its certificate.

- `ENOTFOUND` or `EAI_AGAIN`: the name is not found. The container uses a DNS server that does not know it. Set `dns:` for the container, or add the name under `extra_hosts:`.
- `ECONNREFUSED` or a timeout: check that the container's network may reach the proxy in front of the service.
- A code with `CERT` or `SIGNATURE` in it: see [The certificate is not trusted](#the-certificate-is-not-trusted).

### The certificate is not trusted

Mount the certificate of your own authority, in PEM format, and name it in `NODE_EXTRA_CA_CERTS`. Then create the container again:

```yaml
services:
  stackyard:
    environment:
      - NODE_EXTRA_CA_CERTS=/certs/ca.crt
    volumes:
      - ./ca.crt:/certs/ca.crt:ro
```

If the service sends only its own certificate without the intermediate one, browsers may accept it and Stackyard does not. Make the service send the full chain.

### The clocks differ

Stackyard allows 60 seconds between its clock and the service's. The log then says `ID token refused: issue time` or `expired`. Turn on time synchronization on both servers.

### The button is missing

The button shows only when an account is connected, and only at the callback address over HTTPS. At any other address the sign-in screen says so and takes the password.
