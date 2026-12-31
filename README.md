# ConnKit examples

Live samples of [ConnKit](https://github.com/ConnKit/connkit). Open one on a big screen and join from a phone.

| Sample | Shows | Source |
| --- | --- | --- |
| [Buzzer](https://buzzer.examples.connkit.dev) | Typed events, order of arrival, timing | [`examples/buzzer`](https://github.com/ConnKit/connkit/tree/main/examples/buzzer) |
| [Voting](https://voting.examples.connkit.dev) | Polls and shared state | [`examples/voting`](https://github.com/ConnKit/connkit/tree/main/examples/voting) |
| [Suggestions](https://suggestions.examples.connkit.dev) | Written answers, kept until the host asks | [`examples/suggestions`](https://github.com/ConnKit/connkit/tree/main/examples/suggestions) |
| [Cards](https://cards.examples.connkit.dev) | Private messages, recovery on a second device, React | [`examples/cards`](https://github.com/ConnKit/connkit/tree/main/examples/cards) |

The source is in the main repository, where every change is tested against it, and comes in here as the submodule `connkit`. The SDK is not on npm yet, so a sample cannot be built without that repository.

Each sample is a folder of static files on a site of its own, as an app of yours would be. Two tags in the page name the relay and the app:

```html
<meta name="connkit-endpoint" content="https://relay.connkit.dev">
<meta name="connkit-app" content="example-buzzer">
```

## Build

You need Node 24 or later and pnpm 12.

```sh
git clone --recurse-submodules https://github.com/ConnKit/examples.git && cd examples
pnpm run setup
pnpm run build   # Into dist
```

The relay only accepts pages from the addresses above. To play on your own machine, use the relay in the [main repository](https://github.com/ConnKit/connkit).

## Change

- **A sample:** change it in the main repository. Then `git -C connkit fetch && git -C connkit checkout <commit>` here, and commit the new submodule commit.
- **The list of samples:** [`samples.json`](samples.json). A new one also has to be registered at the relay as `example-<name>`, with its address as the origin.
- **The overview page:** [`site`](site). Space Grotesk is bundled under the [SIL Open Font License](site/OFL.txt).

A push to `main` publishes everything to Cloudflare Workers, which creates the addresses and certificates. It needs the secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`.
